'use strict';
// Springcurl Skies — canvas renderer.
// Sunny platformer: gradient sky, drifting clouds, parallax hills,
// floating grassy platforms, collectible stars, spiky patrol critters,
// Pip the curly-haired kid, goal flag, particles, HUD.
const RENDER = (() => {
  const VW = 960, VH = 540;
  const FX = (typeof window !== 'undefined' ? window.FX : require('./fx.js'));
  let T = 0;
  const CLOUDS = [];
  for (let i = 0; i < 7; i++) CLOUDS.push({ x: (i * 240 + 60) % 1400, y: 40 + (i * 53) % 150, s: 0.7 + (i % 3) * 0.3 });

  function star(ctx, x, y, r, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const a = (i * Math.PI) / pts - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }

  function draw(ctx, s) {
    T += 1 / 60;
    ctx.fillStyle = '#87ceeb'; ctx.fillRect(0, 0, VW, VH);
    if (s.phase === 'title') return drawTitle(ctx, s);
    // end screens draw over world
    const g = s.s, camX = Math.max(0, Math.min(g.W - VW, g.p.x - VW / 2));
    const camY = Math.max(0, Math.min(g.H - VH, g.p.y - VH / 2));

    // ---- sky gradient ----
    const sky = ctx.createLinearGradient(0, 0, 0, VH);
    sky.addColorStop(0, '#5cb3e8'); sky.addColorStop(0.6, '#87ceeb'); sky.addColorStop(1, '#c8ecb0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, VH);
    // sun
    FX.glow(ctx, VW - 130, 80, 90, '#fff9c4', 0.9);
    ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(VW - 130, 80, 34, 0, 7); ctx.fill();
    // clouds (parallax slow)
    for (const c of CLOUDS) {
      const cx = ((c.x - camX * 0.15) % (VW + 300) + VW + 300) % (VW + 300) - 150;
      const cy = c.y - camY * 0.1;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46 * c.s, 16 * c.s, 0, 0, 7);
      ctx.ellipse(cx - 28 * c.s, cy + 5 * c.s, 26 * c.s, 12 * c.s, 0, 0, 7);
      ctx.ellipse(cx + 30 * c.s, cy + 4 * c.s, 30 * c.s, 13 * c.s, 0, 0, 7);
      ctx.fill();
    }
    // parallax hills
    for (let i = 0; i < 8; i++) {
      const hx = ((i * 300 - camX * 0.3) % (VW + 300) + VW + 300) % (VW + 300) - 150;
      const hy = VH - 90 - (i % 3) * 30 - camY * 0.15;
      ctx.fillStyle = i % 2 ? '#9ccc65' : '#aed581';
      ctx.beginPath(); ctx.arc(hx, hy, 110 + (i % 4) * 28, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(hx - 30, hy - 40, 30 + (i % 3) * 10, Math.PI, 0); ctx.fill();
    }
    // far hills layer
    ctx.fillStyle = '#c5e1a5';
    for (let i = 0; i < 6; i++) {
      const hx = ((i * 420 + 100 - camX * 0.18) % (VW + 400) + VW + 400) % (VW + 400) - 200;
      ctx.beginPath(); ctx.arc(hx, VH - 40, 180 + (i % 3) * 40, Math.PI, 0); ctx.fill();
    }

    ctx.save(); ctx.translate(-camX, -camY);
    // platforms: floating islands with grass cap + dirt underside
    for (const pl of g.plats) {
      const isGround = pl.y > g.H * 0.5;
      // dirt body
      const dg = ctx.createLinearGradient(0, pl.y, 0, pl.y + pl.h);
      dg.addColorStop(0, '#a1887f'); dg.addColorStop(1, '#6d4c41');
      ctx.fillStyle = dg;
      ctx.beginPath();
      if (pl.h <= 50) { ctx.rect(pl.x, pl.y, pl.w, pl.h); }
      else {
        // ground strip: rounded top
        ctx.moveTo(pl.x, pl.y + pl.h);
        ctx.lineTo(pl.x, pl.y + 10);
        ctx.quadraticCurveTo(pl.x, pl.y, pl.x + 10, pl.y);
        ctx.lineTo(pl.x + pl.w - 10, pl.y);
        ctx.quadraticCurveTo(pl.x + pl.w, pl.y, pl.x + pl.w, pl.y + 10);
        ctx.lineTo(pl.x + pl.w, pl.y + pl.h);
        ctx.closePath();
      }
      ctx.fill();
      // grass cap
      const gg = ctx.createLinearGradient(0, pl.y, 0, pl.y + 14);
      gg.addColorStop(0, '#7ec850'); gg.addColorStop(1, '#4e9e3a');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.moveTo(pl.x, pl.y + 14);
      ctx.lineTo(pl.x, pl.y + 4);
      ctx.quadraticCurveTo(pl.x, pl.y, pl.x + 6, pl.y);
      ctx.lineTo(pl.x + pl.w - 6, pl.y);
      ctx.quadraticCurveTo(pl.x + pl.w, pl.y, pl.x + pl.w, pl.y + 4);
      ctx.lineTo(pl.x + pl.w, pl.y + 14);
      ctx.closePath(); ctx.fill();
      // grass tufts
      ctx.strokeStyle = '#3d8a2e'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let x = pl.x + 14; x < pl.x + pl.w - 8; x += 26) {
        const sway = Math.sin(T * 2 + x * 0.1) * 2;
        ctx.beginPath(); ctx.moveTo(x, pl.y + 1); ctx.quadraticCurveTo(x + sway, pl.y - 4, x + sway * 1.6, pl.y - 8); ctx.stroke();
      }
      // dirt texture
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let x = pl.x + 30; x < pl.x + pl.w; x += 55) ctx.fillRect(x, pl.y + 20, 3, pl.h - 24);
      // underside shadow for floating platforms
      if (!isGround && pl.h <= 50) {
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath(); ctx.ellipse(pl.x + pl.w / 2, pl.y + pl.h + 6, pl.w * 0.4, 6, 0, 0, 7); ctx.fill();
      }
    }
    // goal flag
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(g.goal.x - 3, g.goal.y - 60, 6, 60);
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 2; ctx.strokeRect(g.goal.x - 5, g.goal.y - 62, 10, 62);
    const wave = Math.sin(T * 5) * 4;
    FX.glow(ctx, g.goal.x + 22, g.goal.y - 45, 22, '#ffd54f', 0.4);
    ctx.fillStyle = '#ffd54f'; ctx.beginPath();
    ctx.moveTo(g.goal.x + 3, g.goal.y - 60); ctx.lineTo(g.goal.x + 40, g.goal.y - 48 + wave * 0.3); ctx.lineTo(g.goal.x + 3, g.goal.y - 36); ctx.fill();
    ctx.fillStyle = '#ff8f00';
    ctx.beginPath(); ctx.arc(g.goal.x + 22, g.goal.y - 48 + wave * 0.3, 5, 0, 7); ctx.fill();
    // stars
    for (const st of g.stars) {
      if (st.got) continue;
      const bob = Math.sin(T * 3 + st.x) * 4;
      const tw = 0.8 + 0.2 * Math.sin(T * 6 + st.x);
      ctx.save(); ctx.translate(st.x, st.y + bob); ctx.scale(tw, tw);
      FX.glow(ctx, 0, 0, 18, '#ffd54f', 0.55);
      ctx.fillStyle = '#ffd54f';
      star(ctx, 0, 0, 11, 5);
      ctx.strokeStyle = '#ff8f00'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#fff59d';
      ctx.beginPath(); ctx.arc(-2, -2, 3, 0, 7); ctx.fill();
      ctx.restore();
    }
    // hazards
    for (const h of g.hz) {
      const hx = h.x - h.w / 2, hy = h.y - h.h / 2;
      if (h.type === 'patrol') {
        // spiky critter: round body, spikes, eyes, waddle
        const wob = Math.sin(T * 8 + h.t) * 2;
        ctx.save(); ctx.translate(h.x, h.y + wob * 0.3);
        // shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath(); ctx.ellipse(0, h.h / 2 - 2, h.w * 0.4, 4, 0, 0, 7); ctx.fill();
        // spikes on top
        ctx.fillStyle = '#b71c1c';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(i * 9 - 4, -h.h / 2 + 6); ctx.lineTo(i * 9, -h.h / 2 - 8); ctx.lineTo(i * 9 + 4, -h.h / 2 + 6); ctx.fill();
        }
        // body
        const bg = ctx.createRadialGradient(-4, -6, 3, 0, 0, h.h / 2);
        bg.addColorStop(0, '#ef5350'); bg.addColorStop(1, '#b71c1c');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(0, 0, h.w / 2 - 2, h.h / 2 - 2, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2; ctx.stroke();
        // face toward dir
        ctx.save(); ctx.scale(h.dir, 1);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(8, -6, 5, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(8, 6, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(10, -6, 2.2, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(10, 6, 2.2, 0, 7); ctx.fill();
        // angry brows
        ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(13, -9); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(4, 12); ctx.lineTo(13, 9); ctx.stroke();
        // mouth
        ctx.beginPath(); ctx.arc(14, 0, 4, -0.6, 0.6); ctx.stroke();
        ctx.restore();
        ctx.restore();
      } else {
        // spike strip: row of triangles on base
        ctx.fillStyle = '#8d6e63'; ctx.fillRect(hx, hy + h.h - 6, h.w, 6);
        ctx.fillStyle = '#eceff1';
        for (let i = 0; i < 4; i++) {
          const sx = hx + i * 10;
          const sg = ctx.createLinearGradient(sx, hy, sx + 5, hy + h.h);
          sg.addColorStop(0, '#eceff1'); sg.addColorStop(1, '#90a4ae');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.moveTo(sx, hy + h.h); ctx.lineTo(sx + 5, hy); ctx.lineTo(sx + 10, hy + h.h); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 1; ctx.stroke();
        }
      }
    }
    // player Pip — big curly hair!
    const p = g.p;
    ctx.save(); ctx.translate(p.x, p.y - DATA.player.h / 2);
    const tilt = p.vy < -50 ? -0.15 : p.vy > 50 ? 0.12 : 0;
    ctx.rotate(tilt * p.face);
    ctx.scale(p.face, 1);
    if (!(p.inv > 0 && ((p.inv * 10) | 0) % 2)) {
      const sq = p.onGround ? 1 : 1.05;
      ctx.scale(1 / sq, sq);
      // legs
      ctx.strokeStyle = '#3949ab'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const lp = p.onGround ? Math.sin(p.anim) * 8 : 4;
      ctx.beginPath(); ctx.moveTo(-6, DATA.player.h / 2 - 16); ctx.lineTo(-8 + lp, DATA.player.h / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, DATA.player.h / 2 - 16); ctx.lineTo(8 - lp, DATA.player.h / 2); ctx.stroke();
      // shoes
      ctx.fillStyle = '#5d4037';
      ctx.beginPath(); ctx.ellipse(-8 + lp, DATA.player.h / 2 - 1, 6, 3.5, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8 - lp, DATA.player.h / 2 - 1, 6, 3.5, 0, 0, 7); ctx.fill();
      // body
      const bg2 = ctx.createLinearGradient(0, -DATA.player.h / 2 + 8, 0, DATA.player.h / 2);
      bg2.addColorStop(0, '#ff8a50'); bg2.addColorStop(1, '#e64a19');
      ctx.fillStyle = bg2; ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-11, -DATA.player.h / 2 + 8, 22, DATA.player.h - 16, 8) : ctx.rect(-11, -DATA.player.h / 2 + 8, 22, DATA.player.h - 16); ctx.fill();
      ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 1.5; ctx.stroke();
      // overalls strap
      ctx.strokeStyle = '#3949ab'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-6, -DATA.player.h / 2 + 12); ctx.lineTo(-4, -DATA.player.h / 2 + 26); ctx.stroke();
      // head
      ctx.fillStyle = '#ffcc9e'; ctx.beginPath(); ctx.arc(2, -DATA.player.h / 2 + 2, 10, 0, 7); ctx.fill();
      // THE CURLS — signature feature
      const curlT = T * 2;
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.5;
        const cx = 2 + Math.cos(a) * 11, cy = -DATA.player.h / 2 - 4 + Math.sin(a) * 11;
        ctx.beginPath();
        ctx.arc(cx + Math.sin(curlT + i) * 1.5, cy + Math.cos(curlT + i * 0.7) * 1.5, 5, 0, 7);
        ctx.stroke();
      }
      // hair mass highlight
      ctx.strokeStyle = '#795548'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i - 1) * 0.6;
        ctx.beginPath(); ctx.arc(2 + Math.cos(a) * 12, -DATA.player.h / 2 - 3 + Math.sin(a) * 12, 4, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.arc(2, -DATA.player.h / 2 - 4, 8, Math.PI, 0); ctx.fill();
      // eye
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(6, -DATA.player.h / 2, 1.8, 0, 7); ctx.fill();
      // smile
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(6, -DATA.player.h / 2 + 4, 3, 0.3, Math.PI - 0.6); ctx.stroke();
      // arm
      ctx.strokeStyle = '#ff7043'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      const armSw = p.onGround ? Math.sin(p.anim) * 4 : -6;
      ctx.beginPath(); ctx.moveTo(0, -DATA.player.h / 2 + 14); ctx.lineTo(14, -DATA.player.h / 2 + 22 + armSw * 0.4); ctx.stroke();
    }
    ctx.restore();
    // particles
    for (const pt of g.parts) {
      ctx.globalAlpha = Math.min(1, pt.t * 2);
      FX.glow(ctx, pt.x - camX, pt.y - camY, (pt.r || 3) * 2.5, pt.color, 0.5);
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x - camX, pt.y - camY, pt.r || 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.restore();
    // HUD
    FX.panel(ctx, 8, VH - 52, VW - 16, 44, { radius: 12, fill: 'rgba(20,30,20,0.55)', border: 'rgba(255,255,255,0.2)' });
    for (let i = 0; i < s.lives; i++) {
      FX.glow(ctx, 24 + i * 24, VH - 30, 12, '#ef5350', 0.6);
      ctx.fillStyle = '#ef5350'; ctx.beginPath(); ctx.arc(24 + i * 24, VH - 30, 8, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(21 + i * 24, VH - 33, 2.5, 0, 7); ctx.fill();
    }
    FX.text(ctx, `★ ${s.stars}  SCORE ${s.score}`, 108, VH - 30, 15, '#ffd54f', { align: 'left', bold: true });
    FX.text(ctx, `${DATA.levels[s.level].name}  (${s.level + 1}/3)`, VW / 2, VH - 30, 14, '#e8f5e9', { bold: true });
    FX.text(ctx, '←→ move · ↑/Space jump', VW - 14, VH - 30, 12, 'rgba(255,255,255,0.75)', { align: 'right' });
    if (s.msgT > 0 && s.phase === 'play') {
      FX.panel(ctx, VW / 2 - 190, VH / 2 - 40, 380, 44, { radius: 12, fill: 'rgba(255,255,255,0.92)', border: '#ff7043' });
      FX.text(ctx, s.msg, VW / 2, VH - 18, 20, '#333', { bold: true });
    }
    if (['over','win','levelclear'].includes(s.phase)) drawEnd(ctx, s);
    FX.vignette(ctx, VW, VH, 0.25);
  }
  function drawTitle(ctx, s) {
    // bright sky backdrop
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#4aa3e0'); g.addColorStop(0.7, '#87ceeb'); g.addColorStop(1, '#d4f0b0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    FX.glow(ctx, VW / 2 - 220, 90, 80, '#fff9c4', 0.9);
    ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(VW / 2 - 220, 90, 32, 0, 7); ctx.fill();
    for (const c of CLOUDS.slice(0, 5)) {
      const cx = c.x % (VW + 200) - 100, cy = c.y + 40;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46 * c.s, 16 * c.s, 0, 0, 7);
      ctx.ellipse(cx - 28 * c.s, cy + 5 * c.s, 26 * c.s, 12 * c.s, 0, 0, 7);
      ctx.ellipse(cx + 30 * c.s, cy + 4 * c.s, 30 * c.s, 13 * c.s, 0, 0, 7);
      ctx.fill();
    }
    // hills
    ctx.fillStyle = '#aed581';
    ctx.beginPath(); ctx.arc(VW / 2 - 200, VH - 60, 170, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(VW / 2 + 240, VH - 40, 210, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#9ccc65';
    ctx.beginPath(); ctx.arc(VW / 2 + 60, VH - 30, 150, Math.PI, 0); ctx.fill();
    // mini Pip
    ctx.save(); ctx.translate(VW / 2, VH / 2 + 120); ctx.scale(1.6, 1.6);
    ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-11, -20, 22, 36, 8) : ctx.rect(-11, -20, 22, 36); ctx.fill();
    ctx.fillStyle = '#ffcc9e'; ctx.beginPath(); ctx.arc(2, -26, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; ctx.beginPath(); ctx.arc(2 + Math.cos(a) * 11, -30 + Math.sin(a) * 11, 5, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.arc(2, -30, 8, Math.PI, 0); ctx.fill();
    ctx.restore();
    FX.text(ctx, "SPRINGCURL SKIES", VW / 2, VH / 2 - 130, 52, '#33691e', { bold: true, stroke: true, strokeColor: 'rgba(255,255,255,0.7)' });
    FX.text(ctx, '— a curly-haired kid, three worlds, one flag —', VW / 2, VH / 2 - 96, 18, '#5d4037', { bold: true });
    FX.text(ctx, 'Leap for the stars', VW / 2, VH / 2 - 56, 16, '#37474f');
    FX.text(ctx, 'Collect stars, dodge hazards, reach the flag!', VW / 2, VH / 2 - 34, 14, '#546e7a');
    FX.text(ctx, '← → move · ↑ / SPACE jump', VW / 2, VH / 2 - 4, 15, '#b71c1c', { bold: true });
    FX.text(ctx, '— PRESS ENTER —', VW / 2, VH / 2 + 40, 20, '#1565c0', { bold: true });
    FX.vignette(ctx, VW, VH, 0.2);
  }
  function drawEnd(ctx, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VW, VH);
    FX.panel(ctx, VW / 2 - 260, VH / 2 - 110, 520, 220, { radius: 20, fill: 'rgba(255,255,255,0.95)', border: s.phase === 'win' ? '#ffd54f' : '#ef5350' });
    FX.text(ctx, s.phase === 'win' ? 'ADVENTURE COMPLETE!' : s.phase === 'levelclear' ? 'LEVEL CLEAR!' : 'GAME OVER', VW / 2, VH / 2 - 62, 38, s.phase === 'win' ? '#ff8f00' : s.phase === 'levelclear' ? '#43a047' : '#e53935', { bold: true });
    FX.text(ctx, `SCORE ${s.score} — STARS ${s.stars}`, VW / 2, VH / 2 - 8, 19, '#333');
    FX.text(ctx, s.phase === 'win' ? 'Pip reaches the flag!' : s.phase === 'levelclear' ? 'Onward, curly-haired hero!' : 'The meadow waits…', VW / 2, VH / 2 + 28, 13, '#666');
    FX.text(ctx, 'ENTER — title', VW / 2, VH / 2 + 66, 15, '#1565c0', { bold: true });
  }
  return { draw, VW, VH };
})();
if (typeof module !== 'undefined') module.exports = RENDER;
