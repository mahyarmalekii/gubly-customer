// Mood boards. The studio saves drafts while the client works and sends the final board;
// /admin lists them and sets status / notes.
import {ID, latest, readDoc, writeDoc, writeImage, removeAll, body, send, str, arr, hex} from './_store.js';

const STATUS = ['draft', 'new', 'seen', 'contacted', 'offer', 'won', 'lost'];

function clean(d){
  const thumb = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d.thumb || '') && d.thumb.length <= 160000 ? d.thumb : '';
  return {
    slug:str(d.slug, 120), name:str(d.name, 120), contact:str(d.contact, 120), type:str(d.type, 30), lang:d.lang === 'de' ? 'de' : 'en',
    packages:arr(d.packages, 12, v => str(v, 60)), plan:['once', 'install', 'monthly'].includes(d.plan) ? d.plan : 'once',
    months:Number.isInteger(d.months) ? Math.max(0, Math.min(d.months, 60)) : 0,
    slogan:str(d.slogan, 120), sloganHelp:!!d.sloganHelp, tones:arr(d.tones, 3, v => str(v, 40)),
    address:['du', 'sie', 'mix'].includes(d.address) ? d.address : 'mix', message:str(d.message, 3000),
    picks:arr(d.picks, 12, v => str(v, 1500)), colors:arr(d.colors, 4, hex), palette:arr(d.palette, 8, hex), thumb,
  };
}

export default async function handler(req, res){
  try{
    const id = String(req.query?.id || '');
    if (req.method === 'GET'){
      // List: newest file URL per board; the browser fetches (and caches) each one.
      const by = await latest('boards');
      return send(res, 200, {boards:Object.entries(by).map(([id, b]) => ({id, url:b.url, at:new Date(b.uploadedAt).getTime()}))});
    }
    if (req.method === 'POST'){
      // From the studio: {id, board, send, img}
      const b = await body(req), bid = String(b.id || '');
      if (!/^[A-Za-z0-9]{20}$/.test(bid)) return send(res, 400, {error:'bad id'});
      const old = await readDoc('boards', bid), now = Date.now();
      const doc = {...clean(b.board || {}), status:old?.status || 'draft', notes:old?.notes || '', createdAt:old?.createdAt || now, updatedAt:now};
      if (old?.slug) doc.slug = old.slug;
      if (old?.sentAt) doc.sentAt = old.sentAt;
      if (old?.image) doc.image = old.image;
      if (b.send){
        if (doc.status === 'draft') doc.status = 'new';
        doc.sentAt = now;
        const url = await writeImage(bid, b.img);
        if (url) doc.image = url;
      }
      await writeDoc('boards', bid, doc);
      return send(res, 200, {ok:true, status:doc.status});
    }
    if (req.method === 'PATCH'){
      // From /admin: {id, status?, notes?}
      const b = await body(req), bid = String(b.id || '');
      if (!ID.test(bid)) return send(res, 400, {error:'bad id'});
      const old = await readDoc('boards', bid);
      if (!old) return send(res, 404, {error:'not found'});
      if (b.status !== undefined){ if (!STATUS.includes(b.status)) return send(res, 400, {error:'bad status'}); old.status = b.status; }
      if (b.notes !== undefined) old.notes = str(b.notes, 5000);
      await writeDoc('boards', bid, old);
      return send(res, 200, {ok:true});
    }
    if (req.method === 'DELETE'){
      if (!ID.test(id)) return send(res, 400, {error:'bad id'});
      await removeAll('boards', id); await removeAll('images', id);
      return send(res, 200, {ok:true});
    }
    send(res, 405, {error:'method'});
  }catch(e){ console.error(e); send(res, 500, {error:String(e.message || e)}); }
}
