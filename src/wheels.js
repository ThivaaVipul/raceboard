// Two wheels: type cleanly for a while and your tuk tips up on its side. The rules and the balance, no page code in here.
export const START = 20;               // clean letters before it goes up
export const TOP = 40 * Math.PI / 180, FIRST = 15 * Math.PI / 180;   // as high as it ever leans, and where it starts
export const WIDE = 46;                // from the left wheels to the right ones, in tuk units

// How far it leans after so many clean letters in a row. It climbs quickly at first and never tips over.
export const leanFor = (streak, top = TOP) => streak < START ? 0 : FIRST * Math.min(1, top / TOP) + (top - FIRST * Math.min(1, top / TOP)) * (1 - Math.exp(-(streak - START) / 34));

// a: the lean now, v: how fast it changes. letters: how long this ride is, best: the longest one of this race.
export const createRide = () => ({ up: false, letters: 0, best: 0, rides: 0, a: 0, v: 0, t: 0, passed: false });
export function typed(ride, streak) { // after every right letter; true at the moment it goes up
  if (streak < START) return false;
  const now = !ride.up; if (now) { ride.up = true; ride.rides++; ride.passed = false; }
  ride.letters = streak - START; ride.best = Math.max(ride.best, ride.letters); return now;
}
export function drop(ride) { const n = ride.up ? ride.letters : 0; ride.up = false; ride.letters = 0; return n; }   // a slip, or the end

// One moment of balance. Going up it swings past its mark and settles; coming down it falls, and bounces on its springs.
// `gently` lets it down softly after the finish. Gives back how hard the wheels hit the road, 0 for not at all.
export function balance(ride, streak, dt, { top = TOP, gently = false, calm = false } = {}) {
  ride.t += dt; const to = ride.up ? leanFor(streak, top) : 0;
  if (calm) { ride.a += (to - ride.a) * (1 - Math.exp(-dt * 9)); if (!to && ride.a < 0.01) ride.a = 0; ride.v = 0; return 0; }
  if (ride.up) { ride.v += ((to - ride.a) * 74 - ride.v * 8.6) * dt; ride.a = Math.max(0, ride.a + ride.v * dt); return 0; }
  if (!ride.a && !ride.v) return 0;
  if (gently) { ride.v = 0; ride.a -= ride.a * Math.min(1, dt * 5) + 0.05 * dt; if (ride.a <= 0) ride.a = 0; return 0; }
  ride.v -= 9.5 * dt; ride.a += ride.v * dt; if (ride.a > 0) return 0;
  const hit = -ride.v; ride.a = 0; ride.v = hit > 1 ? hit * 0.36 : 0; return hit > 0.5 ? Math.min(1, hit / 3.4) : 0;
}
export const lean = (ride, calm) => ride.a <= 0.02 || calm ? ride.a : ride.a + (Math.sin(ride.t * 2.7) * 0.022 + Math.sin(ride.t * 6.1) * 0.009) * Math.min(1, ride.a / FIRST);   // nobody holds it quite still

// ---- where things go when the tuk leans away from you. The road is touched by the far back wheel and by the front one, which
// stands in the middle. x and y as on a level tuk, z from 0 at the far side to WIDE at the near one. Gives back the new y.
const BACK = -34, NOSE = 43, HALF = 0.62;   // HALF: how much of the near side's lift the nose shares; less looks like braking
export const liftAt = (x, z) => z * (1 - (1 - HALF) * (x - BACK) / (NOSE - BACK));
export const rise = (a, x, y, z = WIDE) => Math.cos(a) * y - Math.sin(a) * liftAt(x, z);
export function near(a) { const sn = Math.sin(a), k = Math.cos(a), slope = sn * WIDE * (1 - HALF) / (NOSE - BACK); return [1, slope, 0, k, 0, -sn * WIDE - slope * BACK]; }   // the near side as a canvas transform

export function firstWheels(saved) { const w = saved.wheels || {}; saved.wheels = { best: Math.max(0, Math.floor(w.best) || 0), rides: Math.max(0, Math.floor(w.rides) || 0) }; }
export function keepRide(saved, ride) { // what this race adds: null, or how long and whether nobody went further
  if (!ride?.rides) return null; const before = saved.wheels.best, best = ride.best > before;
  saved.wheels.rides += ride.rides; if (best) saved.wheels.best = ride.best; ride.rides = 0; return { letters: ride.best, before, best };
}
