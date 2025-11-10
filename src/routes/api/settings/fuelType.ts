import express from 'express';
const routes = express.Router();
import { FuelTypeController } from '@controllers/settings/FuelTypeController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/FuelTypeValidators';

const controller = new FuelTypeController();

routes.get('/fuel-types', controller.index);
routes.post('/fuel-types', createRequest, controller.create);
routes.get('/fuel-types/:id', validateParamId, controller.find);
routes.put('/fuel-types/:id', updateRequest, controller.update);
routes.post('/fuel-types/delete', validateDeleteIds, controller.delete);

export default routes;
