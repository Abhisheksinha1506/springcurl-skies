'use strict';
const SIM = (() => {
  const T = DATA.tile;
  function create() { return { phase: 'title', level: 0, score: 0, stars: 0, lives: 3, time: 0, s: null, msg: '', msgT: 0 }; }
  function loadLevel(s) {
    const lv = DATA.levels[s.level];
    const plats = lv.platforms.map(([x, y, w, h]) => ({ x: x * T, y: y * T, w: w * T, h: (h || 1) * T }));
    const stars = lv.stars.map(([x, y]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T, got: false }));
    const hz = lv.hazards.map(([type, x, y, dir]) => {
      const d = DATA.hazardTypes[type];
      const r = { type, dir, x: (x + 0.5) * T, y: (y + 0.5) * T, w: d.w, h: d.h, speed: d.speed, color: d.color, minX: 0, maxX: 0, t: Math.random() * 6 };
      // patrol bounds: platforms whose top is near the hazard's feet
      const feet = y * T + T * 0.5 + d.h / 2;
      let min = x * T, max = x * T, found = false;
      for (const p of plats) if (Math.abs(p.y - feet) < d.h + 24) { min = Math.min(min, p.x + 10); max = Math.max(max, p.x + p.w - 10); found = true; }
      if (!found) { min = T; max = lv.w * T - T; }
      r.minX = min + d.w / 2; r.maxX = max - d.w / 2;
      return r;
    });
    const goal = { x: (lv.goal[0] + 0.5) * T, y: (lv.goal[1] + 0.5) * T - 20 };
    // spawn: above first platform
    const ground = plats.find(p => p.y > lv.h * T * 0.5) || plats[plats.length - 1];
    const p = { x: (2.5) * T, y: ground.y - DATA.player.h - 2, vx: 0, vy: 0, onGround: false, face: 1, coyote: 0, inv: 0, anim: 0 };
    s.s = { W: lv.w * T, H: lv.h * T, plats, stars, hz, goal, p, parts: [], dead: false };
    s.phase = 'play'; s.msg = lv.name; s.msgT = 2;
  }
  function start(s) { s.level = 0; s.score = 0; s.stars = 0; s.lives = 3; loadLevel(s); }
  function toast(s, m) { s.msg = m; s.msgT = 1.6; }
  function burst(s, x, y, color, n) {
    for (let i = 0; i < n; i++) s.s.parts.push({ x, y, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 180, t: 0.5, color });
  }
  function hurt(s) {
    const g = s.s;
    if (g.p.inv > 0) return;
    s.lives--; g.p.inv = 1.4; burst(s, g.p.x, g.p.y - 20, '#ef5350', 10);
    g.p.vy = -320; g.p.vx = -g.p.face * 200;
    if (s.lives <= 0) { s.phase = 'over'; g.dead = true; toast(s, 'GAME OVER'); }
    else toast(s, 'OUCH!');
  }
  function respawn(s) {
    const g = s.s, lv = DATA.levels[s.level];
    const ground = g.plats.find(p => p.y > lv.h * T * 0.5) || g.plats[g.plats.length - 1];
    g.p.x = 2.5 * T; g.p.y = ground.y - DATA.player.h - 2; g.p.vx = 0; g.p.vy = 0; g.p.inv = 1.5;
  }
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function step(s, inp, dt) {
    s.time += dt;
    if (s.msgT > 0 && s.msgT < 900) s.msgT -= dt;
    if (s.phase === 'title') return;
    if (s.phase === 'over' || s.phase === 'win') return;
    if (s.phase === 'levelclear') { s.level++; if (s.level >= DATA.levels.length) { s.phase = 'win'; toast(s, 'ALL ADVENTURES COMPLETE!'); return; } loadLevel(s); return; }
    const g = s.s, p = g.p, P = DATA.player;
    if (p.inv > 0) p.inv -= dt;
    if (p.coyote > 0) p.coyote -= dt;
    // horizontal
    const mv = ((inp.r ? 1 : 0) - (inp.l ? 1 : 0));
    p.vx += (mv * P.speed - p.vx) * Math.min(1, 14 * dt);
    if (mv) { p.face = mv; p.anim += dt * 12; } else p.anim = 0;
    // jump
    if ((inp.jump) && (p.onGround || p.coyote > 0)) { p.vy = P.jumpV; p.onGround = false; p.coyote = 0; }
    p.vy += P.g * dt; p.vy = Math.min(p.vy, 900);
    // integrate X then resolve
    p.x += p.vx * dt;
    for (const pl of g.plats) {
      if (overlap({ x: p.x - P.w / 2, y: p.y, w: P.w, h: P.h }, pl)) {
        if (p.vx > 0) p.x = pl.x - P.w / 2; else if (p.vx < 0) p.x = pl.x + pl.w + P.w / 2;
        p.vx = 0;
      }
    }
    p.x = Math.max(P.w / 2, Math.min(g.W - P.w / 2, p.x));
    // integrate Y
    const wasAir = !p.onGround;
    p.y += p.vy * dt;
    p.onGround = false;
    for (const pl of g.plats) {
      if (overlap({ x: p.x - P.w / 2, y: p.y, w: P.w, h: P.h }, pl)) {
        if (p.vy > 0) { p.y = pl.y - P.h; p.vy = 0; p.onGround = true; if (wasAir && p.vy === 0) p.coyote = DATA.player.coyote; }
        else if (p.vy < 0) { p.y = pl.y + pl.h; p.vy = 0; }
      }
    }
    // fell off world
    if (p.y > g.H + 40) { s.lives--; if (s.lives <= 0) { s.phase = 'over'; g.dead = true; toast(s, 'GAME OVER'); return; } respawn(s); toast(s, 'WATCH THE CLIFFS!'); }
    // hazards
    for (const h of g.hz) {
      if (h.type === 'patrol') {
        h.t += dt;
        h.x += h.dir * h.speed * dt;
        if (h.x - h.w / 2 < h.minX) { h.x = h.minX + h.w / 2; h.dir = 1; }
        if (h.x + h.w / 2 > h.maxX) { h.x = h.maxX - h.w / 2; h.dir = -1; }
      }
      if (overlap({ x: p.x - P.w / 2 + 4, y: p.y + 4, w: P.w - 8, h: P.h - 6 }, { x: h.x - h.w / 2, y: h.y - h.h / 2, w: h.w, h: h.h })) hurt(s);
    }
    // stars
    for (const st of g.stars) {
      if (st.got) continue;
      if (Math.hypot(st.x - p.x, st.y - (p.y - P.h / 2)) < 30) {
        st.got = true; s.stars++; s.score += 50; burst(s, st.x, st.y, '#ffd54f', 6);
      }
    }
    // goal
    if (Math.hypot(g.goal.x - p.x, g.goal.y - (p.y - P.h / 2)) < 42) {
      s.score += 300 + s.stars * 10;
      s.phase = 'levelclear'; toast(s, 'LEVEL CLEAR!');
    }
    for (const pt of g.parts) { pt.t -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 700 * dt; }
    g.parts = g.parts.filter(q => q.t > 0);
  }
  return { create, start, step, loadLevel };
})();
if (typeof module !== 'undefined') module.exports = SIM;
