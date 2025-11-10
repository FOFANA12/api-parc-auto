import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 name: 100,
 taxId: 50,
 email: 100,
 phone: 20,
 address: 255,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('supplier:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const supplierExists = await prisma.supplier.findFirst({ where: { id: Number(id) } });
   if (!supplierExists) {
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
  .withMessage('supplier:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('supplier:validation.name.max_length')
  .bail()
  .custom(async name => {
   const supplierExists = await prisma.supplier.findFirst({
    where: {
     name: {
      equals: name,
      mode: 'insensitive',
     },
    },
   });
   if (supplierExists) {
    throw new Error('supplier:validation.name.exists');
   }
   return true;
  }),
 check('tax_id')
  .notEmpty()
  .withMessage('supplier:validation.tax_id.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.taxId })
  .withMessage('supplier:validation.tax_id.max_length')
  .bail()
  .custom(async taxId => {
   const supplierExists = await prisma.supplier.findFirst({ where: { taxId } });
   if (supplierExists) {
    throw new Error('supplier:validation.tax_id.exists');
   }
   return true;
  }),
 check('email')
  .optional({ checkFalsy: true, nullable: true })
  .isEmail()
  .withMessage('supplier:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('supplier:validation.email.max_length'),
 check('phone')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('supplier:validation.phone.max_length'),
 check('address')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.address })
  .withMessage('supplier:validation.address.max_length'),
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
  .withMessage('supplier:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const supplierExists = await prisma.supplier.findFirst({ where: { id: Number(id) } });
   if (!supplierExists) {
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
  .withMessage('supplier:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('supplier:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const supplierExists = await prisma.supplier.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (supplierExists) {
     throw new Error('supplier:validation.name.exists');
    }
   }
   return true;
  }),
 check('tax_id')
  .notEmpty()
  .withMessage('supplier:validation.tax_id.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.taxId })
  .withMessage('supplier:validation.tax_id.max_length')
  .bail()
  .custom(async (taxId, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const supplierExists = await prisma.supplier.findFirst({
     where: { taxId, id: { not: Number(validateId) } },
    });
    if (supplierExists) {
     throw new Error('supplier:validation.tax_id.exists');
    }
   }
   return true;
  }),
 check('email')
  .optional({ checkFalsy: true, nullable: true })
  .isEmail()
  .withMessage('supplier:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('supplier:validation.email.max_length'),
 check('phone')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('supplier:validation.phone.max_length'),
 check('address')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.address })
  .withMessage('supplier:validation.address.max_length'),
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
  .withMessage('supplier:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('supplier:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
    if (!ids.every(Number.isInteger)) {
     throw new Error('common:array_ids_not_integer');
    }
    return true;
   })
   .bail()
  .custom(async ids => {
   const existingSuppliers = await prisma.supplier.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingSuppliers.length !== ids.length) {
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
