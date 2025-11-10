import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { DepartmentRepository } from '@repositories/settings/DepartmentRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new DepartmentRepository();

export class DepartmentController {
 // List all departments with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const departments: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(departments);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing a department
 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single department by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const department: object = await repository.find(id, mode);
   res.status(StatusCodes.OK).json({ department });
  } catch (err) {
   next(err);
  }
 }

 // Create a new department
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const department: object = await repository.create(req);
   res.status(StatusCodes.OK).json({ department, message: req.i18n.t('department:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing department
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const department: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ department, message: req.i18n.t('department:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more departments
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
