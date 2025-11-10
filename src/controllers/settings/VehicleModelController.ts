import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { VehicleModelRepository } from '@repositories/settings/VehicleModelRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new VehicleModelRepository();

export class VehicleModelController {
 // List all vehicle models with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleModels: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(vehicleModels);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing a vehicle model
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single vehicle model by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const vehicleModel: object = await repository.find(id, mode);
   res.status(StatusCodes.OK).json({ vehicle_model: vehicleModel });
  } catch (err) {
   next(err);
  }
 }

 // Create a new vehicle model
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleModel: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ vehicle_model: vehicleModel, message: req.i18n.t('vehicle_model:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing vehicle model
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleModel: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ vehicle_model: vehicleModel, message: req.i18n.t('vehicle_model:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more vehicle models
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
