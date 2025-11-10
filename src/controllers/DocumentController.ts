import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { DocumentRepository } from '@repositories/DocumentRepository';
import prisma from '@settings/prisma';
import { extractSimpleMessage, getFileUrl } from '@helpers/CommonHelper';

const { DEFAULT_UPLOAD_FOLDER, NODE_ENV } = process.env;

const repository = new DocumentRepository();

export class DocumentController {
 // List all documents with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const documents: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(documents);
  } catch (err) {
   next(err);
  }
 }

 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single document by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const document: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ document });
  } catch (err) {
   next(err);
  }
 }

 // Download document file by ID
 async downloadFile(req: Request, res: Response, _next: NextFunction) {
  const id: number = Number(req.params.id);
  const document = await prisma.document.findFirst({
   where: { id },
   select: { fileOriginalName: true, fileId: true },
  });

  if (!document || !document.fileId || !document.fileOriginalName) {
   throw new Error('File not found.');
  }

  try {
   const fileUrl = await getFileUrl(document.fileId, DEFAULT_UPLOAD_FOLDER as string, document.fileOriginalName, true);

   if (!fileUrl) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: 'File not found on the server.' });
   }

   if (NODE_ENV === 'development') {
    res.download(fileUrl, document.fileOriginalName);
   } else if (NODE_ENV === 'production') {
    res.redirect(fileUrl);
   }
  } catch (error) {
   throw new Error('File not found on the server.');
  }
 }

 // Create a new document
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const document: object = await repository.create(req);
   res.status(StatusCodes.CREATED).json({
    document,
    message: req.i18n.t('document:create_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing document
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const document: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({
    document,
    message: req.i18n.t('document:update_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more documents
 async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.delete(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('common:delete_success') });
  } catch (err: any) {
   const errorMessage = extractSimpleMessage(err.message);

   res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    message: errorMessage || req.i18n.t('common:delete_error'),
   });
  }
 }
}
