import { check, validationResult, ValidationError, Result, param, query } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 abbreviation: 100,
 name: 100,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('organization_unit:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const unitExists = await prisma.organizationUnit.findFirst({ where: { id: Number(id) } });
   if (!unitExists) {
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
 check('abbreviation')
  .not()
  .isEmpty()
  .withMessage('organization_unit:validation.abbreviation.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.abbreviation })
  .withMessage('organization_unit:validation.abbreviation.max_length')
  .bail()
  .custom(async abbreviation => {
   const unitExists = await prisma.organizationUnit.findFirst({
    where: {
     abbreviation: {
      equals: abbreviation,
      mode: 'insensitive',
     },
    },
   });
   if (unitExists) {
    throw new Error('organization_unit:validation.abbreviation.exists');
   }
   return true;
  }),
 check('name')
  .not()
  .isEmpty()
  .withMessage('organization_unit:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('organization_unit:validation.name.max_length')
  .bail()
  .custom(async name => {
   const unitExists = await prisma.organizationUnit.findFirst({
    where: {
     name: {
      equals: name,
      mode: 'insensitive',
     },
    },
   });
   if (unitExists) {
    throw new Error('organization_unit:validation.name.exists');
   }
   return true;
  }),
 check('parent')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async parent => {
   const parentExists = await prisma.organizationUnit.findFirst({
    where: { uuid: parent },
   });
   if (!parentExists) {
    throw new Error('organization_unit:validation.parent.not_found');
   }
   return true;
  }),
 check('region')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async region => {
   const regionExists = await prisma.region.findFirst({
    where: { uuid: region },
   });
   if (!regionExists) {
    throw new Error('organization_unit:validation.region.not_found');
   }
   return true;
  }),
 check('department')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async department => {
   const departmentExists = await prisma.department.findFirst({
    where: { uuid: department },
   });
   if (!departmentExists) {
    throw new Error('organization_unit:validation.department.not_found');
   }
   return true;
  }),
 check('municipality')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async municipality => {
   const municipalityExists = await prisma.municipality.findFirst({
    where: { uuid: municipality },
   });
   if (!municipalityExists) {
    throw new Error('organization_unit:validation.municipality.not_found');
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
  .withMessage('organization_unit:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const existingUnits = await prisma.organizationUnit.findFirst({ where: { id: Number(id) } });
   if (!existingUnits) {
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
 check('abbreviation')
  .not()
  .isEmpty()
  .withMessage('organization_unit:validation.abbreviation.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.abbreviation })
  .withMessage('organization_unit:validation.abbreviation.max_length')
  .bail()
  .custom(async (abbreviation, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const unitExists = await prisma.organizationUnit.findFirst({
     where: {
      abbreviation: {
       equals: abbreviation,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (unitExists) {
     throw new Error('organization_unit:validation.abbreviation.exists');
    }
   }
   return true;
  }),
 check('name')
  .not()
  .isEmpty()
  .withMessage('organization_unit:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('organization_unit:validation.name.max_length')
  .bail()
  .custom(async (name, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const unitExists = await prisma.organizationUnit.findFirst({
     where: {
      name: {
       equals: name,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (unitExists) {
     throw new Error('organization_unit:validation.name.exists');
    }
   }
   return true;
  }),
 check('parent')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async (parent, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const parentExists = await prisma.organizationUnit.findFirst({
     where: { uuid: parent },
    });
    if (!parentExists) {
     throw new Error('organization_unit:validation.parent.not_found');
    }

    if (parentExists.id === validateId) {
     throw new Error('organization_unit:validation.parent.invalid');
    }
   }

   return true;
  }),
 check('region')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async region => {
   const regionExists = await prisma.region.findFirst({
    where: { uuid: region },
   });
   if (!regionExists) {
    throw new Error('organization_unit:validation.region.not_found');
   }
   return true;
  }),
 check('department')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async department => {
   const departmentExists = await prisma.department.findFirst({
    where: { uuid: department },
   });
   if (!departmentExists) {
    throw new Error('organization_unit:validation.department.not_found');
   }
   return true;
  }),
 check('municipality')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async municipality => {
   const municipalityExists = await prisma.municipality.findFirst({
    where: { uuid: municipality },
   });
   if (!municipalityExists) {
    throw new Error('organization_unit:validation.municipality.not_found');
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
  .not()
  .isEmpty()
  .withMessage('organization_unit:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('organization_unit:validation.delete_ids.invalid')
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
    const existingUnits = await prisma.organizationUnit.findMany({
     where: { id: { in: ids.map(Number) } },
    });
    if (existingUnits.length !== ids.length) {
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
