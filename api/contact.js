const nodemailer = require('nodemailer');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = async function handler(req, res) {
  const ORIGINS = [
    'https://unicapanamapty.com',
    'https://www.unicapanamapty.com',
    'http://localhost:5173'
  ];
  const origin = req.headers.origin || '';
  if (ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  try {
    // 解析 JSON 或 x-www-form-urlencoded
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch (_) { body = {}; }
    }
    const { name, email, phone, message, _honey } = body || {};
    if (_honey) return res.status(200).json({ ok: true }); // bot ignored
    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Faltan campos obligatorios.' });
    }

    // 优先使用 SendGrid（无需 Gmail 应用专用密码）
    let transporter;
    if (process.env.SENDGRID_API_KEY) {
      transporter = nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: { user: 'apikey', pass: process.env.SENDGRID_API_KEY }
      });
    } else {
      // 回退到 Gmail（需要 EMAIL_USER/EMAIL_PASS）
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
    }

    const html = `
      <h2>Nuevo mensaje desde el sitio</h2>
      <table border="1" cellpadding="6" cellspacing="0">
        <tr><td><b>Nombre</b></td><td>${escapeHtml(name)}</td></tr>
        <tr><td><b>Email</b></td><td>${escapeHtml(email)}</td></tr>
        <tr><td><b>Teléfono</b></td><td>${escapeHtml(phone || '')}</td></tr>
        <tr><td><b>Mensaje</b></td><td>${escapeHtml(message).replace(/\n/g, '<br>')}</td></tr>
      </table>
    `;

    const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER || 'no-reply@unicapanamapty.com';
    const toAddress = process.env.EMAIL_TO || process.env.EMAIL_USER || process.env.EMAIL_FROM;
    await transporter.sendMail({
      from: `"UNICA Website" <${fromAddress}>`,
      to: toAddress,
      subject: 'Nuevo contacto desde unicapanamapty.com',
      replyTo: email,
      html
    });

    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok: false, error: 'Error al enviar el correo.' });
  }
};


