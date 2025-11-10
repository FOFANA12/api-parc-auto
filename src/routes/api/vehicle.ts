import express from 'express';
const routes = express.Router();
import { VehicleController } from '@controllers/VehicleController';
import { createRequest, updateRequest, uploadFileRequest, validateDeleteIds, validateParamId } from '@validators/VehicleValidators';
import { validateImportVehicleExcel } from '@validators/VehicleImportExcel';

import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new VehicleController();

routes.get('/vehicles', verifyAccessToken, controller.index);
routes.post('/vehicles', verifyAccessToken, createRequest, controller.create);
routes.get('/vehicles/requirements', verifyAccessToken, controller.requirements);
routes.get('/vehicles/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/vehicles/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/vehicles/delete', verifyAccessToken, validateDeleteIds, controller.delete);

routes.post('/vehicle-import-excel', verifyAccessToken, validateImportVehicleExcel, controller.bulkInsert);
routes.post('/vehicle-files/:vehicleId', verifyAccessToken, uploadFileRequest, controller.addFile);
routes.delete('/vehicle-files/:id', verifyAccessToken, controller.deleteFile);
export default routes;
