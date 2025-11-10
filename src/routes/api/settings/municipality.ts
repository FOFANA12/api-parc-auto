import express from 'express';
const routes = express.Router();
import { MunicipalityController } from '@controllers/settings/MunicipalityController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/settings/MunicipalityValidators';

const controller = new MunicipalityController();

routes.get('/municipalities', controller.index);
routes.get('/municipalities/requirements', controller.requirements);
routes.post('/municipalities', createRequest, controller.create);
routes.get('/municipalities/:id', validateParamId, controller.find);
routes.put('/municipalities/:id', updateRequest, controller.update);
routes.post('/municipalities/delete', validateDeleteIds, controller.delete);

export default routes;
