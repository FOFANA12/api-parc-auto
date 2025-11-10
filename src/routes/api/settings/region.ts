import express from 'express';
const routes = express.Router();
import { RegionController } from '@controllers/settings/RegionController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/RegionValidators';

const controller = new RegionController();

routes.get('/regions', controller.index);
routes.post('/regions', createRequest, controller.create);
routes.get('/regions/:id', validateParamId, controller.find);
routes.put('/regions/:id', updateRequest, controller.update);
routes.post('/regions/delete', validateDeleteIds, controller.delete);

export default routes;
