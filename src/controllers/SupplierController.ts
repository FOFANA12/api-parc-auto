import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { SupplierRepository } from '@repositories/SupplierRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new SupplierRepository();

export class SupplierController {
 // List all suppliers with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const suppliers: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(suppliers);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single supplier by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const supplier: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ supplier });
  } catch (err) {
   next(err);
  }
 }

 // Create a new supplier
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const supplier: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ supplier, message: req.i18n.t('supplier:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing supplier
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const supplier: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ supplier, message: req.i18n.t('supplier:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more suppliers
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
