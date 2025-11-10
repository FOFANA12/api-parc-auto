import { Request, Response, NextFunction } from 'express';
import { DashboardRepository } from '@repositories/DashboardRepository';
import { StatusCodes } from 'http-status-codes';

const repository = new DashboardRepository();

export class DashboardController {
 /**
  * Get the dashboard data.
  * Fetches all necessary data for the dashboard and returns it in a single response.
  */
 async getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
   const dashboardData = await repository.getDashboardData(req);
   res.status(StatusCodes.OK).json({
    success: true,
    data: dashboardData,
   });
  } catch (error) {
   console.error('Error fetching dashboard data:', error);
  }
 }
}
