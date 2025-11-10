import express from 'express';
const routes = express.Router();
import { MissionFuelController } from '@controllers/MissionFuelController';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';
import { createRequest, validateParamId, updateRequest, validateDeleteIds } from '@validators/MissionFuelValidators';

const controller = new MissionFuelController();

routes.get('/mission-fuels', verifyAccessToken, controller.index);
routes.get('/mission-fuels/requirements', verifyAccessToken, controller.requirements);
routes.post('/mission-fuels/:missionId/add', verifyAccessToken, createRequest, controller.create);
routes.get('/mission-fuels/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/mission-fuels/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/mission-fuels/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
