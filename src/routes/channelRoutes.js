import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  createChannel,
  deleteChannel,
  getChannel,
  listChannels,
  updateChannel
} from '../controllers/channelController.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireWorkspace } from '../middleware/requireWorkspace.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const channelId = param('id').isMongoId().withMessage('El identificador del canal no es válido');
const channelFields = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('El nombre debe tener entre 2 y 60 caracteres'),
  body('description').optional().trim().isLength({ max: 280 }).withMessage('La descripción no puede superar 280 caracteres')
];

router.use(authenticate, requireWorkspace);
router.get('/', listChannels);
router.post('/', channelFields, validate, createChannel);
router.get('/:id', channelId, validate, getChannel);
router.put('/:id', channelId, channelFields, validate, updateChannel);
router.delete('/:id', channelId, validate, deleteChannel);

export default router;
