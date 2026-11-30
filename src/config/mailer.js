import nodemailer from 'nodemailer';

export async function sendVerificationEmail(email, token) {
  const { GMAIL_USER, GMAIL_PASSWORD, URL_FRONTEND } = process.env;

  if (!GMAIL_USER || !GMAIL_PASSWORD || !URL_FRONTEND) {
    throw new Error('GMAIL_USER, GMAIL_PASSWORD, and URL_FRONTEND are required to send verification emails');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_PASSWORD }
  });
  const frontendUrl = URL_FRONTEND.split(',')[0].trim().replace(/\/$/, '');
  const verificationUrl = `${frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: GMAIL_USER,
    to: email,
    subject: 'Verifica tu correo - Slack',
    text: `Verifica tu cuenta visitando este enlace: ${verificationUrl}`,
    html: `<p>Verifica tu cuenta de Slack:</p><p><a href="${verificationUrl}">Activar mi cuenta</a></p><p>El enlace vence en 24 horas.</p>`
  });
}
