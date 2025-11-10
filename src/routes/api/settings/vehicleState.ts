import express from 'express';
const routes = express.Router();
import { VehicleStateController } from '@controllers/settings/VehicleStateController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/settings/VehicleStateValidators';

const controller = new VehicleStateController();

routes.get('/vehicle-states', controller.index);
routes.post('/vehicle-states', createRequest, controller.create);
routes.get('/vehicle-states/:id', validateParamId, controller.find);
routes.put('/vehicle-states/:id', updateRequest, controller.update);
routes.post('/vehicle-states/delete', validateDeleteIds, controller.delete);

export default routes;
