import { check, validationResult, ValidationError, Result, param, body } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 name: 50,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('vehicle_model:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const vehicleModelExists = await prisma.vehicleModel.findFirst({ where: { id: Number(id) } });
   if (!vehicleModelExists) {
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

const createRequest = [
 check('brand')
  .notEmpty()
  .withMessage('vehicle_model:validation.brand.required')
  .bail()
  .custom(async brand => {
   console.log(brand);
   const brandExists = await prisma.vehicleBrand.findFirst({ where: { uuid: brand } });
   if (!brandExists) {
    throw new Error('vehicle_model:validation.brand.not_found');
   }
   return true;
  }),
 check('name')
  .notEmpty()
  .withMessage('vehicle_model:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('vehicle_model:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const { brand } = req.body;
   if (brand) {
    const vehicleModelExists = await prisma.vehicleModel.findFirst({
     where: { name: { equals: name, mode: 'insensitive' }, brandUuid: brand },
    });
    if (vehicleModelExists) {
     throw new Error('vehicle_model:validation.name.exists');
    }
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

const updateRequest = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('vehicle_model:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const vehicleModelExists = await prisma.vehicleModel.findFirst({ where: { id: Number(id) } });
   if (!vehicleModelExists) {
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
 check('brand')
  .notEmpty()
  .withMessage('vehicle_model:validation.brand.required')
  .bail()
  .custom(async brand => {
   const brandExists = await prisma.vehicleBrand.findFirst({ where: { uuid: brand } });
   if (!brandExists) {
    throw new Error('vehicle_model:validation.brand.not_found');
   }
   return true;
  }),
 check('name')
  .notEmpty()
  .withMessage('vehicle_model:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('vehicle_model:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   const { brand } = req.body;
   if (validateId && brand) {
    const vehicleModelExists = await prisma.vehicleModel.findFirst({
     where: {
      name: { equals: name, mode: 'insensitive' },
      brandUuid: brand,
      id: { not: Number(validateId) },
     },
    });
    if (vehicleModelExists) {
     throw new Error('vehicle_model:validation.name.exists');
    }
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

const validateDeleteIds = [
 check('ids')
  .notEmpty()
  .withMessage('vehicle_model:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('vehicle_model:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
    if (!ids.every(Number.isInteger)) {
     throw new Error('common:array_ids_not_integer');
    }
    return true;
   })
   .bail()
  .custom(async ids => {
   const existingModels = await prisma.vehicleModel.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingModels.length !== ids.length) {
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

export { validateParamId, createRequest, updateRequest, validateDeleteIds };
