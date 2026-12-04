import { Router } from 'express';
import { body } from 'express-validator';
import { createWorkspace, listWorkspaces } from '../controllers/workspaceController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);
router.get('/', listWorkspaces);
router.post(
  '/',
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('El nombre debe tener entre 2 y 80 caracteres'),
  validate,
  createWorkspace
);

export default router;
