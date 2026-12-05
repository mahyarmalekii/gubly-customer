const GP = require('../portal-data.js');
const { build } = require('../report.js');
const { body, parseDataUrl } = require('./_lib');

// The client presses "Send" -> you get the brief by email (Resend) and/or Telegram.
// No database, no panel. Set at least one channel in Vercel → Project → Settings → Environment Variables:
//   Email:    RESEND_API_KEY, REPORT_EMAIL (where you want it), optional REPORT_FROM
//   Telegram: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
const E = process.env;

async function sendEmail(d) {
  const attachments = [];
  const ext = (t) => (t.split('/')[1] || 'png').replace('svg+xml', 'svg').replace('jpeg', 'jpg');
  const r = build(d, GP, {
    img: (src, name) => {
      const p = parseDataUrl(src);
      if (!p) return src;
      const cid = name + '@gubly';
      attachments.push({ filename: `${name}.${ext(p.type)}`, content: p.b64, content_type: p.type, content_id: cid });
      return 'cid:' + cid;
    },
  });
  const reach = String(d.reach || '').trim();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${E.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: E.REPORT_FROM || 'Gubly <onboarding@resend.dev>',
      to: E.REPORT_EMAIL.split(',').map((s) => s.trim()),
      ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach) ? { reply_to: reach } : {}),
      subject: r.subject, html: r.html, text: r.text, attachments,
    }),
  });
  if (!res.ok) throw new Error('email ' + res.status + ' ' + (await res.text()).slice(0, 200));
}

async function sendTelegram(d) {
  const r = build(d, GP); // images stay inside the HTML file, so it opens fully on your phone
  const api = (m) => `https://api.telegram.org/bot${E.TELEGRAM_BOT_TOKEN}/${m}`;
  let res = await fetch(api('sendMessage'), {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: E.TELEGRAM_CHAT_ID, text: r.text, disable_web_page_preview: true }),
  });
  if (!res.ok) throw new Error('telegram ' + res.status);
  const fd = new FormData();
  fd.append('chat_id', E.TELEGRAM_CHAT_ID);
  fd.append('caption', 'Full brief — tap to open');
  fd.append('document', new Blob([r.html], { type: 'text/html' }), (d.name || 'brief').replace(/[^\w-]+/g, '-') + '.html');
  res = await fetch(api('sendDocument'), { method: 'POST', body: fd });
  if (!res.ok) throw new Error('telegram doc ' + res.status);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const d = await body(req);
  if (!d || typeof d.name !== 'string' || !d.name.trim()) return res.status(400).json({ error: 'bad request' });
  d.submittedAt = Date.now();

  const jobs = [];
  if (E.RESEND_API_KEY && E.REPORT_EMAIL) jobs.push(sendEmail(d));
  if (E.TELEGRAM_BOT_TOKEN && E.TELEGRAM_CHAT_ID) jobs.push(sendTelegram(d));
  if (!jobs.length) return res.status(500).json({ error: 'No report channel set (RESEND_API_KEY + REPORT_EMAIL or TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID)' });

  const out = await Promise.allSettled(jobs);
  out.filter((o) => o.status === 'rejected').forEach((o) => console.error(o.reason));
  if (out.some((o) => o.status === 'fulfilled')) return res.status(200).json({ ok: true });
  res.status(502).json({ error: 'could not deliver the brief' });
};
