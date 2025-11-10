import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { MaintenanceScheduleRepository } from '@repositories/MaintenanceScheduleRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MaintenanceScheduleRepository();

export class MaintenanceScheduleController {
 // List all maintenance schedules with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const schedules: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(schedules);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing a maintenance schedule
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single maintenance schedule by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const schedule: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ maintenance_schedule: schedule });
  } catch (err) {
   next(err);
  }
 }

 // Create a new maintenance schedule
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const schedule: object = await repository.create(req);
   res.status(StatusCodes.CREATED).json({
    maintenance_schedule: schedule,
    message: req.i18n.t('maintenance_schedule:create_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing maintenance schedule
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const schedule: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({
    maintenance_schedule: schedule,
    message: req.i18n.t('maintenance_schedule:update_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more maintenance schedules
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
