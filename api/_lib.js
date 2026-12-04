const crypto = require('crypto');

const KEY = () => process.env.ADMIN_KEY || '';
const cleanId = (id) => String(id || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60);
// Blob store is public, so the file name carries a secret-derived suffix: URLs can't be guessed.
const pathFor = (id) => `answers/${id}-${crypto.createHmac('sha256', KEY()).update(id).digest('hex').slice(0, 20)}.json`;
const isAdmin = (req) => {
  const given = Buffer.from(String(req.headers['x-admin-key'] || ''));
  const want = Buffer.from(KEY());
  return want.length > 0 && given.length === want.length && crypto.timingSafeEqual(given, want);
};
const body = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch (e) { return {}; }
};
module.exports = { cleanId, pathFor, isAdmin, body, KEY };
