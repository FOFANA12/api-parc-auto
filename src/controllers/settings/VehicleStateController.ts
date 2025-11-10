import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { VehicleStateRepository } from '@repositories/settings/VehicleStateRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new VehicleStateRepository();

export class VehicleStateController {
 // List all vehicle states with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleStates: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(vehicleStates);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single vehicle state by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleState: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ vehicle_state: vehicleState });
  } catch (err) {
   next(err);
  }
 }

 // Create a new vehicle state
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleState: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ vehicle_state: vehicleState, message: req.i18n.t('vehicle_state:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing vehicle state
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleState: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ vehicle_state: vehicleState, message: req.i18n.t('vehicle_state:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more vehicle states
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
