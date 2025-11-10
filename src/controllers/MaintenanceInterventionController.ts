import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { MaintenanceInterventionRepository } from '@repositories/MaintenanceInterventionRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MaintenanceInterventionRepository();

export class MaintenanceInterventionController {
 // List all maintenance interventions with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const interventions: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(interventions);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing a maintenance intervention
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single maintenance intervention by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const intervention: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ intervention });
  } catch (err) {
   next(err);
  }
 }

 // Create a new maintenance intervention
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const intervention: object = await repository.create(req);
   res.status(StatusCodes.CREATED).json({
    intervention,
    message: req.i18n.t('maintenance_intervention:create_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing maintenance intervention
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const intervention: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({
    intervention,
    message: req.i18n.t('maintenance_intervention:update_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more maintenance interventions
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
