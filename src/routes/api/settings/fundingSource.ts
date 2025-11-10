import express from 'express';
const routes = express.Router();
import { FundingSourceController } from '@controllers/settings/FundingSourceController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/FundingSourceValidators';

const controller = new FundingSourceController();

routes.get('/funding-sources', controller.index);
routes.post('/funding-sources', createRequest, controller.create);
routes.get('/funding-sources/:id', validateParamId, controller.find);
routes.put('/funding-sources/:id', updateRequest, controller.update);
routes.post('/funding-sources/delete', validateDeleteIds, controller.delete);

export default routes;
