import express, { Request, Response } from 'express';
const routes = express.Router();

import authRoutes from './auth';
import configRoutes from './settings';

import employeeRoutes from './employee';
import supplierRoutes from './supplier';
import vehicleRoutes from './vehicle';
import assignmentRequestRoutes from './assignmentRequest';
import documentRoutes from './document';
import maintenanceScheduleRoutes from './maintenanceSchedule';
import maintenanceInterventionRoutes from './maintenanceIntervention';
import missionRoutes from './mission';
import missionParticipantRoutes from './missionParticipant';
import missionVehicleRoutes from './missionVehicle';
import missionFuelRoutes from './missionFuel';
import dashboardRoutes from './dashboard';
import reportingRoutes from './reporting';


routes.get('/', (_req: Request, res: Response) => {
 res.send(`main api route!`);
});

routes.use(authRoutes);
routes.use('/settings', configRoutes);
routes.use(employeeRoutes);
routes.use(supplierRoutes);
routes.use(vehicleRoutes);
routes.use(assignmentRequestRoutes);
routes.use(documentRoutes);
routes.use(maintenanceScheduleRoutes);
routes.use(maintenanceInterventionRoutes);
routes.use(missionRoutes);
routes.use(missionParticipantRoutes);
routes.use(missionVehicleRoutes);
routes.use(missionFuelRoutes);
routes.use(dashboardRoutes);
routes.use('/reporting', reportingRoutes);

export default routes;
