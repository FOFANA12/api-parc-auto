import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { AssignmentRequestRepository } from '@repositories/AssignmentRequestRepository';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new AssignmentRequestRepository();

export class AssignmentRequestController {
 // List all vehicle assignment requests with optional pagination and search
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const assignmentRequests: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(assignmentRequests);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve requirements for creating or editing an vehicle assignment request
 async requirements(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const currentVehicleId: number = Number(req.query.currentVehicleId);
   const results = await repository.requirements(currentVehicleId);
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 // Retrieve a single vehicle assignment request by ID
 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const mode: string = req.query.mode as string;
   const assignmentRequest: object = await repository.find(id, mode, req);
   res.status(StatusCodes.OK).json({ assignment_request: assignmentRequest });
  } catch (err) {
   next(err);
  }
 }

 // Create a new vehicle assignment request
 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const assignmentRequest: object = await repository.create(req);
   res.status(StatusCodes.OK).json({
    assignment_request: assignmentRequest,
    message: req.i18n.t('assignment_request:create_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Update an existing vehicle assignment request
 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const assignmentRequest: object = await repository.update(id, req);
   res.status(StatusCodes.OK).json({
    assignment_request: assignmentRequest,
    message: req.i18n.t('assignment_request:update_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Change the status of an vehicle assignment request
 async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const assignmentRequest: object | null = await repository.updateStatus(id, req);
   res.status(StatusCodes.OK).json({
    assignment_request: assignmentRequest,
    message: req.i18n.t('assignment_request:update_status_success'),
   });
  } catch (err) {
   next(err);
  }
 }

 // Delete one or more vehicle assignment requests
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
