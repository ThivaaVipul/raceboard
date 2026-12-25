// Which festival it is today. No page code in here, so all of it can be tested in Node. Vesak, Deepavali and Eid follow the
// moon, so their days are worked out from it. Each festival lasts a few days, because the official day can be one off.
const DAY = 864e5, SRI_LANKA = 5.5 * 36e5;
export const FESTIVALS = {
  christmas: { name: 'Christmas', hello: 'Merry Christmas!', all: 'Merry Christmas!\nஇனிய நத்தார் வாழ்த்துகள்!\nසුබ නත්තලක් වේවා!' },
  newyear: { name: 'New Year', hello: 'Happy New Year!', all: 'Happy New Year!\nஇனிய புத்தாண்டு வாழ்த்துகள்!\nසුබ නව වසරක් වේවා!' },
  pongal: { name: 'Thai Pongal', hello: 'Happy Thai Pongal!', all: 'Happy Thai Pongal!\nபொங்கலோ பொங்கல்!\nසුබ තෛපොංගල් දිනයක් වේවා!' },
  april: { name: 'Sinhala and Tamil New Year', hello: 'Happy April New Year!', all: 'Happy New Year!\nஇனிய புத்தாண்டு வாழ்த்துகள்!\nසුබ අලුත් අවුරුද්දක් වේවා!' },
  vesak: { name: 'Vesak', hello: 'Happy Vesak!', all: 'Happy Vesak!\nஇனிய வெசாக் வாழ்த்துகள்!\nසුබ වෙසක් මංගල්‍යයක් වේවා!' },
  deepavali: { name: 'Deepavali', hello: 'Happy Deepavali!', all: 'Happy Deepavali!\nஇனிய தீபாவளி வாழ்த்துகள்!\nසුබ දීපාවලියක් වේවා!' },
  eid: { name: 'Eid', hello: 'Eid Mubarak!', all: 'Eid Mubarak!\nஈத் முபாரக்!\nඊද් මුබාරක්!' },
};
// The time of a new moon, or a full one half a step later, counted from January 2000. After Jean Meeus, right to some minutes.
export function moon(k) {
  const T = k / 1236.85, full = k % 1 !== 0, rad = Math.PI / 180, M = (2.5534 + 29.1053567 * k) * rad, N = (201.5643 + 385.81693528 * k) * rad, F = (160.7108 + 390.67050284 * k) * rad;
  const day = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - (full ? 0.40614 : 0.4072) * Math.sin(N) + (full ? 0.17302 : 0.17241) * Math.sin(M) + 0.0161 * Math.sin(2 * N) + 0.0104 * Math.sin(2 * F) + 0.0074 * Math.sin(N - M) - 0.0051 * Math.sin(N + M);
  return (day - 2440587.5) * DAY;
}
const at = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / DAY), dayOf = ms => Math.floor((ms + SRI_LANKA) / DAY);
function moonAfter(day, half) { // the first new (0) or full (0.5) moon on this day or later
  let k = Math.floor((day * DAY - moon(0)) / (29.530588861 * DAY)) - 1 + half; while (dayOf(moon(k)) < day) k++; return dayOf(moon(k));
}
const EID = 336;   // the new moon before Eid in March 2027. Twelve moons later it is Eid again.
export function daysOf(y) { // first and last day of every festival in a year
  const vesak = moonAfter(at(y, 4, 29), 0.5), dark = moonAfter(at(y, 10, 17), 0), list = [];
  for (let k = EID + 12 * Math.floor((y - 2027) * 1.0307 - 1); ; k += 12) { const n = dayOf(moon(k)); if (n >= at(y + 1, 1, 1)) break; if (n + 3 >= at(y, 1, 1)) list.push(['eid', n + 1, n + 3]); }
  return [...list, ['vesak', vesak - 3, vesak + 2], ['deepavali', dark - 3, dark + 1], ['newyear', at(y, 1, 1), at(y, 1, 2)], ['pongal', at(y, 1, 12), at(y, 1, 16)], ['april', at(y, 4, 10), at(y, 4, 15)], ['christmas', at(y, 12, 18), at(y, 12, 28)], ['newyear', at(y, 12, 30), at(y, 12, 31)]];
}
export function festivalOn(date) { // { id, year } or null
  const y = date.getFullYear(), day = at(y, date.getMonth() + 1, date.getDate()), hit = daysOf(y).find(([, a, b]) => day >= a && day <= b);
  return hit ? { id: hit[0], year: hit[0] === 'newyear' && date.getMonth() ? y + 1 : y } : null;
}
