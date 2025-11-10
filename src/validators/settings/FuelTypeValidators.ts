import { check, validationResult, ValidationError, Result, param } from 'express-validator';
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
  .withMessage('fuel_type:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const fuelTypeExists = await prisma.fuelType.findFirst({ where: { id: Number(id) } });
   if (!fuelTypeExists) {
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
  .withMessage('fuel_type:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('fuel_type:validation.name.max_length')
  .bail()
  .custom(async name => {
   const fuelTypeExists = await prisma.fuelType.findFirst({
    where: {
     name: {
      equals: name,
      mode: 'insensitive',
     },
    },
   });
   if (fuelTypeExists) {
    throw new Error('fuel_type:validation.name.exists');
   }
   return true;
  }),
 check('unit_price')
  .notEmpty()
  .withMessage('fuel_type:validation.unit_price.required')
  .bail()
  .isFloat({ gt: 0 })
  .withMessage('fuel_type:validation.unit_price.invalid'),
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
  .withMessage('fuel_type:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const fuelTypeExists = await prisma.fuelType.findFirst({ where: { id: Number(id) } });
   if (!fuelTypeExists) {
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
  .withMessage('fuel_type:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('fuel_type:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const fuelTypeExists = await prisma.fuelType.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (fuelTypeExists) {
     throw new Error('fuel_type:validation.name.exists');
    }
   }
   return true;
  }),
 check('unit_price')
  .notEmpty()
  .withMessage('fuel_type:validation.unit_price.required')
  .bail()
  .isFloat({ gt: 0 })
  .withMessage('fuel_type:validation.unit_price.invalid'),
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
  .withMessage('fuel_type:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('fuel_type:validation.delete_ids.invalid')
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
    const existingFuelTypes = await prisma.fuelType.findMany({
     where: { id: { in: ids.map(Number) } },
    });
    if (existingFuelTypes.length !== ids.length) {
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
