import express from 'express';
const routes = express.Router();
import { SupplierController } from '@controllers/SupplierController';
import {
 createRequest,
 updateRequest,
 validateDeleteIds,
 validateParamId,
} from '@validators/SupplierValidators';

const controller = new SupplierController();

routes.get('/suppliers', controller.index);
routes.post('/suppliers', createRequest, controller.create);
routes.get('/suppliers/:id', validateParamId, controller.find);
routes.put('/suppliers/:id', updateRequest, controller.update);
routes.post('/suppliers/delete', validateDeleteIds, controller.delete);

export default routes;
