import express from 'express';
const routes = express.Router();

import documentType from './documentType';
import maintenanceType from './maintenanceType';
import organizationUnit from './organizationUnit';
import role from './role';
import user from './user';
import vehicleBrand from './vehicleBrand';
import vehicleModel from './vehicleModel';
import fuelType from './fuelType';
import vehicleState from './vehicleState';
import costType from './costType';
import region from './region';
import department from './department';
import municipality from './municipality';
import vehicleType from './vehicleType';
import fundingSource from './fundingSource';

routes.use(documentType);
routes.use(maintenanceType);
routes.use(organizationUnit);
routes.use(role);
routes.use(user);
routes.use(vehicleBrand);
routes.use(vehicleModel);
routes.use(fuelType);
routes.use(vehicleState);
routes.use(costType);
routes.use(region);
routes.use(department);
routes.use(municipality);
routes.use(vehicleType);
routes.use(fundingSource);

export default routes;
