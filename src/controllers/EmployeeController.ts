import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { EmployeeRepository } from '@repositories/EmployeeRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new EmployeeRepository();

export class EmployeeController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const employees: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(employees);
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
   const mode: string = req.query.mode as string;
   const employee: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ employee });
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const employee = await repository.create(req);
   res.status(StatusCodes.OK).json({ employee, message: req.i18n.t('employee:create_success') });
  } catch (err) {
   next(err);
  }
 }

 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const employee: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({ employee, message: req.i18n.t('employee:update_success') });
  } catch (err) {
   next(err);
  }
 }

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
