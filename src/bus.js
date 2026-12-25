// The private bus of Chase, and the signs along its road. Drawn in tuk units, with the front bumper at 0 and the wheels on 0.
import { box, dot } from './places.js';

export const LONG_BUS = 292;
const HIGH = 152, poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
const head = (c, x, y, hair = '#1d1626', skin = '#9a5b3c') => { c.fillStyle = skin; dot(c, x, y, 7.5); c.fillStyle = hair; c.beginPath(); c.arc(x - 0.8, y - 1.4, 7.9, Math.PI * 0.9, Math.PI * 1.95); c.fill(); };

function body(c, night) { // all that never moves, drawn once
  const pane = night ? '#ffdf94' : '#a9e4ea', x0 = LONG_BUS; c.translate(x0, HIGH - 2);
  for (const [x, w, h, f] of [[-236, 30, 17, '#8d5a30'], [-204, 24, 12, '#1fa86a'], [-178, 34, 14, '#c98a3a']]) { box(c, x, -128 - h, w, h + 4, 3, f); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, -128 - h * 0.5, w, 2.4); }   // luggage
  c.fillStyle = '#6f6880'; c.fillRect(-250, -131, 118, 3);
  c.fillStyle = '#1f62bd'; c.beginPath(); c.moveTo(-290, -16); c.lineTo(-290, -116); c.quadraticCurveTo(-290, -129, -276, -129); c.lineTo(-24, -129); c.quadraticCurveTo(-13, -129, -10, -120); c.lineTo(-1, -70); c.lineTo(0, -16); c.fill();
  c.fillStyle = '#fff7e6'; c.beginPath(); c.moveTo(-290, -110); c.lineTo(-290, -116); c.quadraticCurveTo(-290, -129, -276, -129); c.lineTo(-24, -129); c.quadraticCurveTo(-13, -129, -10, -120); c.lineTo(-8.2, -110); c.fill();
  c.fillStyle = '#ffcf24'; c.beginPath(); c.moveTo(-290, -28); c.quadraticCurveTo(-180, -34, -112, -58); c.quadraticCurveTo(-60, -72, -1, -66); c.lineTo(-1, -54); c.quadraticCurveTo(-64, -58, -110, -44); c.quadraticCurveTo(-180, -20, -290, -17); c.fill();
  c.fillStyle = '#e0313a'; c.beginPath(); c.moveTo(-290, -17); c.quadraticCurveTo(-180, -20, -110, -44); c.quadraticCurveTo(-64, -58, -1, -54); c.lineTo(-1, -48); c.quadraticCurveTo(-64, -50, -108, -36); c.quadraticCurveTo(-170, -14, -230, -14); c.lineTo(-290, -14); c.fill();
  for (let i = 0; i < 5; i++) { const x = -280 + i * 40; box(c, x, -104, 35, 30, 4, '#17315e'); box(c, x + 2, -102, 31, 26, 3, pane); if (i !== 1) { c.save(); c.beginPath(); c.rect(x + 2, -102, 31, 26); c.clip(); const hx = x + 13 + (i * 7) % 9; c.fillStyle = ['#f0609e', '#fff', '#1fa86a', '#ff8a1f', '#8a5ad0'][i]; c.beginPath(); c.ellipse(hx, -72, 12, 13, 0, 0, 7); c.fill(); head(c, hx, -89, i === 3 ? '#cfc8da' : '#1d1626', i % 2 ? '#7f482d' : '#9a5b3c'); c.restore(); } }
  box(c, -79, -104, 32, 30, 4, '#17315e'); box(c, -77, -102, 28, 26, 3, '#2b2338');   // the conductor's window, open
  poly(c, '#17315e', [-42, -106], [-13, -106], [-5, -68], [-42, -68]); poly(c, night ? '#ffe9b5' : '#c5f0f2', [-39, -103], [-15.5, -103], [-8.500, -71], [-39, -71]);
  c.font = 'italic 800 25px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = '#17315e'; c.strokeText('SPEED KING', -190, -53); c.fillStyle = '#fff7e6'; c.fillText('SPEED KING', -190, -53);
  for (const x of [-232, -58]) { c.fillStyle = '#17112a'; c.beginPath(); c.arc(x, -15, 22, Math.PI, 0); c.fill(); }
  c.fillStyle = '#17112a'; c.fillRect(-286, -16, 284, 5); box(c, -20, -24, 24, 10, 3, '#d5d9e2'); c.fillStyle = '#8a90a0'; c.fillRect(-18, -18, 21, 2.4); box(c, -292, -24, 12, 10, 3, '#d5d9e2'); box(c, -291, -44, 4, 12, 1, '#ff5a4e');
}
// t: { near (1 far, 0 caught), spin, tick, night, call }. `near` low makes it angrier: lights full on, conductor further out.
export function bus(c, stamp, scale, t) {
  const { night, tick, spin } = t, angry = 1 - t.near, jig = Math.sin(tick * 31) * 0.9;
  c.fillStyle = 'rgba(20,12,35,.28)'; c.beginPath(); c.ellipse(-145, 1, 156, 7, 0, 0, 7); c.fill();
  const beam = c.createLinearGradient(0, 0, 250, 0); beam.addColorStop(0, `rgba(255,240,180,${(night ? 0.5 : 0.16) + angry * 0.3})`); beam.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = beam; c.beginPath(); c.moveTo(-4, -44); c.lineTo(250, -72); c.lineTo(250, 14); c.lineTo(-4, -30); c.fill();
  c.save(); c.translate(0, jig); const o = stamp(LONG_BUS + 6, HIGH, q => body(q, night)); c.drawImage(o, -LONG_BUS, -HIGH + 2, o.width / scale, o.height / scale);
  // driver: dark glasses and a moustache, both hands on the wheel
  c.fillStyle = '#e6eef7'; c.beginPath(); c.moveTo(-37, -71); c.quadraticCurveTo(-36, -85, -28, -85); c.quadraticCurveTo(-19, -84, -18, -71); c.fill(); head(c, -26.5, -92); c.fillStyle = '#17112a'; c.fillRect(-26, -95, 8.5, 3.8); c.beginPath(); c.ellipse(-20.5, -87.500, 4, 1.7, 0.15, 0, 7); c.fill();
  c.strokeStyle = '#9a5b3c'; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-27, -79); c.lineTo(-14, -76); c.stroke(); c.strokeStyle = '#17112a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-15, -81); c.lineTo(-10, -71); c.stroke();
  // conductor, leaning out and waving a fold of notes
  const out = 3 + angry * 9, wave = Math.sin(tick * (5 + angry * 6)) * 0.45; c.fillStyle = '#ff8a1f'; c.beginPath(); c.moveTo(-76, -74); c.quadraticCurveTo(-74, -92, -62 + out * 0.4, -91); c.quadraticCurveTo(-52, -88, -51, -74); c.fill(); head(c, -61 + out, -99, '#1d1626', '#7f482d'); c.fillStyle = '#5b1f1f'; c.beginPath(); c.ellipse(-56 + out, -95.500, 2.4, t.call ? 2.8 : 1.2, 0, 0, 7); c.fill(); c.fillStyle = '#17112a'; dot(c, -56.5 + out, -100.5, 1.1);
  c.save(); c.translate(-54 + out * 0.4, -86); c.rotate(-1.35 + wave); c.strokeStyle = '#7f482d'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(20, 0); c.stroke(); c.fillStyle = '#7fd19a'; c.fillRect(18, -8, 4, 12); c.fillStyle = '#ffd98a'; c.fillRect(22, -7, 3, 11); c.restore();
  // the face: a lamp with a frown over it
  const g = c.createRadialGradient(-8, -38, 2, -8, -38, 26); g.addColorStop(0, `rgba(255,243,190,${0.35 + angry * 0.6})`); g.addColorStop(1, 'rgba(255,243,190,0)'); c.fillStyle = g; dot(c, -8, -38, 26); c.fillStyle = '#d5d9e2'; dot(c, -9, -38, 8.8); c.fillStyle = '#fff3b8'; dot(c, -8.5, -38, 6.6); poly(c, '#17315e', [-23, -49 - angry * 2], [1, -43 + angry * 3], [1, -38 + angry * 3], [-20, -45]);
  c.restore();
  for (const x of [-232, -58]) { c.fillStyle = '#17112a'; dot(c, x, -15, 16.500); c.fillStyle = '#cfc8da'; dot(c, x, -15, 9.500); c.strokeStyle = '#6f6880'; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < 3; i++) { const a = spin + i * Math.PI / 3; c.moveTo(x - Math.cos(a) * 8.5, -15 - Math.sin(a) * 8.5); c.lineTo(x + Math.cos(a) * 8.5, -15 + Math.sin(a) * 8.5); } c.stroke(); c.fillStyle = '#e0313a'; dot(c, x, -15, 3); }
}
export const SHOUTS = ['Yamu yamu!', 'Right, right!', 'Side, side!', 'Po po po!', 'Hari hari, yamu!'];
export function shout(c, x, y, text) {
  c.font = '800 17px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width + 20;
  c.save(); c.translate(x, y); box(c, -w / 2, -14, w, 28, 11, '#fff7e6'); poly(c, '#fff7e6', [-8, 12], [8, 12], [-3, 23]); c.fillStyle = '#2b2338'; c.fillText(text, 0, 1.5); c.restore(); return w;
}
// A sign at the side of the road. `flag` is a colour for somebody's mark; the others are green distance signs.
export function sign(c, { text, flag }, ink) {
  c.font = '800 16px "Baloo Thambi 2", sans-serif'; const w = Math.max(48, c.measureText(text).width + 16); c.fillStyle = ink; c.fillRect(-2, -78, 4, 78);
  box(c, -w / 2, -84, w, 26, 6, '#fff7e6'); box(c, -w / 2 + 2, -82, w - 4, 22, 4.5, flag || '#0f7450'); c.fillStyle = flag === '#ffcf24' ? '#2b2338' : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, -70);
}
