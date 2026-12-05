// Builds the one-page report you receive when a client presses "Send".
// Used by api/submit.js (email + Telegram) and by customer.html on localhost (preview in a new tab).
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
    const notes = d.notes || {};
    const type = (GP.types.find((t) => t[0] === d.type) || [])[1] || d.type || '';
    const plan = by(GP.plans, d.plan);
    const services = (d.services || []).map((id) => ((GP.services.find((s) => s[0] === id) || [])[1] || id));
    const goals = (a.goals || []).map((id) => ((GP.goals.find((g) => g[0] === id) || [])[1] || id));
    const pal = by(GP.palettes, d.palette);
    const font = by(GP.fonts, d.font);
    const styles = loved('style').map((id) => by(GP.styles, id)).filter((x) => x.id);
    const sites = loved('site').map((id) => by(GP.sites, id)).filter((x) => x.id);
    const insta = loved('ig').map((id) => by(GP.insta, id)).filter((x) => x.id);
    const photos = loved('photo').map((id) => by(GP.photos, id)).filter((x) => x.id);
    const own = d.own || [];
    const reach = String(d.reach || '').trim();
    const reachLink = /@/.test(reach) ? 'mailto:' + reach : /^[+\d][\d\s/-]{5,}$/.test(reach) ? 'https://wa.me/' + reach.replace(/[^\d]/g, '') : '';

    // ---------- plain text (Telegram + email fallback) ----------
    const L = [];
    L.push(`🎉 ${d.name} sent their brief`);
    L.push(`${type}${d.contact ? ' · ' + d.contact : ''}${reach ? ' · ' + reach : ''}`);
    L.push('');
    L.push(`📦 Plan: ${plan.name || '—'}`);
    if (services.length) L.push(`🧩 Needs: ${services.join(', ')}${d.servicesOther ? ', ' + d.servicesOther : ''}`);
    if (d.planNote) L.push(`📝 ${d.planNote}`);
    L.push('');
    if (a.vibe && a.vibe.length) L.push(`✨ Vibe: ${a.vibe.join(', ')}`);
    if (styles.length) L.push(`❤ Looks: ${styles.map((s) => s.plain).join(', ')}`);
    if (sites.length) L.push(`❤ Sites: ${sites.map((s) => s.name).join(', ')}`);
    if (insta.length) L.push(`❤ Instagram: ${insta.map((s) => '@' + s.handle).join(', ')}`);
    if (photos.length) L.push(`❤ Photos: ${photos.map((p) => p.l).join(', ')}`);
    if (pal.name) L.push(`🎨 Palette: ${pal.name}`);
    if ((d.colors || []).length) L.push(`🎨 Brand colors: ${d.colors.join(' ')}`);
    if (font.name) L.push(`🔤 Font: ${font.name}`);
    if (own.length) L.push(`📌 Added ${own.length} own item(s) to the board`);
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
      <div style="font:15px Arial,sans-serif">${esc(d.contact || '')}${d.contact && reach ? ' · ' : ''}${reachLink ? `<a href="${esc(reachLink)}" style="color:${C.ink}">${esc(reach)}</a>` : esc(reach)}</div>
      ${d.logo ? `<img src="${esc(img(d.logo, 'logo'))}" alt="logo" style="max-height:70px;max-width:180px;margin-top:12px;background:#fff;border-radius:10px;padding:6px">` : ''}
    </div>`;

    const planBox = box('What they want', `${plan.name ? `<div style="font:800 22px Arial,sans-serif;color:${C.pine}">${esc(plan.name)} <span style="font:600 13px Arial,sans-serif;color:${C.mute}">${esc(plan.tag || '')}</span></div>` : ''}
      <div style="margin-top:8px">${services.map((s) => pill(s, '#e7efd9')).join('')}${d.servicesOther ? pill(d.servicesOther, '#e7efd9') : ''}</div>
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

    const board = [
      styles.length ? `<div style="font:700 14px Arial,sans-serif;margin:6px 0">Looks they love</div><div>${styles.map((s) => pill('❤ ' + s.plain, '#fde3d3')).join('')}</div>` : '',
      sites.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">Websites</div>${sites.map((s) => `<div style="font:14px Arial,sans-serif;margin:0 0 6px">❤ <a href="https://${esc(s.url)}" style="color:${C.pine}">${esc(s.name)}</a> <span style="color:${C.mute}">${esc(s.url)}</span>${note('site:' + s.id)}</div>`).join('')}` : '',
      insta.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">Instagram</div>${insta.map((s) => `<div style="font:14px Arial,sans-serif;margin:0 0 6px">❤ <a href="https://instagram.com/${esc(s.handle)}" style="color:${C.pine}">@${esc(s.handle)}</a>${note('ig:' + s.id)}</div>`).join('')}` : '',
      photos.length ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">Photos</div>${grid(photos.map((p) => tile(GP.photoUrl(p.u, 300), esc(p.l))))}` : '',
      pal.name ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">Palette · ${esc(pal.name)}</div><div>${pal.c.map(dot).join('')}</div>` : '',
      font.name ? `<div style="font:700 14px Arial,sans-serif;margin:12px 0 6px">Font · ${esc(font.name)} <span style="font-weight:400;color:${C.mute}">(${esc(font.feel)})</span></div>` : '',
    ].join('');

    const ownTiles = own.filter((o) => o.kind === 'photo' && o.img).map((o, i) => tile(img(o.img, 'photo-' + (i + 1)), esc(o.title || '')));
    const ownLinks = own.filter((o) => o.kind !== 'photo' && safeUrl(o.url)).map((o) => `<div style="font:14px Arial,sans-serif;margin:0 0 6px">${o.kind === 'video' ? '▶' : '🔗'} <a href="${esc(o.url)}" style="color:${C.pine};word-break:break-all">${esc(o.title || o.url)}</a></div>`).join('');
    const ownBox = box('Their own additions', ownLinks + grid(ownTiles) + (d.boardNote ? `<div style="font:14px Arial,sans-serif;margin-top:8px">💬 ${esc(d.boardNote)}</div>` : ''));

    const when = new Date(d.submittedAt || Date.now()).toLocaleString('en-GB', { timeZone: 'Europe/Berlin' });
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(d.name)} · brief</title></head>
<body style="margin:0;background:${C.paper};color:${C.ink}"><div style="max-width:640px;margin:0 auto;padding:20px 14px">
${head}${planBox}${box('Their moodboard', board)}${ownBox}${about}
<div style="font:12px Arial,sans-serif;color:${C.mute};text-align:center;padding:10px">Sent ${esc(when)} · Gubly client brief</div>
</div></body></html>`;

    return { subject: `New brief: ${d.name}${plan.name ? ' · ' + plan.name : ''}`, html, text };
  }

  const api = { build, esc };
  if (typeof module !== 'undefined') module.exports = api;
  else root.GublyReport = api;
})(typeof window !== 'undefined' ? window : globalThis);
