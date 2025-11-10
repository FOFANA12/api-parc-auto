import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { MissionParticipantRepository } from '@repositories/MissionParticipantRepository';
import { PaginationOptionIt } from '@interfaces/commonInterface';
import { extractSimpleMessage } from '@helpers/CommonHelper';

const repository = new MissionParticipantRepository();

export class MissionParticipantController {
 async index(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const participants: object[] | PaginationOptionIt = await repository.index(req);
   res.status(StatusCodes.OK).json(participants);
  } catch (err) {
   next(err);
  }
 }

 async requirements(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements(req);
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 async find(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   const missionParticipant: object = await repository.find(id);
   res.status(StatusCodes.OK).json({ participant: missionParticipant });
  } catch (err) {
   next(err);
  }
 }

 async create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   await repository.create(req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('mission_participant:create_success') });
  } catch (err) {
   next(err);
  }
 }

 async update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const id: number = Number(req.params.id);
   await repository.update(id, req);
   res.status(StatusCodes.OK).json({ message: req.i18n.t('mission_participant:update_success') });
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
