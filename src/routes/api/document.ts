import express from 'express';
const routes = express.Router();
import { DocumentController } from '@controllers/DocumentController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/DocumentValidators';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new DocumentController();

routes.get('/documents', verifyAccessToken, controller.index);
routes.post('/documents', verifyAccessToken, createRequest, controller.create);
routes.get('/documents/requirements', verifyAccessToken, controller.requirements);
routes.get('/documents/:id', verifyAccessToken, validateParamId, controller.find);
routes.get('/documents/:id/download', verifyAccessToken, validateParamId, controller.downloadFile);
routes.put('/documents/:id', verifyAccessToken, updateRequest, controller.update);
routes.post('/documents/delete', verifyAccessToken, validateDeleteIds, controller.delete);
  
export default routes;
