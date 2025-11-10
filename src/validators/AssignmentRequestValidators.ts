import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 reason: 500,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('assignment_request:validation.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const assignmentExists = await prisma.assignmentRequest.findFirst({ where: { id: Number(id) } });
   if (!assignmentExists) {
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

const createRequest = [
 check('employee')
  .notEmpty()
  .withMessage('assignment_request:validation.employee.required')
  .bail()
  .custom(async employee => {
   const employeeExists = await prisma.employee.findFirst({ where: { uuid: employee } });
   if (!employeeExists) {
    throw new Error('assignment_request:validation.employee.not_found');
   }
   return true;
  }),
 check('vehicle')
  .notEmpty()
  .withMessage('assignment_request:validation.vehicle.required')
  .bail()
  .custom(async vehicleUuid => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { uuid: vehicleUuid } });
   if (!vehicleExists) {
    throw new Error('assignment_request:validation.vehicle.not_found');
   }
   return true;
  }),
 check('start_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('assignment_request:validation.start_date.invalid'),

 check('end_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('assignment_request:validation.end_date.invalid')
  .bail()
  .custom((end_date, { req }) => {
   if (req.body.start_date) {
    const startDate = new Date(req.body.start_date);
    const endDate = new Date(end_date);
    if (endDate <= startDate) {
     throw new Error('assignment_request:validation.end_date.before_start_date');
    }
   }
   return true;
  }),
 check('reason')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.reason })
  .withMessage('assignment_request:validation.reason.max_length'),
 check('request_date')
  .notEmpty()
  .withMessage('assignment_request:validation.request_date.required')
  .bail()
  .isISO8601()
  .withMessage('assignment_request:validation.request_date.invalid'),
 (req: Request, res: Response, next: NextFunction): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
   return;
  }
  next();
 },
];

const updateRequest = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('assignment_request:validation.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const assignmentExists = await prisma.assignmentRequest.findFirst({ where: { id: Number(id) } });
   if (!assignmentExists) {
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
 check('employee')
  .notEmpty()
  .withMessage('assignment_request:validation.employee.required')
  .bail()
  .custom(async employee => {
   const employeeExists = await prisma.employee.findFirst({ where: { uuid: employee } });
   if (!employeeExists) {
    throw new Error('assignment_request:validation.employee.not_found');
   }
   return true;
  }),
 check('vehicle')
  .notEmpty()
  .withMessage('assignment_request:validation.vehicle.required')
  .bail()
  .custom(async vehicleUuid => {
   const vehicleExists = await prisma.vehicle.findFirst({ where: { uuid: vehicleUuid } });
   if (!vehicleExists) {
    throw new Error('assignment_request:validation.vehicle.not_found');
   }
   return true;
  }),
 check('start_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('assignment_request:validation.start_date.invalid'),

 check('end_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('assignment_request:validation.end_date.invalid')
  .bail()
  .custom((end_date, { req }) => {
   if (req.body.start_date) {
    const startDate = new Date(req.body.start_date);
    const endDate = new Date(end_date);
    if (endDate <= startDate) {
     throw new Error('assignment_request:validation.end_date.before_start_date');
    }
   }
   return true;
  }),
 check('reason')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.reason })
  .withMessage('assignment_request:validation.reason.max_length'),
 check('request_date')
  .notEmpty()
  .withMessage('assignment_request:validation.request_date.required')
  .bail()
  .isISO8601()
  .withMessage('assignment_request:validation.request_date.invalid'),
 (req: Request, res: Response, next: NextFunction): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
   return;
  }
  next();
 },
];

const validateDeleteIds = [
 check('ids')
  .notEmpty()
  .withMessage('assignment_request:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('assignment_request:validation.delete_ids.invalid')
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
    const existingRequests = await prisma.assignmentRequest.findMany({
     where: { id: { in: ids.map(Number) } },
    });
    if (existingRequests.length !== ids.length) {
     throw new Error(
      ids.length === 1 ? 'common:not_found_delete_resource_one' : 'common:not_found_delete_resource_many',
     );
    }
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

export { validateParamId, createRequest, updateRequest, validateDeleteIds };
