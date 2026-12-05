// The moodboard: a real board. Items sit where the client drags them, can be resized,
// and sticky notes / links can be added. Positions are stored as % of the board WIDTH (x, y, w, h)
// so the layout looks the same on phone and desktop. snapshot() draws the board into a JPEG for your email.
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const NOTE = ['#FFE98A', '#FFC9DE', '#BDE3FF', '#D4EDB0'];
  const thumbBg = (thumb) => ((/background:\s*(#[0-9A-Fa-f]{3,6})/.exec(thumb) || [])[1]) || '#F2BE45';

  // Everything the client gave in steps 1–2 becomes a "source" that belongs on the board.
  function sources(S, GP) {
    const out = [];
    if (S.logo) out.push('logo');
    S.photos.forEach((p) => out.push('photo:' + p.id));
    S.sites.forEach((s) => out.push('site:' + s.id));
    S.igs.forEach((s) => out.push('ig:' + s.id));
    Object.keys(S.love).filter((k) => S.love[k] && k.startsWith('style:') && GP.byId(GP.styles, k.slice(6)).id).forEach((k) => out.push(k));
    if (S.colors.length) out.push('colors'); else if (S.palette) out.push('palette');
    if (S.font) out.push('font');
    return out;
  }
  const isOwn = (src) => /^(note|link):/.test(src); // created on the board itself

  function slot(i, mobile) {
    const cols = mobile ? 2 : 4, w = 100 / cols - 7;
    return { x: (i % cols) * (100 / cols) + 3.5 + rnd(-1.5, 1.5), y: Math.floor(i / cols) * (w * 1.22) + 4 + rnd(-1.5, 1.5), w, r: rnd(-4, 4) };
  }

  // keep board in step with what was added/removed in step 2
  function sync(S, GP, mobile) {
    const want = sources(S, GP);
    let b = S.board.filter((it) => isOwn(it.src) || want.includes(it.src));
    let z = b.reduce((m, it) => Math.max(m, it.z || 0), 0);
    want.filter((src) => !b.some((it) => it.src === src)).forEach((src) => b.push({ id: 'b' + Math.random().toString(36).slice(2, 8), src, ...slot(b.length, mobile), z: ++z }));
    return b;
  }
  function tidy(S, mobile) { return S.board.map((it, i) => ({ ...it, ...slot(i, mobile), z: i + 1 })); }

  function content(it, S, GP, lang) {
    const [kind, id] = it.src.split(':');
    const de = lang === 'de';
    const by = (list) => list.find((x) => x.id === id) || {};
    if (kind === 'logo') return `<img src="${S.logo}" alt="" style="background:#fff">`;
    if (kind === 'photo') { const p = by(S.photos); return p.img ? `<img src="${p.img}" alt="">` : ''; }
    if (kind === 'site') { const s = by(S.sites); return `<div class="shot"><span>${esc(host(s.url))}</span><img src="${GP.shotUrl(host(s.url))}" alt="" onerror="this.remove()"></div><div class="cap">🌐 ${esc(host(s.url))}</div>`; }
    if (kind === 'ig') { const s = by(S.igs); return `<div class="ig"><div><small>Instagram</small>@${esc(s.handle)}</div></div>`; }
    if (kind === 'style') { const s = GP.byId(GP.styles, id); return `<div class="mock" style="border:0;border-radius:3px">${s.thumb}</div><div class="cap">${esc(de ? s.plainDe : s.plain)}</div>`; }
    if (kind === 'palette' || kind === 'colors') { const c = kind === 'colors' ? S.colors : GP.byId(GP.palettes, S.palette).c || []; return `<div style="display:flex;aspect-ratio:2/1">${c.map((x) => `<i style="flex:1;background:${x}"></i>`).join('')}</div><div class="cap">${kind === 'colors' ? (de ? 'Unsere Farben' : 'Our colors') : esc(GP.byId(GP.palettes, S.palette).name)}</div>`; }
    if (kind === 'font') { const f = GP.byId(GP.fonts, S.font); return `<div class="spec" style="font-family:${f.css},sans-serif;padding:6px 4px;font-size:clamp(18px,3vw,34px)">${esc(S.name || 'Aa')}</div><div class="cap">${esc(f.name)}</div>`; }
    if (kind === 'note') return `<textarea rows="3" data-note-id="${it.id}" placeholder="${de ? 'Schreib etwas…' : 'Write something…'}">${esc(it.text || '')}</textarea>`;
    if (kind === 'link') return `<div class="lnk">🔗 <a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title || host(it.url))}</a><small>${esc(host(it.url))}</small></div>`;
    return '';
  }

  function render(el, S, GP, lang, onChange) {
    const items = S.board.slice().sort((a, b) => (a.z || 0) - (b.z || 0));
    el.innerHTML = items.map((it) => {
      const note = it.src.startsWith('note:');
      return `<div class="mi ${note ? 'note' : ''} ${it.src.startsWith('photo') || it.src === 'logo' ? 'tape' : ''}" data-id="${it.id}" style="left:${it.x}%;top:0;width:${it.w}%;--y:${it.y};transform:rotate(${it.r}deg);z-index:${it.z || 1};${note ? 'background:' + (it.color || NOTE[0]) : ''}">
        ${content(it, S, GP, lang)}<button class="mx" data-rm="${it.id}" aria-label="remove">✕</button><span class="rs" aria-hidden="true"></span></div>`;
    }).join('');
    const W = () => el.clientWidth;
    const place = () => {
      const w = W();
      el.querySelectorAll('.mi').forEach((n) => { n.style.top = (parseFloat(n.style.getPropertyValue('--y')) * w / 100) + 'px'; });
      let bottom = 0;
      el.querySelectorAll('.mi').forEach((n) => { bottom = Math.max(bottom, n.offsetTop + n.offsetHeight); const it = S.board.find((b) => b.id === n.dataset.id); if (it) it.h = n.offsetHeight / w * 100; });
      el.style.height = Math.max(w * (w < 640 ? 1.2 : 0.6), bottom + 60) + 'px';
    };
    place();
    el.querySelectorAll('img').forEach((i) => i.complete || i.addEventListener('load', place, { once: true }));
    el._place = place;

    el.querySelectorAll('.mi').forEach((n) => {
      const it = S.board.find((b) => b.id === n.dataset.id);
      n.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.mx') || e.button > 0) return;
        const resize = !!e.target.closest('.rs');
        const w = W(), r0 = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, x0 = it.x, y0 = it.y, w0 = it.w;
        let moving = resize;
        it.z = S.board.reduce((m, b) => Math.max(m, b.z || 0), 0) + 1; n.style.zIndex = it.z;
        if (resize) { n.setPointerCapture(e.pointerId); e.preventDefault(); }
        const move = (ev) => {
          const dx = (ev.clientX - sx) / w * 100, dy = (ev.clientY - sy) / w * 100;
          if (!moving) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return; moving = true; n.setPointerCapture(ev.pointerId); document.activeElement?.blur?.(); }
          ev.preventDefault();
          n.classList.add('drag');
          if (resize) { it.w = Math.max(12, Math.min(70, w0 + dx)); it.x = Math.min(it.x, 100 - it.w); n.style.width = it.w + '%'; }
          else {
            it.x = Math.max(-2, Math.min(100 - it.w + 2, x0 + dx));
            it.y = Math.max(0, y0 + dy);
            n.style.left = it.x + '%'; n.style.setProperty('--y', it.y); n.style.top = (it.y * w / 100) + 'px';
          }
        };
        const up = () => {
          n.removeEventListener('pointermove', move); n.removeEventListener('pointerup', up); n.removeEventListener('pointercancel', up);
          window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
          n.classList.remove('drag');
          if (moving) { place(); onChange(false); }
          else if (e.target.tagName === 'TEXTAREA') e.target.focus();
        };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
        void r0;
      });
    });
    const grow = (t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
    el.querySelectorAll('[data-note-id]').forEach(grow); place();
    el.querySelectorAll('[data-note-id]').forEach((t) => t.addEventListener('input', () => { grow(t); const it = S.board.find((b) => b.id === t.dataset.noteId); it.text = t.value; onChange(false); place(); }));
  }

  function addOwn(S, src, extra, mobile) {
    const z = S.board.reduce((m, b) => Math.max(m, b.z || 0), 0) + 1;
    const maxY = S.board.reduce((m, b) => Math.max(m, b.y + (b.h || b.w)), 0);
    const w = mobile ? 40 : 20;
    return S.board.concat({ id: 'b' + Math.random().toString(36).slice(2, 8), src, x: rnd(5, 100 - w - 5), y: maxY + 3, w, r: rnd(-4, 4), z, ...extra });
  }

  // ---------- picture of the board for your email ----------
  function wrap(ctx, text, x, y, maxW, lh, maxLines) {
    const words = String(text || '').split(/\s+/); let line = '', n = 0;
    for (const wd of words) {
      const test = line ? line + ' ' + wd : wd;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = wd; if (++n >= maxLines - 1) break; } else line = test;
    }
    if (line) ctx.fillText(line, x, y);
  }
  const load = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  function cover(ctx, img, x, y, w, h) {
    const k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  }
  async function snapshot(S, GP) {
    if (!S.board.length) return null;
    try { await document.fonts.ready; } catch (e) {}
    const W = 1200, px = (v) => v * W / 100;
    const H = Math.max(700, Math.max(...S.board.map((b) => px(b.y + (b.h || b.w)))) + 60);
    const c = document.createElement('canvas'); c.width = W; c.height = Math.min(H, 4000);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#E9DFC7'; ctx.fillRect(0, 0, W, c.height);
    ctx.fillStyle = 'rgba(36,31,21,.10)';
    for (let x = 12; x < W; x += 24) for (let y = 12; y < c.height; y += 24) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    const items = S.board.slice().sort((a, b) => (a.z || 0) - (b.z || 0));
    for (const it of items) {
      const [kind, id] = it.src.split(':');
      const w = px(it.w), h = px(it.h || it.w), pad = Math.max(6, w * 0.035);
      ctx.save(); ctx.translate(px(it.x) + w / 2, px(it.y) + h / 2); ctx.rotate((it.r || 0) * Math.PI / 180); ctx.translate(-w / 2, -h / 2);
      ctx.shadowColor = 'rgba(0,0,0,.22)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.fillStyle = kind === 'note' ? (it.color || NOTE[0]) : '#fff'; ctx.fillRect(0, 0, w, h);
      ctx.shadowColor = 'transparent';
      const iw = w - 2 * pad, cap = (t) => { ctx.fillStyle = '#241F15'; ctx.font = `600 ${Math.max(12, w * 0.06)}px Fredoka, sans-serif`; wrap(ctx, t, pad, h - pad - 2, iw, 16, 1); };
      const capH = Math.max(22, w * 0.11);
      const by = (list) => list.find((x) => x.id === id) || {};
      if (kind === 'photo' || kind === 'logo') { const img = await load(kind === 'logo' ? S.logo : by(S.photos).img); if (img) cover(ctx, img, pad, pad, iw, h - 2 * pad); }
      else if (kind === 'site') { const s = by(S.sites); ctx.fillStyle = '#F5F0E2'; ctx.fillRect(pad, pad, iw, h - 2 * pad - capH); ctx.fillStyle = 'rgba(36,31,21,.55)'; ctx.font = `600 ${w * 0.08}px Fredoka, sans-serif`; ctx.textAlign = 'center'; wrap(ctx, host(s.url), w / 2, h / 2 - capH / 2, iw - 10, w * 0.09, 2); ctx.textAlign = 'left'; cap('🌐 ' + host(s.url)); }
      else if (kind === 'ig') { const s = by(S.igs); const g = ctx.createLinearGradient(pad, pad, w, h); ['#FEDA75', '#FA7E1E', '#D62976', '#962FBF', '#4F5BD5'].forEach((col, i) => g.addColorStop(i / 4, col)); ctx.fillStyle = g; ctx.fillRect(pad, pad, iw, h - 2 * pad); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `600 ${w * 0.08}px Fredoka, sans-serif`; wrap(ctx, '@' + s.handle, w / 2, h / 2, iw - 10, w * 0.09, 2); ctx.textAlign = 'left'; }
      else if (kind === 'style') { const s = GP.byId(GP.styles, id); ctx.fillStyle = thumbBg(s.thumb); ctx.fillRect(pad, pad, iw, h - 2 * pad - capH); cap(s.plain); }
      else if (kind === 'palette' || kind === 'colors') { const cs = kind === 'colors' ? S.colors : GP.byId(GP.palettes, S.palette).c || []; cs.forEach((col, i) => { ctx.fillStyle = col; ctx.fillRect(pad + i * iw / cs.length, pad, iw / cs.length + 1, h - 2 * pad - capH); }); cap(kind === 'colors' ? 'Our colors' : GP.byId(GP.palettes, S.palette).name); }
      else if (kind === 'font') { const f = GP.byId(GP.fonts, S.font); ctx.fillStyle = '#241F15'; ctx.font = `${w * 0.13}px ${f.css}, sans-serif`; wrap(ctx, S.name || 'Aa', pad, pad + w * 0.14, iw, w * 0.15, 2); cap(f.name); }
      else if (kind === 'note') { ctx.fillStyle = '#241F15'; ctx.font = `600 ${Math.max(16, w * 0.075)}px Gluten, Fredoka, sans-serif`; wrap(ctx, it.text, pad * 1.6, pad * 1.6 + w * 0.07, iw - pad, w * 0.095, 12); }
      else if (kind === 'link') { ctx.fillStyle = '#2C5E3F'; ctx.font = `600 ${Math.max(14, w * 0.07)}px Fredoka, sans-serif`; wrap(ctx, '🔗 ' + (it.title || host(it.url)), pad, pad + w * 0.08, iw, w * 0.085, 3); }
      ctx.restore();
    }
    return c.toDataURL('image/jpeg', 0.82);
  }

  window.GublyBoard = { sync, tidy, render, addOwn, snapshot, host, NOTE };
})();
