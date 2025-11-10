import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 description: 500,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('maintenance_intervention:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const interventionExists = await prisma.maintenanceIntervention.findFirst({ where: { id: Number(id) } });
   if (!interventionExists) {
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
 check('maintenance_schedule')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async maintenanceSchedule => {
   const maintenanceExists = await prisma.maintenanceSchedule.findFirst({ where: { uuid: maintenanceSchedule } });
   if (!maintenanceExists) {
    throw new Error('maintenance_intervention:validation.maintenance_schedule.not_found');
   }
   return true;
  }),
 check('vehicle')
  .notEmpty()
  .withMessage('maintenance_intervention:validation.vehicle.required')
  .bail()
  .custom(async vehicle => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { uuid: vehicle } });
   if (!vehicleExists) {
    throw new Error('maintenance_intervention:validation.vehicle.not_found');
   }
   return true;
  }),
 check('maintenance_type')
  .notEmpty()
  .withMessage('maintenance_intervention:validation.maintenance_type.required')
  .bail()
  .custom(async maintenance_type => {
   const maintenanceExists = await prisma.maintenanceType.findFirst({ where: { uuid: maintenance_type } });
   if (!maintenanceExists) {
    throw new Error('maintenance_intervention:validation.maintenance_type.not_found');
   }
   return true;
  }),
 check('maintenance_date')
  .notEmpty()
  .withMessage('maintenance_intervention:validation.maintenance_date.required')
  .bail()
  .isISO8601()
  .withMessage('maintenance_intervention:validation.maintenance_date.invalid'),
 check('description')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.description })
  .withMessage('maintenance_intervention:validation.description.max_length'),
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
  .withMessage('maintenance_intervention:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const interventionExists = await prisma.maintenanceIntervention.findFirst({
    where: { id: Number(id) },
   });
   if (!interventionExists) {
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
 ...createRequest,
];

const validateDeleteIds = [
 check('ids')
  .notEmpty()
  .withMessage('maintenance_intervention:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('maintenance_intervention:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingTypes = await prisma.maintenanceIntervention.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingTypes.length !== ids.length) {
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
