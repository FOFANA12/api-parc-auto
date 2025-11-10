import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MissionRepository } from '@repositories/MissionRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MissionRepository();

export class MissionController {
 // List missions with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const missions: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(missions);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for mission creation or editing
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Find a specific mission by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const mission: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ mission });
  } catch (err) {
   next(err);
  }
 }

 // Update the status of a production item
 async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   await repository.updateStatus(id, req);
   res.status(StatusCodes.OK).json({
    message: req.i18n.t('mission:update_status_success'),
   });
  } catch (err) {
   console.log(err);
   next(err);
  }
 }

 // Create a new mission
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const mission = await repository.create(req);
   res.status(StatusCodes.CREATED).json({ mission, message: req.i18n.t('mission:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing mission
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mission: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ mission, message: req.i18n.t('mission:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more missions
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
