import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createMessage,
  deleteMessage,
  listMessages,
  updateMessage
} from '../controllers/messageController.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireWorkspace } from '../middleware/requireWorkspace.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(authenticate, requireWorkspace);
router.get(
  '/channels/:channelId/messages',
  param('channelId').isMongoId().withMessage('El identificador del canal no es válido'),
  validate,
  listMessages
);
router.post(
  '/channels/:channelId/messages',
  param('channelId').isMongoId().withMessage('El identificador del canal no es válido'),
  body('content').trim().isLength({ min: 1, max: 4000 }).withMessage('El mensaje debe tener entre 1 y 4000 caracteres'),
  validate,
  createMessage
);
router.put(
  '/messages/:id',
  param('id').isMongoId().withMessage('El identificador del mensaje no es válido'),
  body('content').trim().isLength({ min: 1, max: 4000 }).withMessage('El mensaje debe tener entre 1 y 4000 caracteres'),
  validate,
  updateMessage
);
router.delete('/messages/:id', param('id').isMongoId(), validate, deleteMessage);

export default router;
