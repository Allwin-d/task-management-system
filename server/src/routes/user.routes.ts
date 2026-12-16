import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createTeamMemberSchema } from '../validators/user.validator';

const router = Router();

router.get('/', authenticate, authorize('ADMIN'), userController.listUsers);
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validate(createTeamMemberSchema),
  userController.createUser
);

export default router;