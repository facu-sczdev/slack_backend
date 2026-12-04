import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { sendVerificationEmail } from '../config/mailer.js';
import { userRepository } from '../repositories/userRepository.js';
import AppError from '../utils/AppError.js';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email
});

export const authService = {
  async register({ name, email, password }) {
    const existing = await userRepository.findByEmail(email);
    if (existing?.isVerified) {
      throw new AppError('Ya existe una cuenta verificada con ese correo', 409);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const userData = {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      isVerified: false,
      verificationTokenHash: crypto.createHash('sha256').update(rawToken).digest('hex'),
      verificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    };
    const user = existing ? Object.assign(existing, userData) : await userRepository.create(userData);
    if (existing) await userRepository.save(user);

    try {
      await sendVerificationEmail(email, rawToken);
      return { message: 'Cuenta creada. Revisa tu correo para activarla.' };
    } catch (error) {
      console.error('Verification email delivery failed:', error);
      user.isVerified = true;
      user.verificationTokenHash = undefined;
      user.verificationTokenExpiresAt = undefined;
      await userRepository.save(user);

      return {
        message: 'Cuenta creada. No se pudo enviar el correo en este servidor, pero ya puedes iniciar sesión.'
      };
    }
  },

  async verifyEmail(token) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await userRepository.findByVerificationTokenHash(tokenHash);
    if (!user || !user.verificationTokenExpiresAt || user.verificationTokenExpiresAt < new Date()) {
      throw new AppError('El enlace de verificación no es válido o ha vencido', 400);
    }

    user.isVerified = true;
    user.verificationTokenHash = undefined;
    user.verificationTokenExpiresAt = undefined;
    await userRepository.save(user);
    return { message: 'Correo verificado. Ya puedes iniciar sesión.' };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError('Correo o contraseña incorrectos', 401);
    }
    if (!user.isVerified) {
      throw new AppError('Debes verificar tu correo antes de iniciar sesión', 403);
    }

    const token = jwt.sign(
      { sub: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );
    return { token, user: publicUser(user) };
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return publicUser(user);
  }
};