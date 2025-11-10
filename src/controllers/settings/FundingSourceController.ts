import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { FundingSourceRepository } from '@repositories/settings/FundingSourceRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new FundingSourceRepository();

export class FundingSourceController {
 // List all funding sources with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const fundingSources: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(fundingSources);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single funding source by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const fundingSource: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ funding_source: fundingSource });
  } catch (err) {
   next(err);
  }
 }

 // Create a new funding source
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const fundingSource: object = await repository.create(req);
   res
    .status(StatusCodes.OK)
    .json({ funding_source: fundingSource, message: req.i18n.t('funding_source:create_success') });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing funding source
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const fundingSource: object = await repository.update(id, req);
   res
    .status(StatusCodes.OK)
    .json({ funding_source: fundingSource, message: req.i18n.t('funding_source:update_success') });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more funding sources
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
