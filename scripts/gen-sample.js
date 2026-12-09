// Generates app/sample-session.json: a 30-second sample recording of 10 players.
const fs = require('fs');
const NAMES = ['Nova','Blitz','Raven','Pixel','Juno','Onyx','Comet','Zephyr','Echo','Frost'];
const WEAPONS = ['Blaster','SMG','Rail','Launcher','Sniper','Bow'];
const FPS = 20, DUR = 30;
const frames = [];
let s = 42;
const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const movers = NAMES.map((n, i) => ({
  name: n, team: i % 2 ? 'Bravo' : 'Alpha', weapon: WEAPONS[i % WEAPONS.length],
  hx: (rnd() - 0.5) * 60, hz: (rnd() - 0.5) * 60, spd: 3 + rnd() * 4, ph: rnd() * 6.28,
  hp: 55 + Math.floor(rnd() * 45), hpDrift: rnd() < 0.5 ? -0.02 : 0.015
}));
for (let f = 0; f < FPS * DUR; f++) {
  const t = f / FPS;
  frames.push({ t: +t.toFixed(2), players: movers.map(m => {
    const x = Math.max(-42, Math.min(42, m.hx + Math.sin(t * 0.21 * m.spd / 4 + m.ph) * 26));
    const z = Math.max(-42, Math.min(42, m.hz + Math.cos(t * 0.17 * m.spd / 4 + m.ph * 1.3) * 26));
    m.hp = Math.max(10, Math.min(100, m.hp + m.hpDrift));
    return { name: m.name, team: m.team, weapon: m.weapon, x: +x.toFixed(2), z: +z.toFixed(2), hp: Math.round(m.hp) };
  })});
}
fs.mkdirSync('app', { recursive: true });
fs.writeFileSync('app/sample-session.json', JSON.stringify({ fps: FPS, source: 'sample', frames }));
console.log('app/sample-session.json written');
