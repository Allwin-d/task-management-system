import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createTaskSchema,
  taskListQuerySchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../validators/task.validator';

const router = Router();

router.use(authenticate);

router.get('/', validate(taskListQuerySchema, 'query'), taskController.listTasks);
router.get('/:id', taskController.getTask);
router.post('/', authorize('ADMIN'), validate(createTaskSchema), taskController.createTask);
router.put('/:id', authorize('ADMIN'), validate(updateTaskSchema), taskController.updateTask);
router.delete('/:id', authorize('ADMIN'), taskController.deleteTask);
router.patch(
  '/:id/status',
  validate(updateTaskStatusSchema),
  taskController.updateTaskStatus
);

export default router;