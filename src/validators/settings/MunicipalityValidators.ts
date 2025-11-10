import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 name: 100,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('municipality:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const municipalityExists = await prisma.municipality.findFirst({ where: { id: Number(id) } });
   if (!municipalityExists) {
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
 check('name')
  .notEmpty()
  .withMessage('municipality:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('municipality:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const departmentUuid = req.body.department;
   if (departmentUuid) {
    const municipalityExists = await prisma.municipality.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      departmentUuid: departmentUuid,
     },
    });
    if (municipalityExists) {
     throw new Error('municipality:validation.name.exists_in_department');
    }
   }
   return true;
  }),
 check('region')
  .notEmpty()
  .withMessage('municipality:validation.region.required')
  .bail()
  .isUUID()
  .withMessage('municipality:validation.region.invalid')
  .bail()
  .custom(async regionUuid => {
   const regionExists = await prisma.region.findFirst({ where: { uuid: regionUuid } });
   if (!regionExists) {
    throw new Error('municipality:validation.region.not_found');
   }
   return true;
  }),
 check('department')
  .notEmpty()
  .withMessage('municipality:validation.department.required')
  .bail()
  .isUUID()
  .withMessage('municipality:validation.department.invalid')
  .bail()
  .custom(async departmentUuid => {
   const departmentExists = await prisma.department.findFirst({ where: { uuid: departmentUuid } });
   if (!departmentExists) {
    throw new Error('municipality:validation.department.not_found');
   }
   return true;
  }),
 check('latitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('municipality:validation.latitude.invalid'),
 check('longitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('municipality:validation.longitude.invalid'),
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
  .withMessage('municipality:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const municipalityExists = await prisma.municipality.findFirst({ where: { id: Number(id) } });
   if (!municipalityExists) {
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
 check('name')
  .notEmpty()
  .withMessage('municipality:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('municipality:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   const departmentUuid = req.body.departmentUuid;
   if (validateId && departmentUuid) {
    const municipalityExists = await prisma.municipality.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      departmentUuid: departmentUuid,
      id: { not: Number(validateId) },
     },
    });
    if (municipalityExists) {
     throw new Error('municipality:validation.name.exists_in_department');
    }
   }
   return true;
  }),
  check('region')
  .notEmpty()
  .withMessage('municipality:validation.region.required')
  .bail()
  .isUUID()
  .withMessage('municipality:validation.region.invalid')
  .bail()
  .custom(async regionUuid => {
   const regionExists = await prisma.region.findFirst({ where: { uuid: regionUuid } });
   if (!regionExists) {
    throw new Error('municipality:validation.region.not_found');
   }
   return true;
  }),
 check('department')
  .notEmpty()
  .withMessage('municipality:validation.department.required')
  .bail()
  .isUUID()
  .withMessage('municipality:validation.department.invalid')
  .bail()
  .custom(async departmentUuid => {
   const departmentExists = await prisma.department.findFirst({ where: { uuid: departmentUuid } });
   if (!departmentExists) {
    throw new Error('municipality:validation.department.not_found');
   }
   return true;
  }),
 check('latitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('municipality:validation.latitude.invalid'),
 check('longitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('municipality:validation.longitude.invalid'),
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
  .withMessage('municipality:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('municipality:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   if (ids.length > 0) {
    const existingMunicipalities = await prisma.municipality.findMany({
     where: { id: { in: ids.map(Number) } },
    });
    if (existingMunicipalities.length !== ids.length) {
     throw new Error(
      ids.length === 1 ? 'common:not_found_delete_resource_one' : 'common:not_found_delete_resource_many',
     );
    }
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
