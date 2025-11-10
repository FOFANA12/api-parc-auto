import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { getIndexFromPath, laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const baseRequest = [
 check('items').isArray({ min: 1 }).withMessage('mission_vehicle:validation.items.required').bail(),
 check('items.*.uuid')
  .notEmpty()
  .withMessage((_value, { req, path }) => {
   const index = getIndexFromPath(path);
   return req.i18n.t('mission_vehicle:validation.items.uuid.required', { line: index });
  })
  .bail()
  .custom(async (uuid, { req, path }) => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { uuid } });
   if (!vehicleExists) {
    const index = getIndexFromPath(path);
    throw new Error(req.i18n.t('mission_vehicle:validation.items.uuid.not_found', { line: index }));
   }
   return true;
  }),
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
  .withMessage('mission_vehicle:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('mission_vehicle:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingMissionVehicles = await prisma.missionVehicle.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingMissionVehicles.length !== ids.length) {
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

export { createRequest, validateDeleteIds };
