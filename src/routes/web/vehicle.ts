import express from 'express';
const routes = express.Router();
import { VehicleController } from '@controllers/VehicleController';

const controller = new VehicleController();

routes.get('/vehicle-files/:id/download', controller.downloadFile);
routes.get('/vehicles/export-excel', controller.exportToExcel);

export default routes;
