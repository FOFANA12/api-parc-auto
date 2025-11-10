import { check, validationResult, ValidationError, Result } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { dateIsExpired, laravelErrorFormatter } from '@helpers/CommonHelper';
import { UploadedFile } from 'express-fileupload';
import { languages } from '@settings/static-data';
import prisma from '@settings/prisma';

const MAX_LENGTHS = {
 name: 50,
 email: 100,
 phone: 50,
 jobTitle: 50,
 floor: 50,
 office: 20,
 password: 6,
};

const loginRequest = [
 check('email')
  .not()
  .isEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .custom(async email => {
   const existingUser = await prisma.user.findFirst({ where: { email } });
   if (!existingUser) {
    throw new Error('user:validation.email.not_found');
   }
   return true;
  }),
 check('password').not().isEmpty().withMessage('user:validation.password.required'),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const forgetPwdRequest = [
 check('email')
  .not()
  .isEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .custom(async email => {
   const existingUser = await prisma.user.findFirst({ where: { email } });
   if (!existingUser) {
    throw new Error('user:validation.email.not_found');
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

const resetPwdRequest = [
 check('email')
  .not()
  .isEmpty()
  .withMessage('user:validation.email.required')
  .bail()
  .custom(async email => {
   const existingUser = await prisma.user.findFirst({ where: { email } });
   if (!existingUser) {
    throw new Error('user:validation.email.not_found');
   }
   return true;
  }),
 check('password')
  .not()
  .isEmpty()
  .withMessage('user:validation.password.required')
  .bail()
  .isLength({ min: MAX_LENGTHS.password })
  .withMessage('user:validation.password.min_length')
  .bail(),
 check('password_confirm')
  .not()
  .isEmpty()
  .withMessage('user:validation.password_confirm.required')
  .bail()
  .isLength({ min: MAX_LENGTHS.password })
  .withMessage('user:validation.password_confirm.min_length')
  .bail()
  .custom((value, { req }) => {
   const { password } = req.body;
   if (password != null && password !== value) {
    throw new Error('user:validation.password_confirm.not_match');
   }
   return true;
  }),
 check('token').not().isEmpty().withMessage('auth:validation.token.required'),
 (req: Request, res: Response, next: NextFunction) => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
   return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json(laravelErrorFormatter(errors, req));
  }
  next();
 },
];

const updateProfilRequest = [
 check('photo').custom((_, { req }) => {
  if (req.files && req.files.photo) {
   const uploadedFile = req.files.photo as UploadedFile;
   const ALLOWED_FORMATS = ['png', 'jpg', 'jpeg'];

   const fileExtension = uploadedFile.name.split('.').pop()?.toLowerCase();
   if (!fileExtension || !ALLOWED_FORMATS.includes(fileExtension)) {
    throw new Error(
     req.i18n.t('common:photo.invalid_format', {
      format: ALLOWED_FORMATS.join(', '),
     }),
    );
   }

   if (uploadedFile.size > 2 * 1024 * 1024) {
    throw new Error('common:photo.max_size');
   }
  }
  return true;
 }),

 check('name')
  .notEmpty()
  .withMessage('user:validation.name.required')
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
   const validateId: number = req.user?.id as number;

   if (validateId) {
    const existingUser = await prisma.user.findFirst({
     where: {
      email: {
       equals: email,
       mode: 'insensitive',
      },
      id: { not: validateId },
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
  .withMessage('employee:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('user:validation.phone.max_length')
  .bail()
  .custom(async (phone, { req }) => {
   const validateId: number = req.user?.id as number;
   if (validateId) {
    const existingUser = await prisma.user.findFirst({
     where: {
      phone: {
       equals: phone,
       mode: 'insensitive',
      },
      id: { not: validateId },
     },
    });
    if (existingUser) {
     throw new Error('user:validation.phone.exists');
    }
   }
   return true;
  }),
 check('lang')
  .notEmpty()
  .withMessage('user:validation.lang.required')
  .custom(lang => {
   const langExists = Object.values(languages).some(language => language.code === lang);
   if (!langExists) {
    throw new Error('user:validation.lang.not_found');
   }
   return true;
  }),
 check('job_title')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.jobTitle })
  .withMessage('employee:validation.job_title.max_length'),
 check('floor')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.floor })
  .withMessage('employee:validation.floor.max_length'),

 check('office')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.office })
  .withMessage('employee:validation.office.max_length'),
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

export { loginRequest, forgetPwdRequest, resetPwdRequest, updateProfilRequest };
