import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MissionVehicleRepository } from '@repositories/MissionVehicleRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MissionVehicleRepository();

export class MissionVehicleController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const vehicles: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(vehicles);
  } catch (err) {
   next(err);
  }
 }

 async requirements(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements(req);
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.create(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('mission_vehicle:create_success') });
  } catch (err) {
   next(err);
  }
 }

 async delete(req: Request, res: Response, _next: NextFunction): Promise<void> {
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
