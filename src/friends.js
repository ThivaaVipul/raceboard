// The friends' room: who is here, who is ready, and handing races over to the game in app.js.
import { PACKS } from './texts.js';
import { COLORS } from './scene.js';
import { pickText } from './model.js';
import { config } from './config.js';
import * as R from './rooms.js';

const $ = id => document.getElementById(id);
const PALETTE = Object.keys(COLORS);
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
    if (busy) return; busy = true; $('join-go').disabled = true; $('join-go').textContent = 'Opening the room';
    try {
      net ||= await import('./net.js');
      me = { name: game.saved.name, color: game.saved.color, usual: game.usual(), ready: 0, race: 0, p: 0, wins: 0 };
      const r = { code, n: null, waiting: false, state: {}, list: [], colors: {} };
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

  // ---- everything that changes in the room arrives here
  function update() {
    const r = room, { race } = r.state;
    r.list = R.inOrder(r.state.players); r.colors = R.colorsFor(r.list, PALETTE); notice(r);
    if (r.n === null) r.n = race?.n || 0;                     // races before we came are not ours
    else if (race && race.n !== r.n) {
      r.n = race.n;
      if (r.waiting && race.grid?.[r.link.uid] != null) go(race);
      else if (r.waiting && !document.hidden) { me.ready = r.n + 1; r.link.push(); }
    }
    if (race && r.racing === race.n) {
      game.rivals(r.list.filter(p => p.uid !== r.link.uid), race.n);
      const won = r.counted !== race.n && R.winnerOf(r.list, race);
      if (won) { r.counted = race.n; if (won === r.link.uid) { me.wins++; r.link.push(); } }   // settled once, whoever leaves later
    }
    if (r.waiting) { game.lineup(others()); waiting(); start(false); }
    lobby(); waitingForYou();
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
  const others = () => room.list.filter(p => p.uid !== room.link.uid).map(p => ({ uid: p.uid, name: p.name, color: room.colors[p.uid], ready: p.ready === room.n + 1 }));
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
    const s = settings(), text = pickText(PACKS[s.pack].texts, game.saved.seen);
    r.link.start({ n, text, startAt: Math.round(net.now() + 4300), grid: R.gridFor(text, ready, s.fair) })
      .catch(e => { console.warn('Raceboard: start', e); r.starting = 0; });
  }
  function go(race) {
    const r = room; r.waiting = false; r.racing = race.n;
    Object.assign(me, { race: race.n, p: race.grid[r.link.uid], ready: 0 }); delete me.t; r.link.push();
    game.race({ n: race.n, text: race.text, startAt: race.startAt, now: net.now, from: race.grid[r.link.uid], color: r.colors[r.link.uid],
      rivals: r.list.filter(p => p.uid !== r.link.uid && race.grid[p.uid] != null).map(p => ({ uid: p.uid, name: p.name, color: r.colors[p.uid], from: race.grid[p.uid] })) });
  }

  // ---- the room screen
  function lobby() {
    const r = room; if (!r) return;
    const { race } = r.state, grid = race?.grid || {}, s = settings(), go = r.n + 1;
    const inRace = p => race && p.race === race.n && grid[p.uid] != null, racing = r.list.some(p => p.uid !== r.link.uid && inRace(p) && p.t == null);
    for (const [uid, li] of rows) if (!r.list.some(p => p.uid === uid)) { li.remove(); rows.delete(uid); }
    r.list.forEach((p, i) => {
      let li = rows.get(p.uid);
      if (!li) { li = document.createElement('li'); li.append(document.createElement('b'), document.createElement('span'), document.createElement('em')); rows.set(p.uid, li); }
      if ($('people').children[i] !== li) $('people').insertBefore(li, $('people').children[i] || null);
      const ready = p.ready === go, busyNow = racing && inRace(p), k = busyNow ? p.t != null ? 1 : R.along(p.p || 0, grid[p.uid], race.text.length) : 0;
      li.style.setProperty('--c', COLORS[r.colors[p.uid]][0]); li.style.setProperty('--k', k);
      const [name, about, what] = li.children, put = (el, t) => { if (el.textContent !== t) el.textContent = t; };
      put(name, p.uid === r.link.uid ? `${p.name} (you)` : p.name);
      put(about, [p.wins ? `${p.wins} ${p.wins === 1 ? 'win' : 'wins'}` : '', s.fair ? p.usual ? `${Math.round(p.usual)} wpm` : 'speed not known yet' : ''].filter(Boolean).join(', '));
      put(what, ready ? 'Ready' : busyNow ? p.t != null ? 'Finished' : `Racing ${Math.round(k * 100)}%` : 'Not ready');
      li.classList.toggle('ready', ready); li.classList.toggle('racing', busyNow);
    });
    $('lobby').classList.toggle('alone', r.list.length < 2);
    for (const i of document.querySelectorAll('[name=room-pack]')) i.checked = i.value === s.pack;
    $('room-packs').style.setProperty('--at', Object.keys(PACKS).indexOf(s.pack)); $('fair').checked = s.fair;
    const first = R.readyFor(r.list, go).filter(p => p.uid !== r.link.uid).map(p => p.name);
    $('room-note').textContent = !r.online ? 'Connection lost. Trying again.' : r.list.length < 2 ? 'Send the link to a friend. They need no app and no account.' : racing ? 'A race is on. Tap ready to be in the next one.' : first.length ? `${R.isAre(first)} waiting for you.` : 'The race starts when everyone is ready.';
    $('ready').classList.toggle('call', !!first.length && !racing);
    if (game.view() === 'lobby') game.lineup(others(), r.colors[r.link.uid]);
  }
  $('room-packs').innerHTML = Object.entries(PACKS).map(([k, v]) => `<label><input type="radio" name="room-pack" id="room-pack-${k}" value="${k}"><span>${v.name}</span></label>`).join('');
  $('lobby').addEventListener('change', e => {
    if (!room) return; const s = { pack: document.querySelector('[name=room-pack]:checked')?.value || 'english', fair: $('fair').checked };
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
    ask, enter, ready, leave, waitingForYou,
    away(hidden) { // nobody should be raced against while they are in another app
      if (!room?.waiting) return; me.ready = hidden ? 0 : room.n + 1; room.link.push(); if (!hidden) update();
    },
    inRoom: () => !!room,
    progress(i) { // at most four small messages a second
      if (!room) return; me.p = i; clearTimeout(later);
      const gap = 250 - (performance.now() - sent), send = () => { sent = performance.now(); room?.link.push(); };
      gap <= 0 ? send() : later = setTimeout(send, gap);
    },
    finished(i, t) { if (!room) return; clearTimeout(later); me.p = i; me.t = Math.max(0.01, +t.toFixed(3)); room.link.push(); },
    back(quit) { // to the room screen, from waiting, a race or its result
      room.waiting = false; me.ready = 0; if (quit) { me.race = 0; room.racing = 0; } room.link.push(); game.show('lobby'); lobby();
    },
  };
}
