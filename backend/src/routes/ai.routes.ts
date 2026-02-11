import { Router } from 'express';
import aiController from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

// All AI routes require authentication
router.post('/generate-ideas', authenticate, aiController.generateIdeas);
router.post('/generate-subject-lines', authenticate, aiController.generateSubjectLines);
router.post('/generate-content', authenticate, aiController.generateContent);
router.post('/improve-campaign/:campaignId', authenticate, aiController.improveCampaign);
router.post('/generate-from-patterns', authenticate, aiController.generateFromPatterns);

export default router;
