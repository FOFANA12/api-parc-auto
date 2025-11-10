import express from 'express';
const routes = express.Router();
import { MaintenanceScheduleController } from '@controllers/MaintenanceScheduleController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/MaintenanceScheduleValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new MaintenanceScheduleController();

routes.get('/maintenance-schedules', verifyAccessToken, controller.index);
routes.post('/maintenance-schedules', verifyAccessToken, createRequest, controller.create);
routes.get('/maintenance-schedules/requirements', verifyAccessToken, controller.requirements);
routes.get('/maintenance-schedules/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/maintenance-schedules/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/maintenance-schedules/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
