import express from 'express';
const routes = express.Router();
import { CostTypeController } from '@controllers/settings/CostTypeController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/CostTypeValidators';

const controller = new CostTypeController();

routes.get('/cost-types', controller.index);
routes.post('/cost-types', createRequest, controller.create);
routes.get('/cost-types/:id', validateParamId, controller.find);
routes.put('/cost-types/:id', updateRequest, controller.update);
routes.post('/cost-types/delete', validateDeleteIds, controller.delete);

export default routes;
