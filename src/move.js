// The game moved from thivaavipul.github.io/raceboard to raceboard.web.app. A browser keeps progress per address, so the
// old address sends it along in the part of the link that never leaves the device. No page code.
export const NEW = 'https://raceboard.web.app/', OLD = 'https://thivaavipul.github.io';
const KEY = 'raceboard.v1', BEFORE = 'raceboard.before', MARK = '#moved=';

export const pack = text => { let s = ''; for (const b of new TextEncoder().encode(text)) s += String.fromCharCode(b); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); };
export const unpack = code => new TextDecoder().decode(Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0)));

// kept: what the old address remembers, or null. hash: what stood behind it, a friend's room for example
export const moveTo = (kept, hash = '') => NEW + (kept ? `${MARK}${pack(kept)}&to=${encodeURIComponent(hash)}` : hash);

const read = text => { try { const v = JSON.parse(text); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; } };
const played = v => Number(v?.races) || 0;

// Runs once at the new address, before the game reads its memory. Gives back what the link was really for, and whether
// progress came along. An empty memory takes what comes; one with progress only gives way to the old address itself, once,
// and only if more was played there. What was here before is put aside, not thrown away.
export function arriveFrom(hash, from, store) {
  if (!hash.startsWith(MARK)) return null;
  const [code, to = ''] = hash.slice(MARK.length).split('&to='); let came = false, back = '';
  try { back = decodeURIComponent(to); } catch { /* a cut link */ }
  try {
    const text = unpack(code), theirs = read(text), here = store.getItem(KEY), mine = read(here);
    if (theirs && !mine?.moved && (!played(mine) || from.startsWith(OLD) && played(theirs) > played(mine))) {
      if (here) store.setItem(BEFORE, here);
      store.setItem(KEY, JSON.stringify({ ...theirs, moved: true, installed: false })); came = true;
    }
  } catch { /* a cut link or a private window */ }
  return { hash: back.startsWith('#') && !back.startsWith(MARK) ? back : '', came };
}
