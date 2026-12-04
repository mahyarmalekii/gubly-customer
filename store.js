// Storage adapter: Firestore when firebase-config.js is filled in, else localStorage (this browser only).
(function () {
  const cfg = window.GUBLY_FIREBASE;
  const LS = 'gubly_submissions';
  const lsAll = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  let db = null, auth = null, ready = Promise.resolve();
  if (cfg) {
    const load = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    const v = 'https://www.gstatic.com/firebasejs/10.12.2/';
    ready = load(v + 'firebase-app-compat.js').then(() => Promise.all([load(v + 'firebase-firestore-compat.js'), load(v + 'firebase-auth-compat.js')]))
      .then(() => { firebase.initializeApp(cfg); db = firebase.firestore(); auth = firebase.auth(); });
  }
  window.GublyStore = {
    mode: cfg ? 'firebase' : 'local',
    ready: () => ready,
    async save(id, data) {
      await ready;
      const doc = Object.assign({}, data, { id, updatedAt: Date.now() });
      if (db) { await db.collection('submissions').doc(id).set(doc, { merge: true }); }
      else { const all = lsAll(); all[id] = Object.assign(all[id] || {}, doc); localStorage.setItem(LS, JSON.stringify(all)); }
      return doc;
    },
    async list() {
      await ready;
      if (db) { const s = await db.collection('submissions').get(); return s.docs.map(d => d.data()); }
      return Object.values(lsAll());
    },
    async remove(id) {
      await ready;
      if (db) await db.collection('submissions').doc(id).delete();
      else { const all = lsAll(); delete all[id]; localStorage.setItem(LS, JSON.stringify(all)); }
    },
    async signIn() { await ready; if (!auth) return null; return (await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())).user; },
    async user() { await ready; if (!auth) return null; return new Promise(r => { const u = auth.onAuthStateChanged(x => { u(); r(x); }); }); },
  };
})();
