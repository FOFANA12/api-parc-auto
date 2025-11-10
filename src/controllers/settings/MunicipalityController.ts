import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { MunicipalityRepository } from '@repositories/settings/MunicipalityRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MunicipalityRepository();

export class MunicipalityController {
 // List all municipalities with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const municipalities: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(municipalities);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing a municipality
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single municipality by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const municipality: object = await repository.find(id, mode);
   res.status(StatusCodes.OK).json({ municipality });
  } catch (err) {
   next(err);
  }
 }

 // Create a new municipality
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const municipality: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ municipality, message: req.i18n.t('municipality:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing municipality
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const municipality: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ municipality, message: req.i18n.t('municipality:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more municipalities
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
