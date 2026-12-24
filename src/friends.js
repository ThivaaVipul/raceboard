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
      const joining = net.join(code, me, R.MAX, s => { r.state = s; if (room === r) update(); }, on => { r.online = on; if (room === r) lobby(); });
      joining.catch(() => {}); 
      try { r.link = await Promise.race([joining, late]); } catch (e) { joining.then(l => l.leave(), () => {}); throw e; } finally { clearTimeout(slow); }
      room = r; history.replaceState(null, '', '#' + code);
      if (fresh) r.link.settings({ pack: game.saved.pack, fair: true });
      game.show('lobby'); update();
    } catch (e) {
      console.warn('Raceboard: room', e); ask(code === $('join').dataset.code ? code : null);
      game.toast(e.message === 'full' ? `That room is full. A race holds ${R.MAX} players.` : 'Could not open the room. Check your internet and try again.', 5000);
    }
    busy = false; $('join-go').disabled = false;
  }
  function leave() {
    const r = room; room = null; r?.link.leave(); history.replaceState(null, '', location.pathname); game.home();
  }

  // ---- everything that changes in the room arrives here
  function update() {
    const r = room, { race } = r.state;
    r.list = R.inOrder(r.state.players); r.colors = R.colorsFor(r.list, PALETTE);
    if (r.n === null) r.n = race?.n || 0;                     // races before we came are not ours
    else if (race && race.n !== r.n) {
      r.n = race.n;
      if (r.waiting && race.grid?.[r.link.uid] != null) go(race);
      else if (r.waiting) { me.ready = r.n + 1; r.link.push(); }
    }
    if (race && r.racing === race.n) {
      game.rivals(r.list.filter(p => p.uid !== r.link.uid), race.n);
      const won = r.counted !== race.n && R.winnerOf(r.list, race);
      if (won) { r.counted = race.n; if (won === r.link.uid) { me.wins++; r.link.push(); } }   // settled once, whoever leaves later
    }
    if (r.waiting) { game.lineup(others()); waiting(); start(false); }
    lobby();
  }
  const others = () => room.list.filter(p => p.uid !== room.link.uid).map(p => ({ uid: p.uid, name: p.name, color: room.colors[p.uid], ready: p.ready === room.n + 1 }));
  const settings = () => ({ pack: PACKS[room.state.set?.pack] ? room.state.set.pack : 'english', fair: room.state.set?.fair !== false });

  function start(force) {
    const r = room, n = r.n + 1, ready = R.readyFor(r.list, n);
    if (ready.length < 2 || r.starting === n) return;
    if (!force && (ready.length < r.list.length || ready[0].uid !== r.link.uid)) return;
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
    const racing = r.state.race && r.list.filter(p => p.race === r.state.race.n && p.t == null && r.state.race.grid?.[p.uid] != null && p.uid !== r.link.uid).length > 0;
    $('people').replaceChildren(...r.list.map(p => {
      const li = document.createElement('li'), name = document.createElement('b'), what = document.createElement('span'), mine = p.uid === r.link.uid;
      li.style.setProperty('--c', COLORS[r.colors[p.uid]][0]);
      name.textContent = mine ? `${p.name} (you)` : p.name;
      const ready = p.ready === r.n + 1, busyNow = racing && p.race === r.state.race.n && p.t == null;
      what.textContent = [p.wins ? `${p.wins} ${p.wins === 1 ? 'win' : 'wins'}` : '', ready ? 'Ready' : busyNow ? 'Racing now' : 'Not ready'].filter(Boolean).join(', ');
      li.classList.toggle('ready', ready); li.append(name, what); return li;
    }));
    $('lobby').classList.toggle('alone', r.list.length < 2);
    const s = settings();
    for (const i of document.querySelectorAll('[name=room-pack]')) i.checked = i.value === s.pack;
    $('room-packs').style.setProperty('--at', Object.keys(PACKS).indexOf(s.pack)); $('fair').checked = s.fair;
    $('room-note').textContent = !r.online ? 'Connection lost. Trying again.' : r.list.length < 2 ? 'Send the link to a friend. They need no app and no account.' : racing ? 'A race is on. You are in the next one.' : 'The race starts when everyone is ready.';
    if (game.view() === 'lobby') game.lineup(others(), r.colors[r.link.uid]);
  }
  $('room-packs').innerHTML = Object.entries(PACKS).map(([k, v]) => `<label><input type="radio" name="room-pack" id="room-pack-${k}" value="${k}"><span>${v.name}</span></label>`).join('');
  $('lobby').addEventListener('change', () => { if (room) room.link.settings({ pack: document.querySelector('[name=room-pack]:checked')?.value || 'english', fair: $('fair').checked }); });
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
    const names = slow.length > 1 ? slow.slice(0, -1).join(', ') + ' and ' + slow.at(-1) : slow[0];
    $('wait-text').textContent = alone ? 'Nobody else is here yet.' : slow.length ? `Waiting for ${names}.` : 'Everyone is ready.';
    $('wait-invite').hidden = !alone; $('wait-go').hidden = !slow.length || R.readyFor(room.list, room.n + 1).length < 2;
  }
  $('wait-go').onclick = () => start(true);

  // ---- what the game tells us
  let sent = 0, later;
  return {
    ask, enter, ready, leave,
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
