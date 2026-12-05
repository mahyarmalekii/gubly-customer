const body = async (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch (e) { return {}; }
};
// "data:image/png;base64,AAAA" -> { type, b64 }
const parseDataUrl = (u) => {
  const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(String(u || ''));
  return m ? { type: m[1], b64: m[2] } : null;
};
module.exports = { body, parseDataUrl };
