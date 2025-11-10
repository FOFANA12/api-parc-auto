import express from 'express';
const routes = express.Router();
import { DashboardOrganizationUnitController } from '@controllers/reporting/DashboardOrganizationUnitController';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new DashboardOrganizationUnitController();

routes.get('/organization-units/active', verifyAccessToken, controller.requirements);
routes.get('/organization-units/:organizationUnitUuid/dashboard', verifyAccessToken, controller.getOrganizationUnitDashboard);

export default routes;
