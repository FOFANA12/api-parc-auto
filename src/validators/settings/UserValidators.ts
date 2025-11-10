import { check, validationResult, ValidationError, Result, param, query } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { languages } from '@settings/static-data';

const MAX_LENGTHS = {
 name: 100,
 email: 100,
 phone: 50,
 password: 6,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('user:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const existingUser = await prisma.user.findUnique({ where: { id: Number(id), employee: null } });
   if (!existingUser) {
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
  .not()
  .isEmpty()
  .withMessage('user:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('user:validation.name.max_length'),
 check('email')
  .not()
  .isEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .isEmail()
  .withMessage('user:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('user:validation.email.max_length')
  .bail()
  .custom(async email => {
   const existingEmail = await prisma.user.findFirst({
    where: {
     email: {
      equals: email,
      mode: 'insensitive',
     },
    },
   });
   if (existingEmail) {
    throw new Error('user:validation.email.exists');
   }
   return true;
  }),
 check('phone')
  .not()
  .isEmpty()
  .withMessage('user:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('user:validation.phone.max_length')
  .bail()
  .custom(async phone => {
   const existingPhone = await prisma.user.findFirst({
    where: {
     phone: {
      equals: phone,
      mode: 'insensitive',
     },
    },
   });
   if (existingPhone) {
    throw new Error('user:validation.phone.exists');
   }
   return true;
  }),
 check('lang')
  .not()
  .isEmpty()
  .withMessage('user:validation.lang.required')
  .bail()
  .custom(lang => {
   const langExists = languages.some(language => language.code === lang);
   if (!langExists) {
    throw new Error('user:validation.lang.not_found');
   }
   return true;
  }),
 check('role')
  .not()
  .isEmpty()
  .withMessage('user:validation.role.required')
  .bail()
  .custom(async role => {
   const roleExists = await prisma.role.findFirst({
    where: { uuid: role },
   });
   if (!roleExists) {
    throw new Error('user:validation.role.not_found');
   }

   return true;
  }),
 check('password')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ min: MAX_LENGTHS.password })
  .withMessage('user:validation.password.min_length'),
 check('password_confirm').custom((value, { req }) => {
  const { password } = req.body;
  if (value && !password) {
   throw new Error('user:validation.password_confirm.not_match');
  }
  if (password && password !== value) {
   throw new Error('user:validation.password_confirm.not_match');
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
  .withMessage('user:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const existingUser = await prisma.user.findUnique({ where: { id: Number(id), employee: null } });
   if (!existingUser) {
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
  .not()
  .isEmpty()
  .withMessage('user:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('user:validation.name.max_length'),
 check('email')
  .not()
  .isEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .isEmail()
  .withMessage('user:validation.email.invalid')
  .bail()
  .isLength({ max: MAX_LENGTHS.email })
  .withMessage('user:validation.email.max_length')
  .bail()
  .custom(async (email, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const existingUser = await prisma.user.findFirst({
     where: {
      email: {
       equals: email,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (existingUser) {
     throw new Error('user:validation.email.exists');
    }
   }
   return true;
  }),

 check('phone')
  .not()
  .isEmpty()
  .withMessage('user:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('user:validation.phone.max_length')
  .bail()
  .custom(async (phone, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const existingUser = await prisma.user.findFirst({
     where: {
      phone: {
       equals: phone,
       mode: 'insensitive',
      },
      id: { not: Number(validateId) },
     },
    });
    if (existingUser) {
     throw new Error('user:validation.phone.exists');
    }
   }
   return true;
  }),
 check('lang')
  .not()
  .isEmpty()
  .withMessage('user:validation.lang.required')
  .bail()
  .custom(lang => {
   const langExists = languages.some(language => language.code === lang);
   if (!langExists) {
    throw new Error('user:validation.lang.not_found');
   }
   return true;
  }),
 check('role')
  .not()
  .isEmpty()
  .withMessage('user:validation.role.required')
  .bail()
  .custom(async role => {
   const roleExists = await prisma.role.findFirst({
    where: { uuid: role },
   });
   if (!roleExists) {
    throw new Error('user:validation.role.not_found');
   }

   return true;
  }),
 check('password')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ min: MAX_LENGTHS.password })
  .withMessage('user:validation.password.min_length'),
 check('password_confirm').custom((value, { req }) => {
  const { password } = req.body;
  if (value && !password) {
   throw new Error('user:validation.password_confirm.not_match');
  }
  if (password && password !== value) {
   throw new Error('user:validation.password_confirm.not_match');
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
  .withMessage('user:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('user:validation.delete_ids.invalid')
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
    const existingUser = await prisma.user.findMany({
     where: { id: { in: ids.map(Number) }, employee: null },
    });
    if (existingUser.length !== ids.length) {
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
