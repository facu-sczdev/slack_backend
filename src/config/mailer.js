function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

export async function sendVerificationEmail(email, token) {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME, URL_FRONTEND } = process.env;

  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL || !URL_FRONTEND) {
    throw new Error('Faltan BREVO_API_KEY, BREVO_SENDER_EMAIL o URL_FRONTEND');
  }

  const frontendUrl = URL_FRONTEND.split(',')[0].trim().replace(/\/$/, '');
  const verificationUrl = `${frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const safeVerificationUrl = escapeHtml(verificationUrl);

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': BREVO_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      sender: {
        name: BREVO_SENDER_NAME || 'Slack Clone',
        email: BREVO_SENDER_EMAIL
      },
      to: [{ email }],
      subject: 'Confirma tu dirección de correo electrónico',
      textContent: `Confirma tu dirección de correo electrónico\n\nHaz clic en el enlace para activar tu cuenta:\n${verificationUrl}\n\nEl enlace vence en 24 horas.`,
      htmlContent: `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Confirma tu dirección de correo electrónico</title>
  </head>
  <body style="margin:0;padding:32px 12px;background-color:#f6f4f7;font-family:Arial,Helvetica,sans-serif;color:#1d1c1d;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #e8e4e9;border-radius:12px;overflow:hidden;">
      <tr>
        <td align="center" style="padding:25px 20px;background-color:#4a154b;color:#ffffff;">
          <span style="font-size:27px;font-weight:700;letter-spacing:-1px;"><span style="color:#36c5f0;">✣</span> slack</span>
        </td>
      </tr>
      <tr>
        <td style="padding:38px 36px 34px;">
          <h1 style="margin:0 0 16px;font-size:25px;line-height:1.3;color:#1d1c1d;">Confirma tu dirección de correo electrónico</h1>
          <p style="margin:0 0 25px;font-size:16px;line-height:1.6;color:#4b4650;">Haz clic en el botón para confirmar tu dirección y activar tu cuenta.</p>
          <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto 25px;">
            <tr>
              <td align="center" bgcolor="#611f69" style="border-radius:6px;">
                <a href="${safeVerificationUrl}" style="display:inline-block;padding:15px 25px;border:1px solid #611f69;border-radius:6px;color:#ffffff;background-color:#611f69;font-size:14px;font-weight:700;letter-spacing:.4px;text-decoration:none;">CONFIRMAR Y CONECTAR</a>
              </td>
            </tr>
          </table>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#77717b;">Este enlace vence en 24 horas. Si no solicitaste esta cuenta, puedes ignorar este mensaje.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`
    }),
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Brevo request failed (${response.status}): ${details}`);
  }
}