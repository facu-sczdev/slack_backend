import { Router } from 'express';
import { body, query } from 'express-validator';
import { login, profile, register, verifyEmail } from '../controllers/authController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/register',
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('El nombre debe tener entre 2 y 80 caracteres'),
  body('email').trim().isEmail().withMessage('El correo no es válido').normalizeEmail(),
  body('password').isLength({ min: 8, max: 128 }).withMessage('La contraseña debe tener entre 8 y 128 caracteres'),
  validate,
  register
);
router.get('/verify-email', query('token').isHexadecimal().isLength({ min: 64, max: 64 }), validate, verifyEmail);
router.post(
  '/login',
  body('email').trim().isEmail().normalizeEmail(),
  body('password').isString().notEmpty(),
  validate,
  login
);
router.get('/me', authenticate, profile);

export default router;
