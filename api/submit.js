const GP = require('../portal-data.js');
const { build } = require('../report.js');
const { body, parseDataUrl } = require('./_lib');

// The client presses "Send" -> you get the brief by email (via Resend), with a picture of their moodboard.
// No database, no panel. Set in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY, REPORT_EMAIL (where you want it), optional REPORT_FROM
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

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const d = await body(req);
  if (!d || typeof d.name !== 'string' || !d.name.trim()) return res.status(400).json({ error: 'bad request' });
  d.submittedAt = Date.now();

  if (!E.RESEND_API_KEY || !E.REPORT_EMAIL) return res.status(500).json({ error: 'Email not set up (RESEND_API_KEY + REPORT_EMAIL)' });
  try {
    await sendEmail(d);
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: 'could not deliver the brief' });
  }
};
