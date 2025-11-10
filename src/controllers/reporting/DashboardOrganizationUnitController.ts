import { Request, Response, NextFunction } from 'express';
import { DashboardOrganizationUnitRepository } from '@repositories/reporting/DashboardOrganizationUnitRepository';
import { StatusCodes } from 'http-status-codes';

const repository = new DashboardOrganizationUnitRepository();

export class DashboardOrganizationUnitController {

 async requirements(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const results = await repository.requirements();
   res.status(StatusCodes.OK).json(results);
  } catch (err) {
   next(err);
  }
 }

 async getOrganizationUnitDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const dashboardData = await repository.getOrganizationUnitDashboard(req);
   res.status(StatusCodes.OK).json(dashboardData);
  } catch (error) {}
 }
}
