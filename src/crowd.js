// The people on the pavement who come to watch a tuk on two wheels. They wait, cheer, and hold their heads when it comes down.
import { box, dot } from './places.js';

export const SKIN = ['#8a5536', '#9c6442', '#6f4229', '#a8714d'], HAIR = '#1b1422', STEP = 0.55;   // STEP: how fast the pavement goes by
// kind, height, then colours. Ages and clothes as on any main road here.
export const FOLK = [
  { tall: 50, top: '#f4f1ea', low: '#3b6ea8', sarong: true, tache: true }, { tall: 47, saree: '#e0457b', edge: '#ffcf24', blouse: '#8c1f57', hair: 'bun' }, { tall: 37, top: '#ffffff', low: '#2456a8', shorts: true },
  { tall: 38, top: '#ffffff', dress: '#ffffff', tie: '#a91c31', hair: 'plaits' }, { tall: 47, dress: '#1f8f8a', scarf: '#c8efe6' }, { tall: 51, top: '#d8323a', low: '#2f2a42', phone: true }, { tall: 47, saree: '#ff8a1f', edge: '#17956b', blouse: '#0f6b4b', hair: 'bun' },
  { tall: 49, top: '#2f9c74', batik: true, low: '#5b4a3a', glasses: true, grey: true }, { tall: 34, dress: '#ffd23e', hair: 'plaits' }, { tall: 50, top: '#5a4bd0', low: '#23304f', flag: true },
];
const W = 58, H = 84;   // the room a person needs, with the arms up
// feet at 0, 0. pose: 0 waiting, 1 and 2 cheering, 3 hands on the head
export function person(c, f, skin, pose) {
  const h = f.tall, head = h * 0.115 + 1.2, neck = -h + head * 2, hip = -h * 0.47, arm = h * 0.085, wide = h * 0.15; c.lineCap = 'round'; c.lineJoin = 'round';
  // legs, or whatever covers them
  c.strokeStyle = f.shorts || f.dress && !f.scarf && h < 40 ? skin : f.low || skin; c.lineWidth = h * 0.095; if (!f.saree && !f.sarong) { c.beginPath(); for (const x of [-1, 1]) { c.moveTo(x * wide * 0.5, hip); c.lineTo(x * wide * 0.62, -2.4); } c.stroke(); }
  c.fillStyle = '#2b2030'; for (const x of [-1, 1]) { c.beginPath(); c.ellipse(x * wide * 0.66 + 1, -1.3, 3.1, 1.6, 0, 0, 7); c.fill(); }
  if (f.shorts) { c.strokeStyle = f.low; c.lineWidth = h * 0.14; c.beginPath(); for (const x of [-1, 1]) { c.moveTo(x * wide * 0.45, hip); c.lineTo(x * wide * 0.55, hip * 0.66); } c.stroke(); }
  if (f.sarong) { c.fillStyle = f.low; c.beginPath(); c.moveTo(-wide, hip - 2); c.lineTo(wide, hip - 2); c.lineTo(wide * 1.12, -4); c.lineTo(-wide * 1.12, -4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 0.7; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i * wide * 0.4, hip - 2); c.lineTo(i * wide * 0.46, -4); } for (let y = hip + 3; y < -5; y += 4.5) { c.moveTo(-wide, y); c.lineTo(wide, y); } c.stroke(); }
  // arms behind the body when they wait
  const sh = neck + h * 0.075, limb = (x, elbow, hand) => { c.strokeStyle = f.saree ? skin : f.scarf ? f.dress : skin; c.lineWidth = arm; c.beginPath(); c.moveTo(x, sh + 1); c.lineTo(...elbow); c.lineTo(...hand); c.stroke(); if (!f.saree) { c.strokeStyle = f.top || f.dress; c.lineWidth = arm * 1.3; c.beginPath(); c.moveTo(x, sh + 1); c.lineTo(x + (elbow[0] - x) * (f.scarf ? 1 : 0.62), sh + 1 + (elbow[1] - sh - 1) * (f.scarf ? 1 : 0.62)); c.stroke(); } c.fillStyle = skin; dot(c, hand[0], hand[1], arm * 0.62); };
  const arms = side => { const x = side * wide * 0.86, up = h * 0.2; if (f.phone && side > 0 && pose < 3) return limb(x, [x + 5, sh + 4], [x + 8, sh - 7]);
    if (pose === 1) limb(x, [x + side * 5, sh - up * 0.5], [x + side * 3, sh - up * 1.75]); else if (pose === 2) limb(x, [x + side * 7, sh - up * 0.15], [x + side * 11, sh - up * 1.35]); else if (pose === 3) limb(x, [x + side * 6, sh - up * 0.62], [side * head * 0.75, neck - head * 1.5]); else limb(x, [x + side * 2, sh + up * 0.95], [x + side * 0.6, sh + up * 1.8]); };
  if (!pose) { arms(-1); arms(1); }
  // body
  c.fillStyle = f.top || f.blouse || f.dress; c.beginPath(); c.moveTo(-wide, sh); c.quadraticCurveTo(0, sh - 4, wide, sh); c.lineTo(wide * 0.92, hip + 1); c.lineTo(-wide * 0.92, hip + 1); c.fill();
  if (f.dress) { c.beginPath(); c.moveTo(-wide * 0.8, hip - 6); c.lineTo(wide * 0.8, hip - 6); const end = f.scarf ? -3 : hip * 0.42; c.lineTo(wide * 1.32, end); c.lineTo(-wide * 1.32, end); c.fill(); c.strokeStyle = 'rgba(40,20,60,.16)'; c.lineWidth = 0.8; c.beginPath(); for (const x of [-0.5, 0, 0.5]) { c.moveTo(x * wide, hip - 4); c.lineTo(x * wide * 1.7, end); } c.stroke(); }
  if (f.saree) { c.fillStyle = f.saree; c.beginPath(); c.moveTo(-wide * 0.95, hip - 5); c.lineTo(wide * 0.95, hip - 5); c.lineTo(wide * 1.2, -2.5); c.lineTo(-wide * 1.2, -2.5); c.fill(); c.beginPath(); c.moveTo(wide, sh - 1); c.lineTo(wide * 0.3, sh - 2); c.lineTo(-wide, hip - 4); c.lineTo(wide * 0.8, hip); c.fill(); c.strokeStyle = f.edge; c.lineWidth = 1.7; c.beginPath(); c.moveTo(wide * 0.3, sh - 2); c.lineTo(-wide, hip - 4); c.moveTo(-wide * 1.18, -4); c.lineTo(wide * 1.18, -4); c.stroke(); c.strokeStyle = 'rgba(40,10,40,.2)'; c.lineWidth = 0.9; c.beginPath(); for (const x of [-0.3, 0, 0.3]) { c.moveTo(x * wide, hip); c.lineTo(x * wide * 1.5, -5); } c.stroke(); }
  if (f.batik) { c.fillStyle = '#ffcf24'; for (const [x, y] of [[-3.6, 6], [2.4, 4], [-0.6, 11], [4.2, 12], [-4.4, 15]]) dot(c, x, sh + y, 1.4); }
  if (f.tie) { c.strokeStyle = f.tie; c.lineWidth = 2; c.beginPath(); c.moveTo(0, sh); c.lineTo(0, sh + 10); c.stroke(); }
  c.fillStyle = 'rgba(30,10,50,.15)'; c.beginPath(); c.moveTo(-wide, sh); c.lineTo(-wide * 0.35, sh - 2); c.lineTo(-wide * 0.45, hip + 1); c.lineTo(-wide * 0.92, hip + 1); c.fill();
  // head
  const y = neck - head * 0.9, hair = f.grey ? '#8d8794' : HAIR; c.fillStyle = skin; c.fillRect(-1.7, neck - 2, 3.4, 5); if (f.hair === 'bun') { c.fillStyle = hair; dot(c, -head * 0.9, y + 1, head * 0.5); } if (f.hair === 'plaits') { c.strokeStyle = hair; c.lineWidth = 2.4; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * head * 0.9, y); c.quadraticCurveTo(s * head * 1.5, y + 5, s * head * 1.15, y + 9); } c.stroke(); }
  if (f.scarf) { c.fillStyle = f.scarf; dot(c, 0, y, head * 1.17); c.beginPath(); c.moveTo(-head * 1.1, y); c.lineTo(head * 1.1, y); c.lineTo(wide * 0.95, sh + 6); c.lineTo(-wide * 0.95, sh + 6); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(0.5, y + 0.4, head * 0.78, head * 0.88, 0, 0, 7); c.fill(); }
  else { c.fillStyle = skin; dot(c, 0, y, head); c.fillStyle = hair; c.beginPath(); c.arc(-0.2, y - 0.5, head * 1.05, Math.PI * 0.95, Math.PI * 2.02); c.quadraticCurveTo(head * 0.2, y - head * 0.35, -head, y); c.fill(); }
  c.fillStyle = '#1d1626'; dot(c, -head * 0.34, y + 0.4, 0.75); dot(c, head * 0.4, y + 0.4, 0.75); if (f.glasses) { c.strokeStyle = '#1d1626'; c.lineWidth = 0.7; for (const x of [-0.36, 0.42]) { c.beginPath(); c.arc(head * x, y + 0.4, 1.7, 0, 7); c.stroke(); } } if (f.tache) { c.strokeStyle = HAIR; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-2, y + 2.3); c.lineTo(2.2, y + 2.3); c.stroke(); }
  if (pose) { c.fillStyle = '#5a1420'; c.beginPath(); c.ellipse(0.2, y + head * 0.55, pose === 3 ? 1.2 : 1.9, pose === 3 ? 1.6 : 1.4, 0, 0, 7); c.fill(); if (pose < 3) { c.fillStyle = '#fff'; c.fillRect(-1.2, y + head * 0.55 - 1.3, 2.8, 0.8); } arms(-1); arms(1); } else { c.strokeStyle = '#5a1f20'; c.lineWidth = 0.8; c.beginPath(); c.arc(0.2, y + head * 0.3, 1.7, 0.3, Math.PI - 0.3); c.stroke(); }
  const x = wide * 0.86; if (f.phone && pose < 3) { box(c, x + 5.4, sh - 14, 5, 9, 1.2, '#1b1422'); c.fillStyle = '#7fe3ee'; c.fillRect(x + 6.2, sh - 13, 3.4, 6.6); }
  if (f.flag && pose && pose < 3) { const hx = x + (pose === 1 ? 3 : 11), hy = sh - h * 0.2 * (pose === 1 ? 1.75 : 1.35); c.strokeStyle = '#efe6d2'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(hx, hy + 4); c.lineTo(hx + 1, hy - 13); c.stroke(); c.fillStyle = '#8c1f2f'; c.fillRect(hx - 13, hy - 13, 14, 9); c.fillStyle = '#17956b'; c.fillRect(hx - 13, hy - 13, 2.4, 9); c.fillStyle = '#ff8a1f'; c.fillRect(hx - 10.600, hy - 13, 2.4, 9); c.strokeStyle = '#ffcf24'; c.lineWidth = 1; c.strokeRect(hx - 13, hy - 13, 14, 9); }
}

