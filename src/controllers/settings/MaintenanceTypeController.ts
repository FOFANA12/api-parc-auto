import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { MaintenanceTypeRepository } from '@repositories/settings/MaintenanceTypeRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MaintenanceTypeRepository();

export class MaintenanceTypeController {
 // List all maintenance types with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const maintenanceTypes: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(maintenanceTypes);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single maintenance type by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const maintenanceType: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ maintenance_type: maintenanceType });
  } catch (err) {
   next(err);
  }
 }

 // Create a new maintenance type
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const maintenanceType: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ maintenance_type: maintenanceType, message: req.i18n.t('maintenance_type:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing maintenance type
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const maintenanceType: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ maintenance_type: maintenanceType, message: req.i18n.t('maintenance_type:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more maintenance types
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
