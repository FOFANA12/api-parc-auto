import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MissionFuelRepository } from '@repositories/MissionFuelRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MissionFuelRepository();

export class MissionFuelController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const fuels: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(fuels);
  } catch (err) {
   next(err);
  }
 }

 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const missionFuel: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ fuel: missionFuel });
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.create(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('mission_fuel:create_success') });
  } catch (err) {
   next(err);
  }
 }

 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   await repository.update(id, req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('mission_fuel:update_success') });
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