export function createCrowd(scene) {
  let folk = [], next = 0, last = -1, ooh = 0; const rand = (a, b) => a + Math.random() * (b - a);
  function someone(x) { let i = Math.floor(Math.random() * FOLK.length); if (i === last) i = (i + 3) % FOLK.length; last = i; folk.push({ x, i, skin: i % SKIN.length, beat: rand(0, 6), jump: rand(0.7, 1.25), late: rand(0, 0.35), deep: Math.random() < 0.45 ? 1 : 0, happy: 0, a: scene.calm ? 0 : 1 }); }
  return {
    clear() { folk = []; next = 0; ooh = 0; }, get size() { return folk.length; },
    // `keen`: 0 nobody comes, then more and more. `up`: the tuk is on two wheels. Gives back how many of them you can hear.
    step(dt, move, keen, up) {
      const { s, W: wide } = scene; ooh = Math.max(0, ooh - dt);
      if (scene.calm) { if (up && !folk.length) for (let i = 0; i < 7; i++) someone(wide * (0.06 + i * 0.145)); for (const p of folk) { p.a += ((up || ooh ? 1 : 0) - p.a) * Math.min(1, dt * 5); p.happy = up ? 1 : 0; } if (!up && !ooh) folk = folk.filter(p => p.a > 0.03); return up ? 1 : 0; }
      folk = folk.filter(p => (p.x -= move * STEP) > -40 * s); next -= move * STEP; if (keen && next <= 0) { someone(wide + 30 * s); next = (Math.random() < 0.24 ? rand(70, 150) - keen * 40 : rand(19, 33)) * s; } if (!keen) next = Math.max(0, next);
      for (const p of folk) p.happy = Math.max(0, Math.min(1, p.happy + (up ? dt / (0.12 + p.late) : -dt * 2.2))); return folk.filter(p => p.x < wide + 10 * s).length / 8 * (up ? 1 : 0);
    },
    sigh() { ooh = folk.length ? 1.25 : 0; return folk.length; },
    draw() {
      const { s, c, time } = scene; for (const deep of [1, 0]) for (const p of folk) if (p.deep === deep) {
        const t = time * 6.4 * p.jump + p.beat, hop = scene.calm || ooh || p.happy < 0.5 ? 0 : Math.abs(Math.sin(t)) * 9 * p.happy, pose = ooh > p.late * 0.5 ? 3 : p.happy < 0.5 ? 0 : scene.calm ? 1 + p.i % 2 : Math.sin(t * 0.5) > 0 ? 1 : 2;
        const o = scene.stamp(`folk ${p.i} ${pose}`, W, H, q => { q.translate(W / 2, H - 2); person(q, FOLK[p.i], SKIN[p.skin], pose); }, 'lit'), y = scene.roadY - (deep ? 9 : 3) * s;
        c.globalAlpha = 0.3 * p.a; c.fillStyle = '#1a0a26'; c.beginPath(); c.ellipse(p.x + 2 * s, y, 8.5 * s, 2 * s, 0, 0, 7); c.fill(); c.globalAlpha = p.a; scene.put(o, p.x - W / 2 * s, y + (2 - hop) * s);
      } c.globalAlpha = 1;
    },
  };
}
