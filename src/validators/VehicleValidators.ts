import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { UploadedFile } from 'express-fileupload';

const MAX_LENGTHS = {
 licensePlate: 20,
 vin: 17,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('vehicle:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { id: Number(id) } });
   if (!vehicleExists) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
];

const uploadFileRequest = [
 param('vehicleId')
  .isInt({ min: 1 })
  .withMessage('vehicle:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { id: Number(id) } });
   if (!vehicleExists) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
 check('file').custom((_, { req }) => {
  if (!req.files || !req.files.file) {
   throw new Error(req.i18n.t('vehicle:validation.file.required'));
  }

  const uploadedFile = req.files.file as UploadedFile;

  const ALLOWED_FORMATS = ['pdf', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];

  const fileExtension = uploadedFile.name.split('.').pop()?.toLowerCase();
  if (!fileExtension || !ALLOWED_FORMATS.includes(fileExtension)) {
   throw new Error(
    req.i18n.t('vehicle:validation.file.invalid_format', {
     format: ALLOWED_FORMATS.join(', '),
    }),
   );
  }

  if (uploadedFile.size > 5 * 1024 * 1024) {
   throw new Error(req.i18n.t('vehicle:validation.file.max_size'));
  }

  return true;
 }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const baseRequest = [
 check('brand')
  .notEmpty()
  .withMessage('vehicle:validation.brand.required')
  .bail()
  .custom(async brand => {
   const brandExists = await prisma.vehicleBrand.findFirst({ where: { uuid: brand } });
   if (!brandExists) {
    throw new Error('vehicle:validation.brand.not_found');
   }
   return true;
  }),
 check('model')
  .notEmpty()
  .withMessage('vehicle:validation.model.required')
  .bail()
  .custom(async model => {
   const modelExists = await prisma.vehicleModel.findFirst({ where: { uuid: model } });
   if (!modelExists) {
    throw new Error('vehicle:validation.model.not_found');
   }
   return true;
  }),
 check('fuel_type')
  .notEmpty()
  .withMessage('vehicle:validation.fuel_type.required')
  .bail()
  .custom(async fuel_type => {
   const fuelTypeExists = await prisma.fuelType.findFirst({ where: { uuid: fuel_type } });
   if (!fuelTypeExists) {
    throw new Error('vehicle:validation.fuel_type.not_found');
   }
   return true;
  }),
 check('vehicle_type')
  .notEmpty()
  .withMessage('vehicle:validation.vehicle_type.required')
  .bail()
  .custom(async vehicle_type => {
   const vehicleTypeExists = await prisma.vehicleType.findFirst({ where: { uuid: vehicle_type } });
   if (!vehicleTypeExists) {
    throw new Error('vehicle:validation.vehicle_type.not_found');
   }
   return true;
  }),
 check('funding_source')
  .notEmpty()
  .withMessage('vehicle:validation.funding_source.required')
  .bail()
  .custom(async funding_source => {
   const fundingSourceExists = await prisma.fundingSource.findFirst({ where: { uuid: funding_source } });
   if (!fundingSourceExists) {
    throw new Error('vehicle:validation.funding_source.not_found');
   }
   return true;
  }),
 check('state')
  .notEmpty()
  .withMessage('vehicle:validation.state.required')
  .bail()
  .custom(async stateUuid => {
   const stateExists = await prisma.vehicleState.findUnique({ where: { uuid: stateUuid } });
   if (!stateExists) {
    throw new Error('vehicle:validation.state.not_found');
   }
   return true;
  }),
 check('supplier')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async supplierUuid => {
   const supplierExists = await prisma.supplier.findUnique({ where: { uuid: supplierUuid } });
   if (!supplierExists) {
    throw new Error('vehicle:validation.supplier.not_found');
   }
   return true;
  }),
 check('organization_unit')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async organizationUnit => {
   const existingUnit = await prisma.organizationUnit.findFirst({ where: { uuid: organizationUnit } });
   if (!existingUnit) {
    throw new Error('vehicle:validation.organization_unit.not_found');
   }
   return true;
  }),
 check('year').optional({ checkFalsy: true, nullable: true }).isInt().withMessage('vehicle:validation.year.invalid'),
 check('mileage')
  .optional({ checkFalsy: true, nullable: true })
  .isInt({ min: 0 })
  .withMessage('vehicle:validation.mileage.invalid'),
 check('acquisition_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('vehicle:validation.acquisition_date.invalid'),
];

const createRequest = [
 check('license_plate')
  .notEmpty()
  .withMessage('vehicle:validation.license_plate.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.licensePlate })
  .withMessage('vehicle:validation.license_plate.max_length')
  .bail()
  .custom(async license_plate => {
   const licensePlateExists = await prisma.vehicle.findFirst({
    where: { licensePlate: { equals: license_plate, mode: 'insensitive' } },
   });
   if (licensePlateExists) {
    throw new Error('vehicle:validation.license_plate.exists');
   }
   return true;
  }),
 check('vin')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.vin })
  .withMessage('vehicle:validation.vin.max_length')
  .bail()
  .custom(async vin => {
   const vinExists = await prisma.vehicle.findFirst({
    where: { vin: { equals: vin, mode: 'insensitive' } },
   });
   if (vinExists) {
    throw new Error('vehicle:validation.vin.exists');
   }
   return true;
  }),
 ...baseRequest,
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const updateRequest = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('vehicle:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { id: Number(id) } });
   if (!vehicleExists) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
 check('license_plate')
  .notEmpty()
  .withMessage('vehicle:validation.license_plate.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.licensePlate })
  .withMessage('vehicle:validation.license_plate.max_length')
  .bail()
  .custom(async (license_plate, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const licensePlateExists = await prisma.vehicle.findFirst({
     where: { licensePlate: { equals: license_plate, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (licensePlateExists) {
     throw new Error('vehicle:validation.license_plate.exists');
    }
   }
   return true;
  }),
 check('vin')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.vin })
  .withMessage('vehicle:validation.vin.max_length')
  .bail()
  .custom(async (vin, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const vinExists = await prisma.vehicle.findFirst({
     where: { vin: { equals: vin, mode: 'insensitive' }, id: { not: Number(validateId) } },
    });
    if (vinExists) {
     throw new Error('vehicle:validation.vin.exists');
    }
   }
   return true;
  }),
 ...baseRequest,
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const validateDeleteIds = [
 check('ids')
  .notEmpty()
  .withMessage('vehicle:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('vehicle:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingVehicles = await prisma.vehicle.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingVehicles.length !== ids.length) {
    throw new Error(
     ids.length === 1 ? 'common:not_found_delete_resource_one' : 'common:not_found_delete_resource_many',
    );
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   return res
    .status(StatusCodes.BAD_REQUEST)
    .json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
  }
  next();
 },
];

export { validateParamId, createRequest, updateRequest, validateDeleteIds, uploadFileRequest };
