import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { getIndexFromPath, laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';


const validateParamId = [
  param('id')
   .isInt({ min: 1 })
   .withMessage('mission_participant:validation.param_id.invalid')
   .bail()
   .custom(async (id: number) => {
    const missionParticipantExists = await prisma.missionParticipant.findFirst({ where: { id: Number(id) } });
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
 check('items').isArray({ min: 1 }).withMessage('mission_participant:validation.items.required').bail(),
 check('items.*.uuid')
  .notEmpty()
  .withMessage((_value, { req, path }) => {
   const index = getIndexFromPath(path);
   return req.i18n.t('mission_participant:validation.items.uuid.required', {
    line: index,
   });
  })
  .bail()
  .custom(async (uuid, { req, path }) => {
   const participantExists = await prisma.employee.findFirst({ where: { uuid } });
   if (!participantExists) {
    const index = getIndexFromPath(path);
    throw new Error(
     req.i18n.t('mission_participant:validation.items.uuid.not_found', {
      line: index,
     }),
    );
   }
   return true;
  }),
 check('items.*.mission_fee')
  .notEmpty()
  .withMessage((_value, { req, path }) => {
   const index = getIndexFromPath(path);
   return req.i18n.t('mission_participant:validation.items.mission_fee.required', { line: index });
  })
  .bail()
  .isFloat({ gt: 0 })
  .withMessage((_value, { req, path }) => {
   const index = getIndexFromPath(path);
   return req.i18n.t('mission_participant:validation.items.mission_fee.invalid', { line: index });
  }),
];

const createRequest = [
 param('missionId').custom(async id => {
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

const updateRequest = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('mission_vehicle:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const missionParticipantExists = await prisma.missionParticipant.findFirst({ where: { id: Number(id) } });
   if (!missionParticipantExists) {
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
  .withMessage('mission_participant:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('mission_participant:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
   if (!ids.every(Number.isInteger)) {
    throw new Error('common:array_ids_not_integer');
   }
   return true;
  })
  .bail()
  .custom(async ids => {
   const existingMissionParticipants = await prisma.missionParticipant.findMany({
    where: { id: { in: ids.map(Number) } },
   });
   if (existingMissionParticipants.length !== ids.length) {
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
