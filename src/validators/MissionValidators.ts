import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { missionTypes } from '@settings/static-data';
import { MissionType } from '@prisma/client';

const MAX_LENGTHS = {
 objective: 100,
 description: 500,
 country: 500,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('mission:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const missionExists = await prisma.mission.findFirst({ where: { id: Number(id) } });
   if (!missionExists) {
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

const baseRequest = [
 check('objective')
  .notEmpty()
  .withMessage('mission:validation.objective.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.objective })
  .withMessage('mission:validation.country.max_length'),
 check('description')
  .notEmpty()
  .withMessage('mission:validation.description.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.description })
  .withMessage('mission:validation.country.max_length'),
 check('start_date')
  .notEmpty()
  .withMessage('mission:validation.start_date.required')
  .bail()
  .isISO8601()
  .withMessage('mission:validation.start_date.invalid'),
 check('end_date')
  .notEmpty()
  .withMessage('mission:validation.end_date.required')
  .bail()
  .isISO8601()
  .withMessage('mission:validation.end_date.invalid')
  .bail()
  .custom((endDate, { req }) => {
   const startDate = req.body.startDate;
   if (startDate && new Date(endDate) <= new Date(startDate)) {
    throw new Error('mission:validation.end_date.before_start_date');
   }
   if (startDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const differenceInMilliseconds = end.getTime() - start.getTime();
    const differenceInDays = differenceInMilliseconds / (1000 * 60 * 60 * 24);

    if (differenceInDays < 1) {
     throw new Error('mission:validation.end_date.less_than_one_day');
    }
   }
   return true;
  }),
 check('organization_unit')
  .notEmpty()
  .withMessage('mission:validation.organization_unit.required')
  .bail()
  .custom(async unitUuid => {
   const unitExists = await prisma.organizationUnit.findFirst({ where: { uuid: unitUuid } });
   if (!unitExists) {
    throw new Error('mission:validation.organization_unit.not_found');
   }
   return true;
  }),
 check('chief')
  .notEmpty()
  .withMessage('mission:validation.chief.required')
  .bail()
  .custom(async chiefUuid => {
   const chiefExists = await prisma.employee.findFirst({ where: { uuid: chiefUuid } });
   if (!chiefExists) {
    throw new Error('mission:validation.chief.not_found');
   }
   return true;
  }),
 check('mission_type')
  .not()
  .isEmpty()
  .withMessage('employee:validation.mission_type.required')
  .bail()
  .custom(missionType => {
   const validTypes = missionTypes.some(m => m.code === missionType);
   if (!validTypes) {
    throw new Error('employee:validation.mission_type.invalid');
   }
   return true;
  }),
 check('region').custom(async (region, { req }) => {
  const missionType = req.body.mission_type;

  if (missionType === MissionType.INTERNAL) {
   if (!region) {
    throw new Error('mission:validation.region.required');
   }

   const regionExists = await prisma.region.findFirst({ where: { uuid: region } });
   if (!regionExists) {
    throw new Error('mission:validation.region.not_found');
   }
  }

  return true;
 }),

 check('department').custom(async (department, { req }) => {
  const missionType = req.body.mission_type;

  if (missionType === MissionType.INTERNAL) {
   if (!department) {
    throw new Error('mission:validation.department.required');
   }

   const departmentExists = await prisma.department.findFirst({ where: { uuid: department } });
   if (!departmentExists) {
    throw new Error('mission:validation.department.not_found');
   }
  }

  return true;
 }),

 check('municipality').custom(async (municipality, { req }) => {
  const missionType = req.body.mission_type;

  if (missionType === MissionType.INTERNAL) {
   if (!municipality) {
    throw new Error('mission:validation.municipality.required');
   }

   const municipalityExists = await prisma.municipality.findFirst({ where: { uuid: municipality } });
   if (!municipalityExists) {
    throw new Error('mission:validation.municipality.not_found');
   }
  }

  return true;
 }),
 check('country').custom((country, { req }) => {
  const missionType = req.body.mission_type;

  if (missionType && missionType === MissionType.EXTERNAL) {
   if (!country) {
    throw new Error('mission:validation.country.required');
   }

   if (country.length > MAX_LENGTHS.country) {
    throw new Error('mission:validation.country.max_length');
   }
  }

  return true;
 }),
];

const createRequest = [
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
  .withMessage('mission:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const missionExists = await prisma.mission.findFirst({ where: { id: Number(id) } });
   if (!missionExists) {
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
  .withMessage('mission:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('mission:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingMissions = await prisma.mission.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingMissions.length !== ids.length) {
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
