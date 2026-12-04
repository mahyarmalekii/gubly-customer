// Storage adapter: Vercel (api/submit + api/answers, backed by Vercel Blob) when deployed,
// localStorage on localhost so the page can be tried without a backend.
(function () {
  const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  const LS = 'gubly_submissions', KS = 'gubly_admin_key';
  const lsAll = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const adminKey = (ask) => {
    let k = sessionStorage.getItem(KS);
    if (!k || ask) { k = prompt('Admin key'); if (k) sessionStorage.setItem(KS, k); }
    return k || '';
  };
  window.GublyStore = {
    mode: local ? 'local' : 'vercel',
    async save(id, data) {
      if (local) { const all = lsAll(); all[id] = Object.assign(all[id] || {}, data, { id, updatedAt: Date.now() }); localStorage.setItem(LS, JSON.stringify(all)); return; }
      const r = await fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, data }) });
      if (!r.ok) throw new Error('save failed (' + r.status + ')');
    },
    async list() {
      if (local) return Object.values(lsAll());
      for (let tries = 0; tries < 3; tries++) {
        const r = await fetch('/api/answers', { headers: { 'x-admin-key': adminKey(tries > 0) }, cache: 'no-store' });
        if (r.status === 401) { sessionStorage.removeItem(KS); continue; }
        if (!r.ok) throw new Error('could not load (' + r.status + ')');
        return (await r.json()).items;
      }
      throw new Error('wrong admin key');
    },
    async remove(id) {
      if (local) { const all = lsAll(); delete all[id]; localStorage.setItem(LS, JSON.stringify(all)); return; }
      const r = await fetch('/api/answers?id=' + encodeURIComponent(id), { method: 'DELETE', headers: { 'x-admin-key': adminKey() } });
      if (!r.ok) throw new Error('delete failed');
    },
  };
})();
