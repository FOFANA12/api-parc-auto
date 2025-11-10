import express from 'express';
const routes = express.Router();
import { DashboardController } from '@controllers/DashboardController';
import { verifyAccessToken } from '@middlewares/AuthMiddleware';

const controller = new DashboardController();

routes.get('/dashboard', verifyAccessToken, controller.getDashboard);
  
export default routes;
