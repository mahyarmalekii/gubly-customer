const { list, del } = require('@vercel/blob');
const { cleanId, pathFor, isAdmin } = require('./_lib');

// Owner only (x-admin-key header). GET = all answers, DELETE ?id= = remove one.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isAdmin(req)) return res.status(401).json({ error: 'unauthorized' });
  try {
    if (req.method === 'DELETE') {
      const id = cleanId(new URL(req.url, 'http://x').searchParams.get('id'));
      if (!id) return res.status(400).json({ error: 'id required' });
      await del((await list({ prefix: pathFor(id) })).blobs.map((b) => b.url));
      return res.status(200).json({ ok: true });
    }
    if (req.method !== 'GET') return res.status(405).json({ error: 'GET or DELETE' });
    const { blobs } = await list({ prefix: 'answers/', limit: 200 });
    const items = await Promise.all(blobs.map(async (b) => {
      try { return await (await fetch(b.url + '?t=' + Date.now(), { cache: 'no-store' })).json(); } catch (e) { return null; }
    }));
    res.status(200).json({ items: items.filter(Boolean) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'storage error' });
  }
};
