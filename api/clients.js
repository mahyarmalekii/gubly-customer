// Client links you make in /admin → Clients. The studio at /c/<id> reads one.
import {ID, latest, readDoc, writeDoc, removeAll, body, send, str, arr, hex} from './_store.js';

const PK = ['website', 'social', 'brand', 'menu', 'google', 'order'];

export default async function handler(req, res){
  try{
    const id = String(req.query?.id || '');
    if (req.method === 'GET'){
      if (id){
        if (!ID.test(id)) return send(res, 400, {error:'bad id'});
        const d = await readDoc('clients', id);
        return d ? send(res, 200, {id, ...d}) : send(res, 404, {error:'not found'});
      }
      const by = await latest('clients');
      const docs = await Promise.all(Object.entries(by).map(async ([id, b]) => { const r = await fetch(b.url); return r.ok ? {id, ...(await r.json())} : null; }));
      return send(res, 200, {clients:docs.filter(Boolean).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))});
    }
    if (req.method === 'POST'){
      const b = await body(req), cid = String(b.id || '');
      if (!ID.test(cid)) return send(res, 400, {error:'bad id'});
      const old = await readDoc('clients', cid), now = Date.now(), d = b.data || {};
      const doc = {
        name:str(d.name, 120), contact:str(d.contact, 120), type:str(d.type, 30), lang:d.lang === 'de' ? 'de' : 'en', note:str(d.note, 600),
        duo:arr(d.duo, 2, hex), pk:arr(d.pk, 10, String).filter(p => PK.includes(p)),
        createdAt:old?.createdAt || now, updatedAt:now,
      };
      await writeDoc('clients', cid, doc);
      return send(res, 200, {id:cid, ...doc});
    }
    if (req.method === 'DELETE'){
      if (!ID.test(id)) return send(res, 400, {error:'bad id'});
      await removeAll('clients', id);
      return send(res, 200, {ok:true});
    }
    send(res, 405, {error:'method'});
  }catch(e){ console.error(e); send(res, 500, {error:String(e.message || e)}); }
}
