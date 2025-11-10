import express from 'express';
const routes = express.Router();
import { MissionParticipantController } from '@controllers/MissionParticipantController';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';
import { validateParamId, createRequest, updateRequest, validateDeleteIds } from '@validators/MissionParticipantValidators';

const controller = new MissionParticipantController();

routes.get('/mission-participants', verifyAccessToken, controller.index);
routes.get('/mission-participants/requirements/:missionId', verifyAccessToken, controller.requirements);
routes.post('/mission-participants/:missionId/add', verifyAccessToken, createRequest, controller.create);
routes.get('/mission-participants/:id', verifyAccessToken, validateParamId, controller.find);
routes.put('/mission-participants/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/mission-participants/delete', verifyAccessToken, validateDeleteIds, controller.delete);

export default routes;
