import express from 'express';
const routes = express.Router();
import { DepartmentController } from '@controllers/settings/DepartmentController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/settings/DepartmentValidators';

const controller = new DepartmentController();

routes.get('/departments', controller.index);
routes.get('/departments/requirements', controller.requirements);
routes.post('/departments', createRequest, controller.create);
routes.get('/departments/:id', validateParamId, controller.find);
routes.put('/departments/:id', updateRequest, controller.update);
routes.post('/departments/delete', validateDeleteIds, controller.delete);

export default routes;
