import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { OrganizationUnitRepository } from '@repositories/settings/OrganizationUnitRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new OrganizationUnitRepository();

export class OrganizationUnitController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const organizationUnits: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(organizationUnits);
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
   const organizationUnit: object = await repository.find(id, mode);
   res.status(StatusCodes.OK).json({ organization_unit: organizationUnit });
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const organizationUnit: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ organization_unit: organizationUnit, message: req.i18n.t('organization_unit:create_success') });
  } catch (err) {
   next(err);
  }
 }

 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const organizationUnit: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ organization_unit: organizationUnit, message: req.i18n.t('organization_unit:update_success') });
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
