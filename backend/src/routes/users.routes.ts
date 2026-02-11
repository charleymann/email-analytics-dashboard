import { Router } from 'express';
import usersController from '../controllers/users.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, requireAdmin, usersController.getUsers);
router.get('/:id', authenticate, requireAdmin, usersController.getUserById);
router.post('/', authenticate, requireAdmin, usersController.createUser);
router.put('/:id', authenticate, requireAdmin, usersController.updateUser);
router.delete('/:id', authenticate, requireAdmin, usersController.deleteUser);
router.post('/:id/deactivate', authenticate, requireAdmin, usersController.deactivateUser);
router.post('/:id/activate', authenticate, requireAdmin, usersController.activateUser);

export default router;
