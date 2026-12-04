// Tiny document store on Vercel Blob (the store's key is in the project's BLOB_READ_WRITE_TOKEN).
// Every save writes a new file under <kind>/<id>/ and removes the older ones, so a file's URL never
// changes content and nothing is ever served stale from the CDN.
import {put, list, del} from '@vercel/blob';

export const ID = /^[A-Za-z0-9_-]{1,64}$/;

export async function listAll(prefix){
  const out = [];
  let cursor;
  do{
    const r = await list({prefix, cursor, limit:1000});
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  }while(cursor);
  return out;
}

// Newest file per id under a kind: {id: blob}
export async function latest(kind){
  const by = {};
  for (const b of await listAll(kind + '/')){
    const id = b.pathname.split('/')[1];
    if (!by[id] || new Date(b.uploadedAt) > new Date(by[id].uploadedAt)) by[id] = b;
  }
  return by;
}

async function newestFor(kind, id){
  const files = await listAll(`${kind}/${id}/`);
  return files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0] || null;
}

export async function readDoc(kind, id){
  const b = await newestFor(kind, id);
  if (!b) return null;
  const r = await fetch(b.url);
  return r.ok ? r.json() : null;
}

async function prune(kind, id, keepUrl){
  const files = await listAll(`${kind}/${id}/`);
  const mine = files.find(f => f.url === keepUrl);
  const old = files.filter(f => f.url !== keepUrl && (!mine || new Date(f.uploadedAt) <= new Date(mine.uploadedAt)));
  if (old.length) await del(old.map(f => f.url));
}

export async function writeDoc(kind, id, doc){
  const b = await put(`${kind}/${id}/v.json`, JSON.stringify(doc), {access:'public', addRandomSuffix:true, contentType:'application/json', cacheControlMaxAge:31536000});
  await prune(kind, id, b.url);
  return b;
}

export async function writeImage(id, dataUrl){
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!m) return null;
  const b = await put(`images/${id}/full.${m[1] === 'jpeg' ? 'jpg' : m[1]}`, Buffer.from(m[2], 'base64'), {access:'public', addRandomSuffix:true, contentType:'image/' + m[1], cacheControlMaxAge:31536000});
  await prune('images', id, b.url);
  return b.url;
}

export async function removeAll(kind, id){
  const files = await listAll(`${kind}/${id}/`);
  if (files.length) await del(files.map(f => f.url));
}

export async function body(req){
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try{ return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }catch(e){ return {}; }
}

export function send(res, code, data){
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export const str = (v, max) => typeof v === 'string' ? v.slice(0, max) : '';
export const arr = (v, max, each) => Array.isArray(v) ? v.slice(0, max).map(each) : [];
export const hex = c => /^#[0-9A-Fa-f]{6}$/.test(c || '') ? c : '#cccccc';
