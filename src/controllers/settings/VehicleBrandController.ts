import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { VehicleBrandRepository } from '@repositories/settings/VehicleBrandRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new VehicleBrandRepository();

export class VehicleBrandController {
 // List all vehicle brands with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleBrands: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(vehicleBrands);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single vehicle brand by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleBrand: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ vehicle_brand: vehicleBrand });
  } catch (err) {
   next(err);
  }
 }

 // Create a new vehicle brand
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicleBrand: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ vehicle_brand: vehicleBrand, message: req.i18n.t('vehicle_brand:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing vehicle brand
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const vehicleBrand: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ vehicle_brand: vehicleBrand, message: req.i18n.t('vehicle_brand:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more vehicle brands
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
