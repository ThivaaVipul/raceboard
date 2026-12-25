// The friends' room: who is here, who is ready, and handing races over to the game in app.js.
import { PACKS } from './texts.js';
import { COLORS, HORN_PATH } from './scene.js';
import { placeOf } from './places.js';
import { pickText } from './model.js';
import { config } from './config.js';
import { lookOf } from './look.js';
import * as R from './rooms.js';
import * as T from './together.js';

const $ = id => document.getElementById(id);
const PALETTE = Object.keys(COLORS);
const HORN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HORN_PATH}"/></svg>`;
export const possible = !!config;

export function createFriends(game) {
  let room = null, me = null, busy = false, net = null;
  const rows = new Map();   // the list of people, one row each, kept so that only what changes moves

  // ---- getting in and out
  function ask(code) { // the name form, before a room is opened
    $('join-title').textContent = code ? 'Join the race' : 'Race your friends';
    $('join-go').textContent = code ? 'Join' : 'Make a room';
    $('name').value = game.saved.name || ''; $('join').dataset.code = code || '';
    game.show('join'); if (!game.touch) $('name').focus();
  }
  $('join').addEventListener('submit', e => {
    e.preventDefault(); const name = R.cleanName($('name').value);
    if (!name) { game.toast('Type your name first, so friends know who you are.'); return $('name').focus(); }
    game.saved.name = name; game.save(); enter($('join').dataset.code || R.makeCode(), !$('join').dataset.code);
  });
  $('join-back').onclick = () => { history.replaceState(null, '', location.pathname); game.home(); };

  async function enter(code, fresh) {
    if (!navigator.onLine) { if (game.view() !== 'join') ask(fresh ? null : code); return game.toast('You are offline. Racing friends needs the internet.', 4000); }
    if (busy) return; busy = true; $('join-go').disabled = true; $('join-go').textContent = 'Opening the room';
    try {
      net ||= await import('./net.js');
      me = { name: game.saved.name, color: game.saved.color, usual: game.usual(), ready: 0, race: 0, p: T.TAIL, wins: 0 };
      const r = { code, n: null, waiting: false, state: {}, list: [], colors: {}, cup: R.NO_CUP, mark: { wins: 0, ...R.NO_CUP, round: 0, points: 0 }, base: 0, times: new Map(), bases: new Map(), said: new Map(), seq: 0, saidAt: 0, honks: [], board: new Map(), kept: kept(code) };
      let slow; const late = new Promise((_, no) => { slow = setTimeout(() => no(new Error('slow')), 15000); });
      const joining = net.join(code, me, R.MAX, s => { r.state = s; if (room === r) update(); }, on => { const was = r.online; r.online = on; if (room === r) { link(was, on); lobby(); } });
      joining.catch(() => {}); 
      try { r.link = await Promise.race([joining, late]); } catch (e) { joining.then(l => l.leave(), () => {}); throw e; } finally { clearTimeout(slow); }
      room = r; history.replaceState(null, '', '#' + code);
      if (fresh) { const s = { pack: game.saved.pack, fair: false }; r.mine = JSON.stringify(s); r.link.settings(s); }
      rows.clear(); $('people').replaceChildren(); game.show('lobby'); update();
    } catch (e) {
      console.warn('Raceboard: room', e); ask(code === $('join').dataset.code ? code : null);
      game.toast(e.message === 'full' ? `That room is full. A race holds ${R.MAX} players.` : 'Could not open the room. Check your internet and try again.', 5000);
    }
    busy = false; $('join-go').disabled = false;
  }
  function leave() {
    const r = room; room = null; clearTimeout(r?.backup); r?.link.leave(); history.replaceState(null, '', location.pathname); game.home();
  }

  // In a chase the phone of everybody still driving speaks at least once a second. One that is silent is asleep, and nobody
  // should have to wait for it to be the last one. While we are the ones offline, nobody counts as silent.
  const silent = (r, p) => T.isChase(r.state.race) && p.race === r.state.race.n && p.t == null && p.uid !== r.link.uid && performance.now() - (r.heard?.get(p.uid)?.at ?? Infinity) > 12000;
  function listen(r) {
    const t = performance.now(), slept = t - (r.listened ?? t) > 4000; r.listened = t; r.heard ||= new Map();
    for (const p of r.list) if (r.heard.get(p.uid)?.p !== p.p || !r.online || slept) r.heard.set(p.uid, { p: p.p, at: t });
  }
  // ---- everything that changes in the room arrives here
  function update() {
    const r = room, { race } = r.state;
    r.list = R.inOrder(r.state.players); if (T.isChase(race)) listen(r); r.colors = R.colorsFor(r.list, PALETTE);
    let changed = adopt(r); notice(r); heard(r);
    if (r.n === null) { r.n = race?.n || 0; changed = newRace(r) || changed; }   // races before we came are not ours
    else if (race && race.n !== r.n) {
      r.n = race.n; changed = newRace(r) || changed;
      if (r.waiting && race.grid?.[r.link.uid] != null) go(race);
      else if (r.waiting && !document.hidden) { me.ready = r.n + 1; r.link.push(); }
    }
    if (race && r.racing === race.n) {
      game.rivals(r.list.filter(p => p.uid !== r.link.uid && !silent(r, p)), race.n);
      const won = r.counted !== race.n && R.winnerOf(r.list.filter(p => !silent(r, p)), race);
      if (won) { r.counted = race.n; if (won === r.link.uid) { r.mark.wins++; changed = note(r); } }   // settled once, whoever leaves later
    }
    changed = score(r) || changed;
    if (changed) r.link.push();
    if (r.waiting) { game.lineup(others()); waiting(); start(false); }
    lobby(); waitingForYou(); showCup();
  }

  // ---- the horn and reactions
  function react(kind, uid = null) { // to one friend, or to everybody
    const r = room, t = performance.now(); if (!r || t - r.saidAt < 350) return; r.saidAt = t;
    if (kind === 1) {
      r.honks = [...r.honks.filter(x => t - x < 9000), t];
      if (r.honks.length > 7) return game.toast('Give your horn a little rest.');
    }
    me.joined = Math.floor(me.joined) + R.packSay(++r.seq, kind, uid ? r.list.findIndex(p => p.uid === uid) + 1 : 0); r.link.push();
    game.said({ kind, color: r.colors[r.link.uid], to: uid });
  }
  function heard(r) {
    for (const p of r.list) {
      const old = r.said.get(p.uid), { code, kind, to } = p.say; r.said.set(p.uid, code);
      if (p.uid === r.link.uid || old === undefined || old === code || !R.SAYS[kind]) continue;   // nothing new, or from before we came
      const at = to ? r.list[to - 1]?.uid : null;
      game.said({ uid: p.uid, name: p.name, color: r.colors[p.uid], kind, to: at === r.link.uid ? 'me' : at, hurry: p.ready === r.n + 1 && me.ready !== r.n + 1 });
    }
  }
  $('react').innerHTML = R.SAYS.slice(1).map((s, i) => `<button type="button" data-kind="${i + 1}" aria-label="${['Honk at everyone', 'Laugh', 'On fire', 'Cry', 'Clap'][i]}">${i ? s : HORN}</button>`).join('');
  $('react').addEventListener('click', e => { const b = e.target.closest('button'); if (b) react(+b.dataset.kind); });
  $('people').addEventListener('click', e => { const b = e.target.closest('button'); if (b) react(1, b.parentNode.dataset.uid); });

  // ---- the tournament. Everybody counts their own points, from the same finishing times.
  function kept(code) { // a reload, or a phone that closed the page, must not cost you your points
    try { const k = JSON.parse(sessionStorage.getItem('raceboard.room')); return k?.code === code ? k.mark : null; } catch { return null; }
  }
  function note(r) {
    me.wins = R.pack(r.mark);
    try { sessionStorage.setItem('raceboard.room', JSON.stringify({ code: r.code, mark: r.mark })); } catch { /* private window */ }
    return true;
  }
  function adopt(r) { // the newest choice in the room counts
    const mine = r.list.find(p => p.uid === r.link.uid); if (!mine) return false;
    let changed = false;
    const others = r.list.filter(p => p !== mine), theirs = R.agreed(others), k = r.kept; r.kept = null;
    if (k) {
      r.mark.wins = k.wins; changed = true;
      if (!others.length || R.sameCup(theirs, k)) { r.mark = k; r.cup = { v: k.v, from: k.from, races: k.races, chase: !!k.chase }; }
    }
    if (R.newer(theirs, r.cup)) {
      const first = !r.seen, was = r.cup.chase; r.cup = theirs; Object.assign(r.mark, theirs, { round: 0, points: 0 }); r.base = 0; changed = true;
      if (!first && game.view() !== 'race') game.toast(told(theirs, was), 3400);
    }
    return changed && note(r);
  }
  const noun = r => r.cup.chase ? 'chase' : 'race', Noun = r => r.cup.chase ? 'Chase' : 'Race';
  const told = (cup, was) => (cup.chase !== was ? cup.chase ? 'Now it is a chase. The last tuk left wins. ' : 'Now it is a race again. ' : '') + (cup.races ? `Tournament of ${cup.races} ${cup.chase ? 'chases' : 'races'}. ${R.POINTS[0]} points a win.` : cup.chase !== was ? '' : `Every ${cup.chase ? 'chase' : 'race'} stands alone.`).trim();
  function choose(races, chase) {
    const r = room, now = R.leg(r.cup, r.n), next = R.leg(r.cup, r.n + 1);
    if ((next?.race > 1 || now && racingNow(r)) && !confirm('Stop this tournament? Everybody goes back to 0 points.')) return lobby();
    const was = r.cup.chase; r.cup = { v: Math.min(999, r.cup.v + 1), from: r.n + 1, races: races > 1 ? races : 0, chase };
    Object.assign(r.mark, r.cup, { round: 0, points: 0 }); r.base = 0; note(r); r.link.push();
    game.toast(told(r.cup, was), 3200); lobby();
  }
  function newRace(r) { // race r.n has just begun, or was the latest when we came in
    const now = R.leg(r.cup, r.n); r.times.clear(); r.bases.clear(); r.board.clear(); r.slow = 0; clearTimeout(r.hurry); r.hurry = 0;
    const fresh = now && now.round !== r.mark.round; if (fresh) Object.assign(r.mark, { round: now.round, points: 0 });
    r.base = r.mark.points; return !!fresh && note(r);
  }
  function score(r) {
    const { race } = r.state, now = R.leg(r.cup, r.n); if (!race || !now) return false;
    for (const p of r.list) {
      if (p.race === r.n && p.t != null) r.times.set(p.uid, p.t);   // kept, so nobody gains when a friend leaves
      else if (!r.times.has(p.uid)) r.bases.set(p.uid, R.pointsOf(p, r.cup, r.n));   // what they had before this race
    }
    const all = [...r.times.values()], ahead = T.isChase(race) ? still(r) + (r.racing === r.n && me.t == null) : 0, total = p => p.uid === r.link.uid ? r.mark.points   // a finish arrives before the points for it, so work them out
      : r.times.has(p.uid) && r.bases.has(p.uid) ? r.bases.get(p.uid) + R.pointsFor(r.times.get(p.uid), all, ahead) : R.pointsOf(p, r.cup, r.n);
    let changed = false;
    if (r.racing === r.n && me.t != null) {
      const points = r.base + R.pointsFor(me.t, [...r.times].filter(([uid]) => uid !== r.link.uid).map(([, t]) => t), still(r));
      if (points !== r.mark.points) { r.mark.points = points; changed = note(r); }
    }
    for (const p of r.list) r.board.set(p.uid, { uid: p.uid, name: p.name, color: r.colors[p.uid], t: p.race === r.n ? p.t : undefined, points: total(p) });
    for (const [uid, b] of r.board) if (b.t == null && !r.list.some(p => p.uid === uid)) r.board.delete(uid);
    return changed;
  }
  const racingNow = r => { const { race } = r.state; return !!race && r.list.some(p => p.race === race.n && race.grid?.[p.uid] != null && p.t == null); };
  const typing = r => r.list.filter(p => p.uid !== r.link.uid && p.race === r.n && r.state.race?.grid?.[p.uid] != null && p.t == null && !silent(r, p)).map(p => p.name);
  const still = r => T.isChase(r.state.race) ? typing(r).length : 0;   // in a chase everybody who still drives comes before those who are out
  function cupNews(r) { // said while the lamps light up
    const now = R.leg(r.cup, r.n), W = T.isChase(r.state.race) ? 'chase' : 'race', B = W === 'chase' ? 'Chase' : 'Race'; if (!now) return W === 'chase' ? 'One chaser for all of you. The last tuk left wins!' : '';
    const list = R.standings([...r.list].map(p => ({ uid: p.uid, name: p.uid === r.link.uid ? 'You' : p.name, points: R.pointsOf(p, r.cup, r.n) }))), top = list.filter(p => p.points === list[0].points).sort((a, b) => (b.name === 'You') - (a.name === 'You'));
    const lead = !list[0].points || top.length > 2 ? '' : top.length > 1 ? `${R.say(top.map(p => p.name))} are level.` : `${top[0].name} ${top[0].name === 'You' ? 'lead' : 'leads'} with ${top[0].points} points.`;
    return now.race === 1 ? `${B} 1 of ${now.of}. A win is worth ${R.POINTS[0]} points.` : `${now.race === now.of ? `Last ${W}!` : `${B} ${now.race} of ${now.of}.`} ${lead}`;
  }
  function showCup() { // points under the result, and after the last race the podium
    const r = room; if (!r || game.view() !== 'result' || r.shown === r.racing) return;
    const now = R.leg(r.cup, r.racing), n = r.racing, last = now?.race === now?.of;
    if (r.n === n && now) {
      const still = typing(r), list = R.standings(r.board.values()), times = [...r.times.values()], more = T.isChase(r.state.race) ? still.length : 0;
      if (last && still.length && !r.hurry) r.hurry = setTimeout(() => { if (room === r) { r.slow = n; showCup(); } }, r.cup.chase ? 180000 : 20000);   // nobody waits for ever
      if (last && (!still.length || r.slow === n)) r.final = { n, of: now.of, list, at: r.final?.n === n ? r.final.at : performance.now() };
      $('cup-title').textContent = !last ? `Points after ${noun(r)} ${now.race} of ${now.of}` : still.length && r.slow !== n ? `Last ${noun(r)}. Waiting for ${R.say(still)} to finish.` : 'Adding up the points';
      list.forEach((p, i) => {
        let li = $('cup-list').querySelector(`[data-uid="${p.uid}"]`);
        if (!li) { li = document.createElement('li'); li.dataset.uid = p.uid; li.append(document.createElement('b'), document.createElement('span'), document.createElement('em')); }
        if ($('cup-list').children[i] !== li) $('cup-list').insertBefore(li, $('cup-list').children[i] || null);
        const won = R.pointsFor(p.t, times, more), put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
        li.style.setProperty('--c', COLORS[p.color][0]); li.classList.toggle('me', p.uid === r.link.uid);
        put(li.children[0], p.uid === r.link.uid ? 'You' : p.name); put(li.children[1], String(p.points)); put(li.children[2], won ? `+${won}` : '');
      });
      for (const li of [...$('cup-list').children].slice(list.length)) li.remove();
    }
    const done = r.final?.n === n; $('cup').hidden = !now && !done; $('again').disabled = !!(last && now && r.n === n) || done;
    if (done) { // a moment to read the race itself first
      clearTimeout(r.podium); r.podium = setTimeout(() => {
        if (room !== r || game.view() !== 'result' || r.racing !== n) return;
        r.shown = n; $('again').disabled = false; game.podium(r.final.list, r.link.uid, r.final.of);
      }, Math.max(r.shownAt + 2800, r.final.at + 1400) - performance.now());
    }
  }
  // Tells you what the others just did, on the room and result screens. While racing, the road itself does that.
  function notice(r) {
    if (!r.list.some(p => p.uid === r.link.uid)) return;     // the room has not arrived yet
    const old = r.seen, quiet = game.view() === 'race', n = r.state.race?.n || 0, set = JSON.stringify(settings());
    r.seen = new Map(r.list.map(p => [p.uid, { name: p.name, ready: p.ready === n + 1 }])); r.known ||= new Set();
    const setWas = r.set; r.set = set;
    if (!old) { for (const u of r.seen.keys()) r.known.add(u); return; }
    for (const [uid, p] of r.seen) {
      if (uid === r.link.uid) continue;
      if (!old.has(uid)) { if (!quiet) { game.toast(`${p.name} ${r.known.has(uid) ? 'is back' : 'joined the room'}.`); game.sounds.join(); } r.known.add(uid); }
      else if (p.ready && !old.get(uid).ready && !quiet) { game.toast(`${p.name} is ready to race!`); game.sounds.join(); }
    }
    for (const [uid, p] of old) if (!r.seen.has(uid) && uid !== r.link.uid && !quiet) setTimeout(() => { // a short break in the connection is not worth a word
      if (room === r && !r.seen.has(uid) && game.view() !== 'race') { game.toast(`${p.name} left.`); game.sounds.gone(); }
    }, 2500);
    if (setWas && set !== setWas && set !== r.mine && !quiet) {
      const s = settings(), w = JSON.parse(setWas);
      game.toast(s.pack !== w.pack ? `The text is now ${PACKS[s.pack].name}.` : s.fair ? 'Fair race is on. Slower typers get a shorter text.' : 'Fair race is off. Everyone types the same text.', 3400);
    }
  }
  function link(was, on) {
    if (was === undefined || was === on) return;
    if (!game.tell(on ? 'You are back online.' : 'Offline. Keep typing, we are reconnecting.', on) && !on) game.toast('Connection lost. Trying again.');
  }
  function waitingForYou() { // on the result screen, while friends already sit on the line
    const r = room, ready = r && game.view() === 'result' ? R.readyFor(r.list, r.n + 1).filter(p => p.uid !== r.link.uid).map(p => p.name) : [];
    $('waiting').hidden = !ready.length; $('waiting').textContent = ready.length ? `${R.isAre(ready)} waiting for you.` : '';
    $('again').classList.toggle('call', !!ready.length);
  }
  const others = () => room.list.filter(p => p.uid !== room.link.uid).map(p => ({ uid: p.uid, name: p.name, color: room.colors[p.uid], look: lookOf(p.look), ready: p.ready === room.n + 1 }));
  const settings = () => ({ pack: PACKS[room.state.set?.pack] ? room.state.set.pack : 'english', fair: room.state.set?.fair === true });

  function start(force) {
    const r = room, n = r.n + 1, ready = R.readyFor(r.list, n);
    if (ready.length < 2 || r.starting === n) return;
    if (!force) {
      const turn = ready.findIndex(p => p.uid === r.link.uid); clearTimeout(r.backup);
      if (ready.length < r.list.length || turn < 0) return;
      // The first in line starts it. If their phone is asleep, the next one does, and only one start ever counts.
      if (turn > 0) { r.backup = setTimeout(() => { if (room === r && r.waiting && r.n === n - 1 && R.readyFor(r.list, n).length === r.list.length) start(true); }, 2500 * turn); return; }
    }
    r.starting = n;
    const s = settings(), text = pickText(PACKS[s.pack].texts, game.saved.seen), chase = r.cup.chase && ready.every(T.knows);   // with an older game in the room it has to be a race
    r.link.start({ n, text, startAt: Math.round(net.now() + 4300), grid: chase ? T.gridFor(ready) : R.gridFor(text, ready, s.fair) })
      .catch(e => { console.warn('Raceboard: start', e); r.starting = 0; });
  }
  function go(race) {
    const r = room, chase = T.isChase(race); r.waiting = false; r.racing = race.n;
    Object.assign(me, { race: race.n, p: chase ? T.packSpot(0, 0.55) : race.grid[r.link.uid] + T.TAIL, ready: 0 }); delete me.t; r.link.push(); clearInterval(r.look);
    if (chase) { r.heard = new Map(); r.look = setInterval(() => { if (room !== r || r.n !== race.n || me.t != null && !typing(r).length) clearInterval(r.look); if (room === r) update(); }, 1000); }
    game.race({ news: cupNews(r), chase: chase && { words: T.wordsFor(race, r.code, PACKS), usual: T.usualIn(race, r.link.uid) }, place: placeOf(r.code, race.n), n: race.n, text: race.text, startAt: race.startAt, now: net.now, from: chase ? 0 : race.grid[r.link.uid], color: r.colors[r.link.uid],
      rivals: r.list.filter(p => p.uid !== r.link.uid && race.grid[p.uid] != null).map(p => ({ uid: p.uid, name: p.name, color: r.colors[p.uid], look: lookOf(p.look), from: chase ? 0 : race.grid[p.uid], usual: chase ? T.usualIn(race, p.uid) : p.usual })) });
  }

  // ---- the room screen
  function lobby() {
    const r = room; if (!r) return;
    const { race } = r.state, grid = race?.grid || {}, s = settings(), go = r.n + 1, now = R.leg(r.cup, r.n), next = R.leg(r.cup, go);
    const top = now ? Math.max(...r.list.map(p => R.pointsOf(p, r.cup, r.n))) : 0, over = r.final?.n === r.n && now?.race === now?.of && r.final.list[0];
    const inRace = p => race && p.race === race.n && grid[p.uid] != null, racing = r.list.some(p => p.uid !== r.link.uid && inRace(p) && p.t == null);
    for (const [uid, li] of rows) if (!r.list.some(p => p.uid === uid)) { li.remove(); rows.delete(uid); }
    r.list.forEach((p, i) => {
      let li = rows.get(p.uid);
      if (!li) { li = document.createElement('li'); li.append(document.createElement('b'), document.createElement('span'), document.createElement('em')); rows.set(p.uid, li); li.dataset.uid = p.uid; if (p.uid !== r.link.uid) li.insertAdjacentHTML('beforeend', `<button type="button">${HORN}</button>`); }
      if ($('people').children[i] !== li) $('people').insertBefore(li, $('people').children[i] || null);
      const ready = p.ready === go, busyNow = racing && inRace(p), k = busyNow ? T.isChase(race) ? p.t != null ? 0 : Math.max(0.05, T.unpackSpot(p.p || 0).k) : p.t != null ? 1 : R.along(p.p || 0, grid[p.uid], race.text.length) : 0;
      li.style.setProperty('--c', COLORS[r.colors[p.uid]][0]); li.style.setProperty('--k', k);
      const [name, about, what] = li.children, put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
      if (li.children[3]) li.children[3].ariaLabel = `Honk at ${p.name}`;
      put(name, p.uid === r.link.uid ? `${p.name} (you)` : p.name);
      const points = now ? R.pointsOf(p, r.cup, r.n) : 0;
      put(about, [now ? `${points} points${top && points === top ? now.race < now.of ? ', in front' : ', first' : ''}` : p.wins ? `${p.wins} ${p.wins === 1 ? 'win' : 'wins'}` : '', s.fair ? p.usual ? `${Math.round(p.usual)} wpm` : 'speed not known yet' : ''].filter(Boolean).join(', '));
      put(what, ready ? 'Ready' : busyNow ? T.isChase(race) ? p.t != null ? 'Out' : 'Still driving' : p.t != null ? 'Finished' : `Racing ${Math.round(k * 100)}%` : 'Not ready');
      li.classList.toggle('ready', ready); li.classList.toggle('racing', busyNow);
    });
    $('lobby').classList.toggle('alone', r.list.length < 2); $('react').hidden = r.list.length < 2;
    for (const i of document.querySelectorAll('[name=room-pack]')) i.checked = i.value === s.pack;
    $('room-packs').style.setProperty('--at', Object.keys(PACKS).indexOf(s.pack)); $('fair').checked = s.fair;
    for (const i of document.querySelectorAll('[name=cup]')) i.checked = +i.value === (r.cup.races || 1);
    for (const i of document.querySelectorAll('[name=game]')) i.checked = (i.value === 'chase') === r.cup.chase;
    $('games').style.setProperty('--at', +r.cup.chase); $('lobby').classList.toggle('chase', r.cup.chase); $('rounds').textContent = r.cup.chase ? 'Chases' : 'Races';
    $('cups').style.setProperty('--at', R.CUPS.indexOf(r.cup.races || 1));
    const first = R.readyFor(r.list, go).filter(p => p.uid !== r.link.uid).map(p => p.name);
    $('room-note').textContent = !r.online ? 'Connection lost. Trying again.' : r.list.length < 2 ? 'Send the link to a friend. They need no app and no account.' : r.cup.chase && r.list.some(p => !T.knows(p)) ? `${R.say(r.list.filter(p => !T.knows(p)).map(p => p.name))} ${r.list.filter(p => !T.knows(p)).length > 1 ? 'have' : 'has'} an older version, so this will be a race. Ask ${R.say(r.list.filter(p => !T.knows(p)).map(p => p.name))} to close the game and open it again for the chase.` : racing ? T.isChase(race) ? 'A chase is on. Tap ready to be in the next one.' : 'A race is on. Tap ready to be in the next one.' : first.length ? `${R.isAre(first)} waiting for you.` : next?.race > 1 ? `${Noun(r)} ${next.race} of ${next.of} starts when everyone is ready.` : next ? over ? `${over.uid === r.link.uid ? 'You' : over.name} won the last tournament. Ready for another?` : `${next.of} ${noun(r)}s, starting when everyone is ready.` : `The ${noun(r)} starts when everyone is ready.`;
    $('ready').classList.toggle('call', !!first.length && !racing);
    if (game.view() === 'lobby') game.lineup(others(), r.colors[r.link.uid]);
  }
  $('room-packs').innerHTML = Object.entries(PACKS).map(([k, v]) => `<label><input type="radio" name="room-pack" id="room-pack-${k}" value="${k}"><span>${v.name}</span></label>`).join('');
  $('cups').innerHTML = R.CUPS.map(n => `<label><input type="radio" name="cup" id="cup-${n}" value="${n}" aria-label="${n === 1 ? 'Just one' : `A tournament of ${n}`}"><span>${n}</span></label>`).join('');
  $('lobby').addEventListener('change', e => {
    if (!room) return; if (e.target.name === 'cup') return choose(+e.target.value, room.cup.chase); if (e.target.name === 'game') return choose(room.cup.races || 1, e.target.value === 'chase');
    const s = { pack: document.querySelector('[name=room-pack]:checked')?.value || 'english', fair: $('fair').checked };
    room.mine = JSON.stringify(s); room.link.settings(s);
    if (e.target === $('fair')) game.toast(s.fair ? 'Slower typers now get a shorter text.' : 'Everyone now types the same text.', 3000);
  });
  $('leave').onclick = leave;
  $('ready').onclick = () => ready();
  async function invite() {
    const url = location.origin + location.pathname + '#' + room.code, text = `${game.saved.name} wants to race you on Raceboard`;
    if (game.touch && navigator.share) { try { await navigator.share({ title: 'Raceboard', text, url }); } catch { /* closed the share sheet */ } return; }
    try { await navigator.clipboard.writeText(`${text}: ${url}`); game.toast('Link copied. Paste it in a chat.'); } catch { game.toast(url, 8000); }
  }
  $('invite').onclick = $('wait-invite').onclick = invite;

  // ---- ready, and waiting for the others
  function ready() {
    if (!room) return;
    room.waiting = true; me.usual = game.usual(); me.ready = room.n + 1;
    game.wait(room.colors[room.link.uid]);   // inside the tap, so the keyboard opens now
    room.link.push(); update();
  }
  function waiting() {
    const slow = room.list.filter(p => p.ready !== room.n + 1).map(p => p.name), alone = room.list.length < 2;
    $('wait-text').textContent = alone ? 'Nobody else is here yet.' : slow.length ? `Waiting for ${R.say(slow)}.` : 'Everyone is ready. Here we go!';
    $('wait-invite').hidden = !alone; $('wait-go').hidden = !slow.length || R.readyFor(room.list, room.n + 1).length < 2;
  }
  $('wait-go').onclick = () => start(true);

  // ---- what the game tells us
  let sent = 0, later;
  return {
    ask, enter, ready, leave, react,
    result() { if (!room) return; room.shownAt = performance.now(); $('cup-list').replaceChildren(); waitingForYou(); showCup(); },
    away(hidden) { // nobody should be raced against while they are in another app
      if (!room?.waiting) return; me.ready = hidden ? 0 : room.n + 1; room.link.push(); if (!hidden) update();
    },
    inRoom: () => !!room,
    place: () => placeOf(room.code, (room.n || 0) + 1),   // a tour: every race of a room is somewhere else, and the same for all
    // How far you are: letters in a race, a packed spot in a chase. At most four small messages a second.
    progress(p) {
      if (!room) return; me.p = p % 1 ? p : p + T.TAIL; clearTimeout(later);
      const gap = 250 - (performance.now() - sent), send = () => { sent = performance.now(); room?.link.push(); };
      gap <= 0 ? send() : later = setTimeout(send, gap);
    },
    finished(p, t) { if (!room) return; clearTimeout(later); me.p = p % 1 ? p : p + T.TAIL; me.t = Math.max(0.01, +t.toFixed(3)); room.link.push(); update(); },
    back(quit) { // to the room screen, from waiting, a race or its result
      room.waiting = false; me.ready = 0; if (quit) { me.race = 0; room.racing = 0; } room.link.push(); game.show('lobby'); lobby();
    },
  };
}
