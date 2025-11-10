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
  .withMessage('department:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const departmentExists = await prisma.department.findFirst({ where: { id: Number(id) } });
   if (!departmentExists) {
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
  .withMessage('department:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('department:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const regionUuid = req.body.region;
   if (regionUuid) {
    const departmentExists = await prisma.department.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      regionUuid,
     },
    });
    if (departmentExists) {
     throw new Error('department:validation.name.exists_in_region');
    }
   }
   return true;
  }),
 check('region')
  .notEmpty()
  .withMessage('department:validation.region.required')
  .bail()
  .custom(async region => {
   const regionExists = await prisma.region.findFirst({ where: { uuid: region } });
   if (!regionExists) {
    throw new Error('department:validation.region.not_found');
   }
   return true;
  }),
 check('latitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('department:validation.latitude.invalid'),
 check('longitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('department:validation.longitude.invalid'),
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
  .withMessage('department:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const departmentExists = await prisma.department.findFirst({ where: { id: Number(id) } });
   if (!departmentExists) {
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
  .withMessage('department:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('department:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   const regionUuid = req.body.regionUuid;
   if (validateId && regionUuid) {
    const departmentExists = await prisma.department.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      regionUuid,
      id: { not: Number(validateId) },
     },
    });
    if (departmentExists) {
     throw new Error('department:validation.name.exists_in_region');
    }
   }
   return true;
  }),
 check('region')
  .notEmpty()
  .withMessage('department:validation.region.required')
  .bail()
  .custom(async region => {
   const regionExists = await prisma.region.findFirst({ where: { uuid: region } });
   if (!regionExists) {
    throw new Error('department:validation.region.not_found');
   }
   return true;
  }),
 check('latitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('department:validation.latitude.invalid'),
 check('longitude')
  .optional({ checkFalsy: true, nullable: true })
  .isFloat()
  .withMessage('department:validation.longitude.invalid'),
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
  .withMessage('department:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('department:validation.delete_ids.invalid')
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
    const existingDepartments = await prisma.department.findMany({
     where: { id: { in: ids.map(Number) } },
    });
    if (existingDepartments.length !== ids.length) {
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
