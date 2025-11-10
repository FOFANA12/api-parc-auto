import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { RegionRepository } from '@repositories/settings/RegionRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new RegionRepository();

export class RegionController {
 // List all regions with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const regions: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(regions);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single region by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const region: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ region });
  } catch (err) {
   next(err);
  }
 }

 // Create a new region
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const region: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ region, message: req.i18n.t('region:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing region
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const region: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ region, message: req.i18n.t('region:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more regions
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
