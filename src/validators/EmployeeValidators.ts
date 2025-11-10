import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { languages } from '@settings/static-data';

const MAX_LENGTHS = {
 name: 100,
 email: 100,
 phone: 20,
 jobTitle: 50,
 floor: 50,
 office: 20,
 password: 6,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('employee:validation.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const employeeExists = await prisma.employee.findFirst({ where: { id: Number(id) } });
   if (!employeeExists) {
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
 check('name')
  .not()
  .isEmpty()
  .withMessage('employee:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('employee:validation.name.max_length'),
 check('email').custom(async (email, { req }) => {
  if (email) {
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   if (!emailRegex.test(email)) {
    throw new Error('employee:validation.email.invalid');
   }
   if (email && email.length > MAX_LENGTHS.email) {
    throw new Error('employee:validation.email.max_length');
   }

   const existingEmail = await prisma.user.findFirst({
    where: {
     email: {
      equals: email,
      mode: 'insensitive',
     },
    },
   });

   if (existingEmail) {
    throw new Error('employee:validation.email.exists');
   }
  }

  if (req.body.can_logged_in) {
   if (!email) {
    throw new Error('employee:validation.email.required');
   }
  }

  return true;
 }),
 check('lang')
  .not()
  .isEmpty()
  .withMessage('employee:validation.lang.required')
  .bail()
  .custom(lang => {
   const langExists = languages.some(language => language.code === lang);
   if (!langExists) {
    throw new Error('employee:validation.lang.not_found');
   }
   return true;
  }),

 check('phone')
  .not()
  .isEmpty()
  .withMessage('employee:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('employee:validation.phone.max_length')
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
    throw new Error('employee:validation.phone.exists');
   }
   return true;
  }),

 check('job_title')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.jobTitle })
  .withMessage('employee:validation.job_title.max_length'),

 check('organization_unit')
  .notEmpty()
  .withMessage('employee:validation.organization_unit_uuid.required')
  .bail()
  .custom(async organizationUnit => {
   const existingUnit = await prisma.organizationUnit.findFirst({ where: { uuid: organizationUnit } });
   if (!existingUnit) {
    throw new Error('employee:validation.organization_unit_uuid.not_found');
   }
   return true;
  }),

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
  .custom((value, { req }) => {
   if (req.body.can_logged_in) {
    if (value && value.length < MAX_LENGTHS.password) {
     throw new Error('employee:validation.password.min_length');
    }
   }
   return true;
  }),

 check('password_confirm')
  .optional({ checkFalsy: true, nullable: true })
  .custom((value, { req }) => {
   if (req.body.can_logged_in) {
    const { password } = req.body;
    if (value && !password) {
     throw new Error('employee:validation.password_confirm.not_match');
    }
    if (password && password !== value) {
     throw new Error('employee:validation.password_confirm.not_match');
    }
   }
   return true;
  }),

 check('role').custom(async (role, { req }) => {
  if (req.body.can_logged_in) {
   if (!role) {
    throw new Error('employee:validation.role.required');
   }
   const roleExists = await prisma.role.findFirst({ where: { uuid: role } });
   if (!roleExists) {
    throw new Error('employee:validation.role.not_found');
   }
  }
  return true;
 }),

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
  .withMessage('employee:validation.param_id.invalid')
  .bail()
  .custom(async (id: number) => {
   const employeeExists = await prisma.employee.findFirst({ where: { id: Number(id) } });
   if (!employeeExists) {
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
  .withMessage('employee:validation.name.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.name })
  .withMessage('employee:validation.name.max_length'),

 check('email').custom(async (email, { req }) => {
  if (email) {
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   if (!emailRegex.test(email)) {
    throw new Error('employee:validation.email.invalid');
   }
   if (email && email.length > MAX_LENGTHS.email) {
    throw new Error('employee:validation.email.max_length');
   }

   const validateId: number = req.params?.id as number;
   if (validateId) {
    const existingEmail = await prisma.user.findFirst({
     where: {
      email: {
       equals: email,
       mode: 'insensitive',
      },
      id: Number(validateId),
     },
    });
    if (existingEmail) {
     throw new Error('employee:validation.email.exists');
    }
   }
  }

  if (req.body.can_logged_in) {
   if (!email) {
    throw new Error('employee:validation.email.required');
   }
  }
  return true;
 }),

 check('lang')
  .not()
  .isEmpty()
  .withMessage('employee:validation.lang.required')
  .bail()
  .custom(lang => {
   const langExists = languages.some(language => language.code === lang);
   if (!langExists) {
    throw new Error('employee:validation.lang.not_found');
   }
   return true;
  }),

 check('phone')
  .not()
  .isEmpty()
  .withMessage('employee:validation.phone.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.phone })
  .withMessage('employee:validation.phone.max_length')
  .bail()
  .custom(async (phone, { req }) => {
   const validateId: number = req.params?.id as number;
   if (validateId) {
    const existingPhone = await prisma.user.findFirst({
     where: {
      phone: {
       equals: phone,
       mode: 'insensitive',
      },
      id: Number(validateId),
     },
    });
    if (existingPhone) {
     throw new Error('employee:validation.phone.exists');
    }
   }
   return true;
  }),
 check('job_title')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.jobTitle })
  .withMessage('employee:validation.job_title.max_length'),

 check('organization_unit')
  .notEmpty()
  .withMessage('employee:validation.organization_unit_uuid.required')
  .bail()
  .custom(async organizationUnit => {
   const existingUnit = await prisma.organizationUnit.findFirst({ where: { uuid: organizationUnit } });
   if (!existingUnit) {
    throw new Error('employee:validation.organization_unit_uuid.not_found');
   }
   return true;
  }),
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
  .custom((value, { req }) => {
   if (req.body.can_logged_in) {
    if (value && value.length < MAX_LENGTHS.password) {
     throw new Error('employee:validation.password.min_length');
    }
   }
   return true;
  }),

 check('password_confirm')
  .optional({ checkFalsy: true, nullable: true })
  .custom((value, { req }) => {
   if (req.body.can_logged_in) {
    const { password } = req.body;
    if (value && !password) {
     throw new Error('employee:validation.password_confirm.not_match');
    }
    if (password && password !== value) {
     throw new Error('employee:validation.password_confirm.not_match');
    }
   }
   return true;
  }),

 check('role').custom(async (role, { req }) => {
  if (req.body.can_logged_in) {
   if (!role) {
    throw new Error('employee:validation.role.required');
   }
   const roleExists = await prisma.role.findFirst({ where: { uuid: role } });
   if (!roleExists) {
    throw new Error('employee:validation.role.not_found');
   }
  }
  return true;
 }),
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
  .not()
  .isEmpty()
  .withMessage('employee:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('employee:validation.delete_ids.invalid')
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
     where: { id: { in: ids.map(Number) } },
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
