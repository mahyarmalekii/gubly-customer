// Builds the one-page report you receive when a client presses "Send".
// Used by api/submit.js (email summary) and api/brief.js (the full brief page) and by customer.html on localhost (preview in a new tab).
(function (root) {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '');

  function build(d, GP, opts) {
    opts = opts || {};
    const img = opts.img || ((src) => src); // lets the server swap data: URLs for email attachments
    const by = (list, id) => (list || []).find((x) => x.id === id) || {};
    const a = d.answers || {};
    const love = d.love || {};
    const loved = (prefix) => Object.keys(love).filter((k) => love[k] && k.startsWith(prefix + ':')).map((k) => k.slice(prefix.length + 1));
    const type = (GP.types.find((t) => t[0] === d.type) || [])[1] || d.type || '';
    const plan = by(GP.plans, d.plan);
    const goals = (a.goals || []).map((id) => ((GP.goals.find((g) => g[0] === id) || [])[1] || id));
    const pal = by(GP.palettes, d.palette);
    const font = by(GP.fonts, d.font);
    const styles = loved('style').map((id) => by(GP.styles, id)).filter((x) => x.id);
    const sites = (d.sites || []).filter((s) => safeUrl(s.url));
    const insta = d.igs || [];
    const photos = (d.photos || []).filter((p) => p.img);
    const notes = d.notes || [];
    const links = (d.links || []).filter(safeUrl);
    const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
    const reach = String(d.reach || '').trim();
    const reachLink = /@/.test(reach) ? 'mailto:' + reach : /^[+\d][\d\s/-]{5,}$/.test(reach) ? 'https://wa.me/' + reach.replace(/[^\d]/g, '') : '';

    // ---------- plain text (email fallback) ----------
    const L = [];
    L.push(`🎉 ${d.name} sent their brief`);
    L.push(`${type}${d.contact ? ' · ' + d.contact : ''}${reach ? ' · ' + reach : ''}${d.phone ? ' · ' + d.phone : ''}`);
    L.push('');
    L.push(`📦 Plan: ${plan.name || '—'}`);
    if (d.planNote) L.push(`📝 ${d.planNote}`);
    L.push('');
    if (a.vibe && a.vibe.length) L.push(`✨ Vibe: ${a.vibe.join(', ')}`);
    if (styles.length) L.push(`❤ Looks: ${styles.map((s) => s.plain).join(', ')}`);
    if (sites.length) L.push(`🌐 Sites: ${sites.map((s) => host(s.url)).join(', ')}`);
    if (insta.length) L.push(`📸 Instagram: ${insta.map((s) => '@' + s.handle).join(', ')}`);
    if (photos.length) L.push(`🖼 ${photos.length} photo(s) attached`);
    if (pal.name) L.push(`🎨 Palette: ${pal.name}`);
    if ((d.colors || []).length) L.push(`🎨 Brand colors: ${d.colors.join(' ')}`);
    if (font.name) L.push(`🔤 Font: ${font.name}`);
    notes.forEach((n) => L.push(`📝 ${n}`));
    const text = L.join('\n');

    // ---------- HTML (email-safe: inline styles only) ----------
    const C = { ink: '#241F15', pine: '#2C5E3F', paper: '#F5F0E2', card: '#FFFDF4', butter: '#F2BE45', mute: '#6b6457' };
    const box = (title, inner) => inner ? `<div style="background:${C.card};border:1px solid #e4dccb;border-radius:18px;padding:18px 20px;margin:0 0 14px"><div style="font:700 11px Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:${C.mute};margin:0 0 10px">${title}</div>${inner}</div>` : '';
    const row = (k, v) => v ? `<tr><td style="padding:4px 12px 4px 0;color:${C.mute};vertical-align:top;white-space:nowrap">${k}</td><td style="padding:4px 0">${v}</td></tr>` : '';
    const table = (rows) => rows.join('') ? `<table style="border-collapse:collapse;font:14px/1.5 Arial,sans-serif;color:${C.ink}">${rows.join('')}</table>` : '';
    const pill = (s, bg) => `<span style="display:inline-block;background:${bg || C.paper};border-radius:99px;padding:4px 10px;margin:0 6px 6px 0;font:600 13px Arial,sans-serif">${esc(s)}</span>`;
    const dot = (c) => `<span style="display:inline-block;width:28px;height:28px;border-radius:50%;background:${esc(c)};border:1px solid #0002;margin-right:6px;vertical-align:middle"></span>`;
    const tile = (src, cap, href) => `<td style="width:33%;padding:4px;vertical-align:top">${href ? `<a href="${esc(href)}" style="color:${C.ink};text-decoration:none">` : ''}<img src="${esc(src)}" alt="" style="width:100%;height:auto;border-radius:12px;display:block">${cap ? `<div style="font:12px Arial,sans-serif;color:${C.mute};padding:4px 2px">${cap}</div>` : ''}${href ? '</a>' : ''}</td>`;
    const grid = (tiles) => {
      if (!tiles.length) return '';
      let out = '<table style="width:100%;border-collapse:collapse">';
      for (let i = 0; i < tiles.length; i += 3) out += '<tr>' + tiles.slice(i, i + 3).join('') + '<td></td>'.repeat(Math.max(0, 3 - tiles.slice(i, i + 3).length)) + '</tr>';
      return out + '</table>';
    };
    const note = (k) => notes[k] ? `<div style="font-style:italic;color:${C.mute}">“${esc(notes[k])}”</div>` : '';

    const head = `<div style="background:${C.butter};border-radius:22px;padding:22px 24px;margin:0 0 14px">
      <div style="font:700 12px Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase">New brief · ${esc(type)}</div>
      <div style="font:800 28px/1.15 Arial,sans-serif;margin:6px 0">${esc(d.name)}</div>
      <div style="font:15px Arial,sans-serif">${esc(d.contact || '')}${d.phone ? ' · ' + esc(d.phone) : ''}${(d.contact || d.phone) && reach ? ' · ' : ''}${reachLink ? `<a href="${esc(reachLink)}" style="color:${C.ink}">${esc(reach)}</a>` : esc(reach)}</div>
      ${d.logo ? `<img src="${esc(img(d.logo, 'logo'))}" alt="logo" style="max-height:70px;max-width:180px;margin-top:12px;background:#fff;border-radius:10px;padding:6px">` : ''}
    </div>`;

    const K = GP.package || { items: [] };
    const planBox = box('What they want', `${plan.name ? `<div style="font:800 22px Arial,sans-serif;color:${C.pine}">${esc(plan.name)}</div>` : ''}
      <div style="font:14px/1.5 Arial,sans-serif;margin-top:6px">${esc(K.title || '')} ${esc(K.plus || '')} · ${K.items.map((i) => esc(i[1])).join(' · ')}</div>
      ${d.planNote ? `<div style="font:14px Arial,sans-serif;margin-top:6px">📝 ${esc(d.planNote)}</div>` : ''}`);

    const about = box('About them', table([
      row('Offer', esc(a.what)), row('Guests', esc(a.who)),
      row('Vibe', (a.vibe || []).map((v) => pill(v)).join('')),
      row('Website should', goals.map((g) => pill(g)).join('')),
      row('Their site / IG', a.site ? esc(a.site) : ''),
      row('Brand colors', (d.colors || []).map(dot).join('') || (d.noColors ? 'none yet — wants help' : '')),
      row('Logo', d.logo ? 'attached ✓' : d.noLogo ? 'no logo yet' : ''),
      row('Language', d.lang === 'de' ? 'Deutsch' : 'English'),
      row('Also', esc(a.more)),
    ]));

    const boardImg = d.boardImg ? `<div style="margin:0 0 14px"><img src="${esc(img(d.boardImg, 'moodboard'))}" alt="moodboard" style="width:100%;border-radius:18px;display:block"></div>` : '';
    const theirs = [
      sites.length ? `<div style="font:700 14px Arial,sans-serif;margin:0 0 6px">🌐 Websites they like</div>${sites.map((s) => `<div style="font:14px Arial,sans-serif;margin:0 0 6px"><a href="${esc(s.url)}" style="color:${C.pine}">${esc(host(s.url))}</a>${s.note ? `<div style="font-style:italic;color:${C.mute}">“${esc(s.note)}”</div>` : ''}</div>`).join('')}` : '',
      insta.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">📸 Instagram they like</div>${insta.map((s) => `<div style="font:14px Arial,sans-serif;margin:0 0 6px"><a href="https://instagram.com/${esc(s.handle)}" style="color:${C.pine}">@${esc(s.handle)}</a>${s.note ? `<div style="font-style:italic;color:${C.mute}">“${esc(s.note)}”</div>` : ''}</div>`).join('')}` : '',
      photos.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">🖼 Their photos</div>${grid(photos.map((p, i) => tile(img(p.img, 'photo-' + (i + 1)), '')))}` : '',
      links.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">🔗 Links on their board</div>${links.map((u) => `<div style="font:14px Arial,sans-serif;margin:0 0 6px"><a href="${esc(u)}" style="color:${C.pine};word-break:break-all">${esc(u)}</a></div>`).join('')}` : '',
      notes.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">📝 Notes on their board</div>${notes.map((n) => `<div style="background:#FFE98A;border-radius:6px;padding:8px 10px;margin:0 0 6px;font:14px Arial,sans-serif">${esc(n)}</div>`).join('')}` : '',
    ].join('');
    const style = [
      styles.length ? `<div style="margin:0 0 6px">${styles.map((s) => pill('❤ ' + s.plain, '#fde3d3')).join('')}</div>` : '',
      pal.name ? `<div style="font:700 14px Arial,sans-serif;margin:10px 0 6px">Palette · ${esc(pal.name)}</div><div>${pal.c.map(dot).join('')}</div>` : '',
      font.name ? `<div style="font:700 14px Arial,sans-serif;margin:10px 0 0">Font · ${esc(font.name)} <span style="font-weight:400;color:${C.mute}">(${esc(font.feel)})</span></div>` : '',
    ].join('');

    const when = new Date(d.submittedAt || Date.now()).toLocaleString('en-GB', { timeZone: 'Europe/Berlin' });
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.name)} · brief</title></head>
<body style="margin:0;background:${C.paper};color:${C.ink}"><div style="max-width:640px;margin:0 auto;padding:20px 14px">
${head}${boardImg}${planBox}${box('What they sent', theirs)}${box('Style picks', style)}${about}
<div style="font:12px Arial,sans-serif;color:${C.mute};text-align:center;padding:10px">Sent ${esc(when)} · Gubly client brief</div>
</div></body></html>`;

    return { subject: `New brief: ${d.name}${plan.name ? ' · ' + plan.name : ''}`, html, text };
  }

  const api = { build, esc };
  if (typeof module !== 'undefined') module.exports = api;
  else root.GublyReport = api;
})(typeof window !== 'undefined' ? window : globalThis);
