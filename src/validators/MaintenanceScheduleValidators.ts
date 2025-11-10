import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('maintenance_schedule:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const maintenanceExists = await prisma.maintenanceSchedule.findFirst({ where: { id: Number(id) } });
   if (!maintenanceExists) {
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
 check('vehicle')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.vehicle.required')
  .bail()
  .custom(async vehicle => {
   const equipmentExists = await prisma.vehicle.findFirst({ where: { uuid: vehicle } });
   if (!equipmentExists) {
    throw new Error('maintenance_schedule:validation.vehicle.not_found');
   }
   return true;
  }),
 check('maintenance_type')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.maintenance_type.required')
  .bail()
  .custom(async maintenance_type => {
   const maintenanceExists = await prisma.maintenanceType.findFirst({ where: { uuid: maintenance_type } });
   if (!maintenanceExists) {
    throw new Error('maintenance_schedule:validation.maintenance_type.not_found');
   }
   return true;
  }),
 check('renew_frequency')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.renew_frequency.required')
  .bail()
  .isInt({ min: 1 })
  .withMessage('maintenance_schedule:validation.renew_frequency.invalid'),
 check('alert_threshold')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.alert_threshold.required')
  .bail()
  .isInt({ min: 0 })
  .withMessage('maintenance_schedule:validation.alert_threshold.invalid'),
 check('last_maintenance_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('maintenance_schedule:validation.last_maintenance_date.invalid'),
 check('next_maintenance_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('maintenance_schedule:validation.next_maintenance_date.invalid')
  .bail()
  .custom((next_maintenance_date, { req }) => {
   const lastMaintenanceDate = req.body.last_maintenance_date;
   if (lastMaintenanceDate && new Date(next_maintenance_date) <= new Date(lastMaintenanceDate)) {
    throw new Error('maintenance_schedule:validation.next_maintenance_date.before_last_maintenance_date');
   }
   return true;
  }),
 async (req: Request, res: Response, next: NextFunction) => {
  const vehicleUuid = req.body.vehicle;
  const maintenanceTypeUuid = req.body.maintenance_type;

  if (vehicleUuid && maintenanceTypeUuid) {
   const existingSchedule = await prisma.maintenanceSchedule.findFirst({
    where: {
     vehicleUuid,
     maintenanceTypeUuid,
    },
   });

   if (existingSchedule) {
    return res.status(StatusCodes.CONFLICT).json({
     duplicate_error: req.i18n.t('maintenance_schedule:validation.duplicate'),
     status: StatusCodes.CONFLICT,
    });
   }
  }
  next();
 },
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
  .withMessage('maintenance_schedule:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const maintenanceExists = await prisma.maintenanceSchedule.findFirst({ where: { id: Number(id) } });
   if (!maintenanceExists) {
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
 check('vehicle')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.vehicle.required')
  .bail()
  .custom(async vehicle => {
   const equipmentExists = await prisma.vehicle.findFirst({ where: { uuid: vehicle } });
   if (!equipmentExists) {
    throw new Error('maintenance_schedule:validation.vehicle.not_found');
   }
   return true;
  }),
 check('maintenance_type')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.maintenance_type.required')
  .bail()
  .custom(async maintenance_type => {
   const maintenanceExists = await prisma.maintenanceType.findFirst({ where: { uuid: maintenance_type } });
   if (!maintenanceExists) {
    throw new Error('maintenance_schedule:validation.maintenance_type.not_found');
   }
   return true;
  }),
 check('renew_frequency')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.renew_frequency.required')
  .bail()
  .isInt({ min: 1 })
  .withMessage('maintenance_schedule:validation.renew_frequency.invalid'),
 check('alert_threshold')
  .notEmpty()
  .withMessage('maintenance_schedule:validation.alert_threshold.required')
  .bail()
  .isInt({ min: 0 })
  .withMessage('maintenance_schedule:validation.alert_threshold.invalid'),
 check('last_maintenance_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('maintenance_schedule:validation.last_maintenance_date.invalid'),
 check('next_maintenance_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('maintenance_schedule:validation.next_maintenance_date.invalid')
  .bail()
  .custom((next_maintenance_date, { req }) => {
   const lastMaintenanceDate = req.body.last_maintenance_date;
   if (lastMaintenanceDate && new Date(next_maintenance_date) <= new Date(lastMaintenanceDate)) {
    throw new Error('maintenance_schedule:validation.next_maintenance_date.before_last_maintenance_date');
   }
   return true;
  }),
 async (req: Request, res: Response, next: NextFunction) => {
  const vehicleUuid = req.body.vehicle;
  const maintenanceTypeUuid = req.body.maintenance_type;
  const validateId = req.params.id;

  if (vehicleUuid && maintenanceTypeUuid && validateId) {
   const existingSchedule = await prisma.maintenanceSchedule.findFirst({
    where: {
     vehicleUuid,
     maintenanceTypeUuid,
     id: { not: Number(validateId) },
    },
   });

   if (existingSchedule) {
    return res.status(StatusCodes.CONFLICT).json({
     duplicate_error: req.i18n.t('maintenance_schedule:validation.duplicate'),
     status: StatusCodes.CONFLICT,
    });
   }
  }
  next();
 },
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
  .withMessage('maintenance_schedule:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('maintenance_schedule:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
    if (!ids.every(Number.isInteger)) {
     throw new Error('common:array_ids_not_integer');
    }
    return true;
   })
   .bail()
  .custom(async ids => {
   const existingTypes = await prisma.maintenanceSchedule.findMany({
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
