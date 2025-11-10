import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { DocumentTypeRepository } from '@repositories/settings/DocumentTypeRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new DocumentTypeRepository();

export class DocumentTypeController {
 // List all document types with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const documentTypes: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(documentTypes);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single document type by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const documentType: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ document_type: documentType });
  } catch (err) {
   next(err);
  }
 }

 // Create a new document type
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const documentType: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ document_type: documentType, message: req.i18n.t('document_type:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing document type
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const documentType: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ document_type: documentType, message: req.i18n.t('document_type:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more document types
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
