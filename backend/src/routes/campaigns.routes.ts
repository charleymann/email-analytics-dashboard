import { Router } from 'express';
import campaignsController from '../controllers/campaigns.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, campaignsController.getCampaigns);
router.get('/stats', authenticate, campaignsController.getStats);
router.get('/analyze', authenticate, campaignsController.analyzeCampaigns);
router.get('/export', authenticate, campaignsController.exportCampaigns);
router.get('/:id', authenticate, campaignsController.getCampaignById);
router.post('/sync', authenticate, requireAdmin, campaignsController.syncCampaigns);
router.delete('/:id', authenticate, requireAdmin, campaignsController.deleteCampaign);

export default router;
