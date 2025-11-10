import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { getIndexFromPath, laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('mission_fuel:validation.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const missionParticipantExists = await prisma.missionFuel.findFirst({ where: { id: Number(id) } });
   if (!missionParticipantExists) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 (req: Request, res: Response, next: NextFunction): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   const error = errors.array({ onlyFirstError: true });
   res.status(StatusCodes.BAD_REQUEST).json({ message: req.i18n.t(error[0].msg), status: StatusCodes.BAD_REQUEST });
   return;
  }
  next();
 },
];

const baseRequest = [
 check('quantity')
  .notEmpty()
  .withMessage('mission_fuel:validation.quantity.required')
  .bail()
  .isFloat({ gt: 0 })
  .withMessage('mission_fuel:validation.quantity.invalid'),
 check('unit_price')
  .notEmpty()
  .withMessage('mission_fuel:validation.unit_price.required')
  .bail()
  .isFloat({ gt: 0 })
  .withMessage('mission_fuel:validation.unit_price.invalid'),
];

const createRequest = [
 param('missionId')
  .notEmpty()
  .withMessage('mission:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const existingMission = await prisma.mission.findUnique({ where: { id: Number(id) } });
   if (!existingMission) {
    throw new Error('common:not_found_resource');
   }
   return true;
  }),
 check('fuel_type')
  .notEmpty()
  .withMessage('mission_fuel:validation.fuel_type.required')
  .bail()
  .custom(async fuel_type => {
   const fuelTypeExists = await prisma.fuelType.findFirst({ where: { uuid: fuel_type } });
   if (!fuelTypeExists) {
    throw new Error('mission_fuel:validation.fuel_type.not_found');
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
  .withMessage('mission_vehicle:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const missionFuelExists = await prisma.missionFuel.findFirst({ where: { id: Number(id) } });
   if (!missionFuelExists) {
    throw new Error('common:not_found_resource');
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
  .withMessage('mission_fuel:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('mission_fuel:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingMissionFuels = await prisma.missionFuel.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingMissionFuels.length !== ids.length) {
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
