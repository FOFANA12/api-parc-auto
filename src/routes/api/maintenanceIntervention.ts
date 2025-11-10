import express from 'express';
const routes = express.Router();
import { MaintenanceInterventionController } from '@controllers/MaintenanceInterventionController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/MaintenanceInterventionValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new MaintenanceInterventionController();

routes.get('/maintenance-interventions', verifyAccessToken, controller.index);
routes.post('/maintenance-interventions', verifyAccessToken, createRequest, controller.create);
routes.get('/maintenance-interventions/requirements', verifyAccessToken, controller.requirements);
routes.get('/maintenance-interventions/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/maintenance-interventions/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/maintenance-interventions/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
