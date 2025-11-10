import express from 'express';
const routes = express.Router();
import { EmployeeController } from '@controllers/EmployeeController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/EmployeeValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new EmployeeController();

routes.get('/employees', verifyAccessToken, controller.index);
routes.post('/employees', verifyAccessToken, createRequest, controller.create);
routes.get('/employees/requirements', verifyAccessToken, controller.requirements);
routes.get('/employees/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/employees/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/employees/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
