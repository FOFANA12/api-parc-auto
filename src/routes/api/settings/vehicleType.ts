import express from 'express';
const routes = express.Router();
import { VehicleTypeController } from '@controllers/settings/VehicleTypeController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/VehicleTypeValidators';

const controller = new VehicleTypeController();

routes.get('/vehicle-types', controller.index);
routes.post('/vehicle-types', createRequest, controller.create);
routes.get('/vehicle-types/:id', validateParamId, controller.find);
routes.put('/vehicle-types/:id', updateRequest, controller.update);
routes.post('/vehicle-types/delete', validateDeleteIds, controller.delete);

export default routes;
