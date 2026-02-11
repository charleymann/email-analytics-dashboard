import { Router } from 'express';
import integrationsController from '../controllers/integrations.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, requireAdmin, integrationsController.getIntegrations);
router.get('/:id', authenticate, requireAdmin, integrationsController.getIntegrationById);
router.post('/', authenticate, requireAdmin, integrationsController.createIntegration);
router.put('/:id', authenticate, requireAdmin, integrationsController.updateIntegration);
router.delete('/:id', authenticate, requireAdmin, integrationsController.deleteIntegration);
router.post('/:provider/test', authenticate, requireAdmin, integrationsController.testConnection);
router.post('/:provider/sync', authenticate, requireAdmin, integrationsController.syncIntegration);

export default router;
