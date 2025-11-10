import { check, validationResult, ValidationError, Result, param } from 'express-validator';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { laravelErrorFormatter } from '@helpers/CommonHelper';
import prisma from '@settings/prisma';
import { UploadedFile } from 'express-fileupload';

const MAX_LENGTHS = {
 title: 100,
 notes: 500,
};

const validateParamId = [
 param('id')
  .isInt({ min: 1 })
  .withMessage('document:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const documentExists = await prisma.document.findFirst({ where: { id: Number(id) } });
   if (!documentExists) {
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

const checkFile = check('document_file').custom((_, { req }) => {
 if (req.files && req.files.document_file) {
  const uploadedFile = req.files.document_file as UploadedFile;
  const ALLOWED_FORMATS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'];

  const fileExtension = uploadedFile.name.split('.').pop()?.toLowerCase();
  if (!fileExtension || !ALLOWED_FORMATS.includes(fileExtension)) {
   throw new Error(
    req.i18n.t('document:validation.document_file.invalid_format', {
     format: ALLOWED_FORMATS.join(', '),
    }),
   );
  }

  // Check file size (max 2MB in this case)
  if (uploadedFile.size > 2 * 1024 * 1024) {
   throw new Error(req.i18n.t('vehicle:validation.document_file.max_size'));
  }
 }
 return true;
});

const createRequest = [
 checkFile,
 check('title')
  .not()
  .isEmpty()
  .withMessage('document:validation.title.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.title })
  .withMessage('document:validation.title.max_length')
  .bail()
  .custom(async (title, { req }) => {
   const vehicleUuid: string = req.body?.vehicle as string;
   if (vehicleUuid) {
    const equipmentExists = await prisma.document.findFirst({
     where: {
      title: {
       equals: title,
       mode: 'insensitive',
      },
      vehicleUuid,
     },
    });
    if (equipmentExists) {
     throw new Error('document:validation.title.exists');
    }
   }

   return true;
  }),
 check('vehicle')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async vehicle => {
   const equipmentExists = await prisma.vehicle.findFirst({ where: { uuid: vehicle } });
   if (!equipmentExists) {
    throw new Error('document:validation.vehicle.not_found');
   }
   return true;
  }),
 check('document_type')
  .notEmpty()
  .withMessage('document:validation.document_type.required')
  .bail()
  .custom(async document_type => {
   const documentTypeExists = await prisma.documentType.findFirst({ where: { uuid: document_type } });
   if (!documentTypeExists) {
    throw new Error('document:validation.document_type.not_found');
   }
   return true;
  }),
 check('alert_threshold')
  .optional({ checkFalsy: true, nullable: true })
  .isInt({ min: 0 })
  .withMessage('document:validation.alert_threshold.invalid'),
 check('issue_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('document:validation.issue_date.invalid'),
 check('expiry_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('document:validation.expiry_date.invalid')
  .bail()
  .custom((expiryDate, { req }) => {
   const issueDate = req.body?.issue_date;

   if (issueDate && expiryDate) {
    const issueDateObj = new Date(issueDate);
    const expiryDateObj = new Date(expiryDate);

    if (expiryDateObj < issueDateObj) {
     throw new Error('document:validation.expiry_date.before_issue_date');
    }
   }

   return true;
  }),
 check('notes')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.notes })
  .withMessage('document:validation.notes.max_length'),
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
  .withMessage('document:validation.param_id.invalid')
  .bail()
  .custom(async id => {
   const documentExists = await prisma.document.findFirst({ where: { id: Number(id) } });
   if (!documentExists) {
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
 checkFile,
 check('title')
  .not()
  .isEmpty()
  .withMessage('document:validation.title.required')
  .bail()
  .isLength({ max: MAX_LENGTHS.title })
  .withMessage('document:validation.title.max_length')
  .bail()
  .custom(async (title, { req }) => {
   const validateId: number = req.params?.id as number;
   const vehicleUuid: string = req.body?.vehicle as string;
   if (vehicleUuid && validateId) {
    const equipmentExists = await prisma.document.findFirst({
     where: {
      title: {
       equals: title,
       mode: 'insensitive',
      },
      vehicleUuid,
      id: { not: Number(validateId) },
     },
    });
    if (equipmentExists) {
     throw new Error('document:validation.title.exists');
    }
   }
   return true;
  }),
 check('vehicle')
  .optional({ checkFalsy: true, nullable: true })
  .custom(async vehicle => {
   const equipmentExists = await prisma.vehicle.findFirst({ where: { uuid: vehicle } });
   if (!equipmentExists) {
    throw new Error('document:validation.vehicle.not_found');
   }
   return true;
  }),
 check('document_type')
  .notEmpty()
  .withMessage('document:validation.document_type.required')
  .bail()
  .custom(async document_type => {
   const documentTypeExists = await prisma.documentType.findFirst({ where: { uuid: document_type } });
   if (!documentTypeExists) {
    throw new Error('document:validation.document_type.not_found');
   }
   return true;
  }),
 check('alert_threshold')
  .optional({ checkFalsy: true, nullable: true })
  .isInt({ min: 0 })
  .withMessage('document:validation.alert_threshold.invalid'),
 check('issue_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('document:validation.issue_date.invalid'),
 check('expiry_date')
  .optional({ checkFalsy: true, nullable: true })
  .isISO8601()
  .withMessage('document:validation.expiry_date.invalid'),
 check('notes')
  .optional({ checkFalsy: true, nullable: true })
  .isLength({ max: MAX_LENGTHS.notes })
  .withMessage('document:validation.notes.max_length')
  .bail()
  .custom((expiryDate, { req }) => {
   const issueDate = req.body?.issue_date;

   if (issueDate && expiryDate) {
    const issueDateObj = new Date(issueDate);
    const expiryDateObj = new Date(expiryDate);

    if (expiryDateObj < issueDateObj) {
     throw new Error('document:validation.expiry_date.before_issue_date');
    }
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
  .notEmpty()
  .withMessage('document:validation.delete_ids.required')
  .bail()
  .isArray({ min: 1 })
  .withMessage('document:validation.delete_ids.invalid')
  .bail()
  .custom((ids: any[]) => {
    if (!ids.every(Number.isInteger)) {
     throw new Error('common:array_ids_not_integer');
    }
    return true;
   })
   .bail()
  .custom(async ids => {
   const existingTypes = await prisma.document.findMany({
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
