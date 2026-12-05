const crypto = require('crypto');
const { put } = require('@vercel/blob');
const GP = require('../portal-data.js');
const { build } = require('../report.js');
const { body } = require('./_lib');

// The client presses "Send":
// 1. the full brief (answers, photos, picture of their moodboard) is saved privately-by-link in Vercel Blob
// 2. we return a link to it + your Web3Forms key, and the page emails you a short summary with that link.
// Needs in Vercel → Settings → Environment Variables: WEB3FORMS_KEY (free, from web3forms.com — no account).
// BLOB_READ_WRITE_TOKEN is already there (Vercel Blob store connected to this project).
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const d = await body(req);
  if (!d || typeof d.name !== 'string' || !d.name.trim()) return res.status(400).json({ error: 'bad request' });
  if (!process.env.WEB3FORMS_KEY) return res.status(500).json({ error: 'WEB3FORMS_KEY is not set' });
  d.submittedAt = Date.now();
  const key = crypto.randomBytes(16).toString('hex'); // unguessable — the link is the only way in
  try {
    await put(`briefs/${key}.json`, JSON.stringify(d), { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'storage error' });
  }
  const origin = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  const r = build(d, GP);
  res.status(200).json({ ok: true, link: `${origin}/api/brief?k=${key}`, subject: r.subject, text: r.text, accessKey: process.env.WEB3FORMS_KEY });
};
