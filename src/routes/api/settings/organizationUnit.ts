import express from 'express';
const routes = express.Router();
import { OrganizationUnitController } from '@controllers/settings/OrganizationUnitController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/settings/OrganizationUnitValidators';

const controller = new OrganizationUnitController();

routes.get('/organization-units', controller.index);
routes.get('/organization-units/requirements', controller.requirements);
routes.post('/organization-units', createRequest, controller.create);
routes.get('/organization-units/:id', validateParamId, controller.find);
routes.put('/organization-units/:id', updateRequest, controller.update);
routes.post('/organization-units/delete', validateDeleteIds, controller.delete);

export default routes;
