import express from 'express';
const routes = express.Router();

import vehicleRoutes from './vehicle';
import documentRoutes from './document';

routes.use(vehicleRoutes);
routes.use(documentRoutes);

export default routes;
