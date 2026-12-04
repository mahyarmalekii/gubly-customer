const { put, head } = require('@vercel/blob');
const { cleanId, pathFor, body, KEY } = require('./_lib');

// Clients (no login) save their answers here. They can write, never read.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!KEY()) return res.status(500).json({ error: 'ADMIN_KEY is not configured' });
  const { id: rawId, data } = await body(req);
  const id = cleanId(rawId);
  if (!id || !data || typeof data !== 'object' || typeof data.name !== 'string') return res.status(400).json({ error: 'bad request' });
  const json = JSON.stringify({ ...data, id, updatedAt: Date.now() });
  if (json.length > 3500000) return res.status(413).json({ error: 'too large' });
  try {
    await put(pathFor(id), json, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'storage error' });
  }
};
