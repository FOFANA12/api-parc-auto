import express from 'express';
const routes = express.Router();
import { MissionController } from '@controllers/MissionController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/MissionValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new MissionController();

routes.get('/missions', verifyAccessToken, controller.index);
routes.post('/missions', verifyAccessToken, createRequest, controller.create);
routes.get('/missions/requirements', verifyAccessToken, controller.requirements);
routes.get('/missions/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/missions/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/missions/:id/status', verifyAccessToken, validateParamId, controller.updateStatus);
routes.post('/missions/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
