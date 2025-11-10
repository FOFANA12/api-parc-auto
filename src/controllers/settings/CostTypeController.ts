import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { CostTypeRepository } from '@repositories/settings/CostTypeRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new CostTypeRepository();

export class CostTypeController {
 // List all cost types with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const costTypes: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(costTypes);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single cost type by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const costType: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ cost_type: costType });
  } catch (err) {
   next(err);
  }
 }

 // Create a new cost type
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const costType: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ cost_type: costType, message: req.i18n.t('cost_type:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing cost type
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const costType: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ cost_type: costType, message: req.i18n.t('cost_type:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more cost types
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
