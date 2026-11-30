import User from '../models/User.js';

export const userRepository = {
  findByEmail: (email) => User.findOne({ email }).select('+passwordHash +verificationTokenHash +verificationTokenExpiresAt'),
  findById: (id) => User.findById(id),
  create: (data) => User.create(data),
  save: (user) => user.save(),
  findByVerificationTokenHash: (tokenHash) =>
    User.findOne({ verificationTokenHash: tokenHash }).select(
      '+verificationTokenHash +verificationTokenExpiresAt'
    )
};
