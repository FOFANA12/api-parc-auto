import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { FuelTypeRepository } from '@repositories/settings/FuelTypeRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new FuelTypeRepository();

export class FuelTypeController {
 // List all fuel types with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const fuelTypes: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(fuelTypes);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single fuel type by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const fuelType: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ fuel_type: fuelType });
  } catch (err) {
   next(err);
  }
 }

 // Create a new fuel type
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const fuelType: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ fuel_type: fuelType, message: req.i18n.t('fuel_type:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing fuel type
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const fuelType: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ fuel_type: fuelType, message: req.i18n.t('fuel_type:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more fuel types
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
