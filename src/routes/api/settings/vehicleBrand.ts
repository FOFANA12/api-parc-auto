import express from 'express';
const routes = express.Router();
import { VehicleBrandController } from '@controllers/settings/VehicleBrandController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/VehicleBrandValidators';

const controller = new VehicleBrandController();

routes.get('/vehicle-brands', controller.index);
routes.post('/vehicle-brands', createRequest, controller.create);
routes.get('/vehicle-brands/:id', validateParamId, controller.find);
routes.put('/vehicle-brands/:id', updateRequest, controller.update);
routes.post('/vehicle-brands/delete', validateDeleteIds, controller.delete);

export default routes;
