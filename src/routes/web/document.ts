import express from 'express';
const routes = express.Router();
import { DocumentController } from '@controllers/DocumentController';

const controller = new DocumentController();

routes.get('/documents/:id/download', controller.downloadFile);
  
export default routes;
