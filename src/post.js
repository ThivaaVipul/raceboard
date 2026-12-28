// Carries gifts between yards, with plain requests: one to sign in without a name, one to leave a gift or look into a mailbox.
// Only somebody who sends their yard, or leaves a gift in one, ever gets here.
import { config, LOCAL } from './config.js';

const wait = () => AbortSignal.timeout?.(12000), at = path => { const u = new URL(config.databaseURL); u.pathname = path + '.json'; return u; };
const json = async r => { if (!r.ok) throw new Error('post ' + r.status); return r.json(); };
let who = null; const KEEP = 'raceboard.post';
async function me() { // good for an hour, forgotten when the tab closes
  try { who ||= JSON.parse(sessionStorage.getItem(KEEP)); } catch { /* private window */ }
  if (who?.until > Date.now()) return who;
  const host = LOCAL ? 'http://127.0.0.1:9099/identitytoolkit.googleapis.com' : 'https://identitytoolkit.googleapis.com';
  const r = await json(await fetch(`${host}/v1/accounts:signUp?key=${config.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"returnSecureToken":true}', signal: wait() }));
  who = { id: r.localId, token: r.idToken, until: Date.now() + (r.expiresIn - 300) * 1000 }; try { sessionStorage.setItem(KEEP, JSON.stringify(who)); } catch { /* private window */ } return who;
}
const url = (path, token) => { const u = at(path); u.searchParams.set('auth', token); return u; };
export async function look(code) { const { token } = await me(); return json(await fetch(url(`rooms/${code}/players`, token), { signal: wait() })); }
export async function leave(code, gift) { // the server writes the time
  const { id, token } = await me(); await json(await fetch(url(`rooms/${code}/players/${id}`, token), { method: 'PUT', body: JSON.stringify({ ...gift, joined: { '.sv': 'timestamp' } }), signal: wait() }));
}
