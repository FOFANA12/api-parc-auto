import express from 'express';
const routes = express.Router();
import { AssignmentRequestController } from '@controllers/AssignmentRequestController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/AssignmentRequestValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new AssignmentRequestController();

routes.get('/assignment-requests', verifyAccessToken, controller.index);
routes.post('/assignment-requests', verifyAccessToken, createRequest, controller.create);
routes.get('/assignment-requests/requirements', verifyAccessToken, controller.requirements);
routes.get('/assignment-requests/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/assignment-requests/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/assignment-requests/:id/status', verifyAccessToken, validateParamId, controller.updateStatus);
routes.post('/assignment-requests/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
