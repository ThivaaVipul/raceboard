// Talks to Firebase. Loaded only when somebody opens a room, so solo races never contact a server.
import { config, LOCAL } from './config.js';

let app, auth, D, db, offset = 0;
async function open() {
  if (db) return D.goOnline(db);
  const [A, U, d] = await Promise.all([import('../vendor/firebase-app.js'), import('../vendor/firebase-auth.js'), import('../vendor/firebase-database.js')]);
  app ||= A.initializeApp(config);
  if (!auth) { // a sign-in with no name or email, forgotten when the tab closes
    auth = U.initializeAuth(app, { persistence: U.browserSessionPersistence });
    if (LOCAL) U.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  }
  await auth.authStateReady();
  if (!auth.currentUser) await U.signInAnonymously(auth);
  D = d; const base = D.getDatabase(app);
  if (LOCAL) D.connectDatabaseEmulator(base, '127.0.0.1', 9000);
  D.onValue(D.ref(base, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
  db = base;
}
export const now = () => Date.now() + offset;

// Joins a room and returns ways to act in it. `me` stays the caller's own object: change it, then push().
export async function join(code, me, max, onChange, onLink) {
  await open();
  const uid = auth.currentUser.uid, at = path => D.ref(db, `rooms/${code}/${path}`), mine = at('players/' + uid);
  const there = Object.keys((await D.get(at('players'))).val() || {}).filter(u => u !== uid);
  if (there.length >= max) { D.goOffline(db); throw new Error('full'); }
  me.joined = Math.floor(now());
  const push = () => D.set(mine, me).catch(e => console.warn('Raceboard: not saved', e.code || e));
  // A phone that goes to WhatsApp to share the link drops the connection, so every return signs in again.
  const offs = [
    D.onValue(D.ref(db, '.info/connected'), s => { if (s.val()) { D.onDisconnect(mine).remove(); push(); } onLink(!!s.val()); }),
    D.onValue(D.ref(db, 'rooms/' + code), s => onChange(s.val() || {}), () => onLink(false)),
  ];
  return {
    uid, push,
    settings: v => D.set(at('set'), v).catch(() => {}),
    // Two people may press start at once: only the first one counts, and nobody sees the other.
    start: race => D.runTransaction(at('race'), old => (old?.n || 0) === race.n - 1 ? race : undefined, { applyLocally: false }),
    leave: async () => { offs.forEach(f => f()); try { await Promise.race([D.remove(mine), new Promise(r => setTimeout(r, 1500))]); } catch { /* gone anyway */ } D.goOffline(db); },
  };
}
