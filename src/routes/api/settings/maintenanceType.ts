import express from 'express';
const routes = express.Router();
import { MaintenanceTypeController } from '@controllers/settings/MaintenanceTypeController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/MaintenanceTypeValidators';

const controller = new MaintenanceTypeController();

routes.get('/maintenance-types', controller.index);
routes.post('/maintenance-types', createRequest, controller.create);
routes.get('/maintenance-types/:id', validateParamId, controller.find);
routes.put('/maintenance-types/:id', updateRequest, controller.update);
routes.post('/maintenance-types/delete', validateDeleteIds, controller.delete);

export default routes;
