import express from 'express';
const routes = express.Router();
import { DocumentTypeController } from '@controllers/settings/DocumentTypeController';
import { createRequest, updateRequest, validateDeleteIds, validateParamId } from '@validators/settings/DocumentTypeValidators';

const controller = new DocumentTypeController();

routes.get('/document-types', controller.index);
routes.post('/document-types', createRequest, controller.create);
routes.get('/document-types/:id', validateParamId, controller.find);
routes.put('/document-types/:id', updateRequest, controller.update);
routes.post('/document-types/delete', validateDeleteIds, controller.delete);

export default routes;
