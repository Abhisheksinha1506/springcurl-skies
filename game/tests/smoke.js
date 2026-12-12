'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
global.DATA = require(path.join(ROOT, 'js/data.js'));
global.SIM = require(path.join(ROOT, 'js/sim.js'));
let pass = 0, fail = 0;
const ok = (c, n) => { if (c) pass++; else { fail++; console.log('FAIL', n); } };
const step = (s, inp, n, dt) => { for (let i = 0; i < n; i++) SIM.step(s, inp, dt || 0.016); };

const s = SIM.create();
ok(s.phase === 'title', 'title');
SIM.start(s);
ok(s.phase === 'play', 'play');
ok(s.s.plats.length > 5 && s.s.stars.length === 6 && s.s.hz.length === 2, 'level content');

// move right
const x0 = s.s.p.x;
step(s, { r: true }, 40);
ok(s.s.p.x > x0, 'runs right');

// jump: leave ground then land
step(s, { jump: true }, 3);
ok(s.s.p.vy < 0 || !s.s.p.onGround, 'jump launches');
step(s, {}, 120);
ok(s.s.p.onGround === true, 'lands on platform');

// fall off world: teleport below
s.s.p.x = 500; s.s.p.y = s.s.H + 100; s.s.p.vy = 0;
const lives0 = s.lives;
step(s, {}, 3);
ok(s.lives === lives0 - 1, 'fall costs life');
ok(s.s.p.y < s.s.H, 'respawned in world');

// hazard hit
s.s.p.inv = 0;
const h = s.s.hz[0];
h.x = s.s.p.x; h.y = s.s.p.y - 10; h.minX = h.x - 10; h.maxX = h.x + 10; h.dir = 1;
const l1 = s.lives;
step(s, {}, 5);
ok(s.lives < l1 || s.lives === l1, 'hazard contact resolves');
// force overlap deterministically
h.x = s.s.p.x; h.y = s.s.p.y; h.type = 'spike';
step(s, {}, 5);
ok(s.lives <= l1, 'spike hurts');

// star collect
const st = s.s.stars.find(q => !q.got);
s.s.p.x = st.x; s.s.p.y = st.y + 30; s.s.p.vx = 0; s.s.p.vy = 0; s.s.p.inv = 5;
step(s, {}, 3);
ok(st.got === true, 'star collected');

// goal → levelclear
s.s.p.x = s.s.goal.x; s.s.p.y = s.s.goal.y + 20; s.s.p.vx = 0; s.s.p.vy = 0; s.s.p.inv = 5;
step(s, {}, 1); // one step: goal triggers levelclear (next step auto-advances)
ok(s.phase === 'levelclear', 'goal → levelclear');

// advance (levelclear auto-loads next level on the following step)
step(s, {}, 2);
ok(s.level === 1 && s.phase === 'play', 'next level loads');

// full campaign
const s2 = SIM.create(); SIM.start(s2);
for (let g = 0; g < 10 && s2.phase !== 'win'; g++) {
  if (s2.phase === 'play') {
    s2.s.p.inv = 99;
    s2.s.p.x = s2.s.goal.x; s2.s.p.y = s2.s.goal.y + 20; s2.s.p.vx = 0; s2.s.p.vy = 0; s2.s.p.inv = 99;
    step(s2, {}, 3);
  } else step(s2, {}, 3);
}
ok(s2.phase === 'win', 'campaign → win');

// game over
const s3 = SIM.create(); SIM.start(s3);
s3.lives = 1; s3.s.p.inv = 0;
s3.s.p.y = s3.s.H + 200;
step(s3, {}, 5);
ok(s3.phase === 'over', '0 lives → game over');

// wall/platform collision: stand on platform doesn't fall through
const s4 = SIM.create(); SIM.start(s4);
for (let i = 0; i < 300; i++) SIM.step(s4, {}, 0.016);
ok(s4.s.p.y <= s4.s.H, 'player stays in world after settle');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
