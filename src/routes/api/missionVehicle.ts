import express from 'express';
const routes = express.Router();
import { MissionVehicleController } from '@controllers/MissionVehicleController';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';
import { createRequest, validateDeleteIds } from '@validators/MissionVehicleValidators';

const controller = new MissionVehicleController();

routes.get('/mission-vehicles', verifyAccessToken, controller.index);
routes.get('/mission-vehicles/requirements/:missionId', verifyAccessToken, controller.requirements);
routes.post('/mission-vehicles/:missionId/add', verifyAccessToken, createRequest, controller.create);
routes.post('/mission-vehicles/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
