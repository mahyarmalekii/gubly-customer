const { head } = require('@vercel/blob');
const GP = require('../portal-data.js');
const { build } = require('../report.js');

// Opens one brief as a page (the link in your email). /api/brief?k=<key>
module.exports = async (req, res) => {
  const k = String(new URL(req.url, 'http://x').searchParams.get('k') || '');
  if (!/^[a-f0-9]{32}$/.test(k)) return res.status(404).send('Not found');
  try {
    const meta = await head(`briefs/${k}.json`);
    const d = await (await fetch(meta.url, { cache: 'no-store' })).json();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Robots-Tag', 'noindex');
    res.status(200).send(build(d, GP).html);
  } catch (e) {
    res.status(404).send('Not found');
  }
};
