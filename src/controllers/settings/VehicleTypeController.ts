import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { VehicleTypeRepository } from '@repositories/settings/VehicleTypeRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new VehicleTypeRepository();

export class VehicleTypeController {
 // List all vehicle types with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleTypes: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(vehicleTypes);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single vehicle type by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleType: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ vehicle_type: vehicleType });
  } catch (err) {
   next(err);
  }
 }

 // Create a new vehicle type
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleType: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ vehicle_type: vehicleType, message: req.i18n.t('vehicle_type:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing vehicle type
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleType: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ vehicle_type: vehicleType, message: req.i18n.t('vehicle_type:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more vehicle types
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
