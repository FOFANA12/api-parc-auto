import express from 'express';
const routes = express.Router();
import { VehicleModelController } from '@controllers/settings/VehicleModelController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/settings/VehicleModelValidators';

const controller = new VehicleModelController();

routes.get('/vehicle-models', controller.index);
routes.get('/vehicle-models/requirements', controller.requirements);
routes.post('/vehicle-models', createRequest, controller.create);
routes.get('/vehicle-models/:id', validateParamId, controller.find);
routes.put('/vehicle-models/:id', updateRequest, controller.update);
routes.post('/vehicle-models/delete', validateDeleteIds, controller.delete);

export default routes;
