import { Router } from 'express';
import authRoutes from './auth.routes';
import campaignsRoutes from './campaigns.routes';
import usersRoutes from './users.routes';
import integrationsRoutes from './integrations.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/campaigns', campaignsRoutes);
router.use('/users', usersRoutes);
router.use('/integrations', integrationsRoutes);

export default router;
