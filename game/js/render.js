'use strict';
const RENDER = (() => {
  const VW = 960, VH = 540;
  function draw(ctx, s) {
    ctx.fillStyle = '#87ceeb'; ctx.fillRect(0, 0, VW, VH);
    if (s.phase === 'title') return drawTitle(ctx, s);
    // end screens draw over world
    const g = s.s, camX = Math.max(0, Math.min(g.W - VW, g.p.x - VW / 2));
    const camY = Math.max(0, Math.min(g.H - VH, g.p.y - VH / 2));
    // parallax hills
    ctx.fillStyle = '#aed581';
    for (let i = 0; i < 8; i++) {
      const hx = ((i * 300 - camX * 0.3) % (VW + 300) + VW + 300) % (VW + 300) - 150;
      ctx.beginPath(); ctx.arc(hx, VH - 120 - (i % 3) * 30, 120 + (i % 4) * 30, Math.PI, 0); ctx.fill();
    }
    ctx.save(); ctx.translate(-camX, -camY);
    // platforms
    for (const pl of g.plats) {
      ctx.fillStyle = '#8d6e63'; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#66bb6a'; ctx.fillRect(pl.x, pl.y, pl.w, 8);
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      for (let x = pl.x + 20; x < pl.x + pl.w; x += 40) ctx.fillRect(x, pl.y + 14, 3, pl.h - 14);
    }
    // goal flag
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(g.goal.x - 3, g.goal.y - 60, 6, 60);
    ctx.fillStyle = '#ffd54f'; ctx.beginPath();
    ctx.moveTo(g.goal.x + 3, g.goal.y - 60); ctx.lineTo(g.goal.x + 40, g.goal.y - 48); ctx.lineTo(g.goal.x + 3, g.goal.y - 36); ctx.fill();
    // stars
    for (const st of g.stars) {
      if (st.got) continue;
      const bob = Math.sin(s.time * 3 + st.x) * 4;
      ctx.fillStyle = '#ffd54f';
      star(ctx, st.x, st.y + bob, 10, 5);
      ctx.strokeStyle = '#ff8f00'; ctx.lineWidth = 1.5; star(ctx, st.x, st.y + bob, 10, 5); ctx.stroke();
    }
    // hazards
    for (const h of g.hz) {
      const hx = h.x - h.w / 2, hy = h.y - h.h / 2;
      if (h.type === 'patrol') {
        ctx.fillStyle = h.color; ctx.beginPath(); ctx.arc(h.x, h.y, h.h / 2 - 2, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(h.x + h.dir * 6, h.y - 4, 3, 0, 7); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(h.x + h.dir * 7, h.y - 4, 1.5, 0, 7); ctx.fill();
        // spikes on top
        ctx.fillStyle = '#b71c1c';
        for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(h.x + i * 8 - 4, hy); ctx.lineTo(h.x + i * 8, hy - 10); ctx.lineTo(h.x + i * 8 + 4, hy); ctx.fill(); }
      } else {
        ctx.fillStyle = h.color;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(hx + i * 10, hy + h.h); ctx.lineTo(hx + i * 10 + 5, hy); ctx.lineTo(hx + i * 10 + 10, hy + h.h); ctx.fill(); }
      }
    }
    // player Pip — big curly hair!
    const p = g.p;
    ctx.save(); ctx.translate(p.x, p.y - DATA.player.h / 2); ctx.scale(p.face, 1);
    if (!(p.inv > 0 && ((p.inv * 10) | 0) % 2)) {
      // legs
      ctx.strokeStyle = '#3949ab'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const lp = p.onGround ? Math.sin(p.anim) * 8 : 4;
      ctx.beginPath(); ctx.moveTo(-6, DATA.player.h / 2 - 16); ctx.lineTo(-8 + lp, DATA.player.h / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, DATA.player.h / 2 - 16); ctx.lineTo(8 - lp, DATA.player.h / 2); ctx.stroke();
      // body
      ctx.fillStyle = '#ff7043'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-11, -DATA.player.h / 2 + 8, 22, DATA.player.h - 16, 8) : ctx.rect(-11, -DATA.player.h / 2 + 8, 22, DATA.player.h - 16); ctx.fill();
      // head
      ctx.fillStyle = '#ffcc9e'; ctx.beginPath(); ctx.arc(2, -DATA.player.h / 2 + 2, 10, 0, 7); ctx.fill();
      // THE CURLS — signature feature
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.5;
        ctx.beginPath(); ctx.arc(2 + Math.cos(a) * 11, -DATA.player.h / 2 - 4 + Math.sin(a) * 11, 5, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.arc(2, -DATA.player.h / 2 - 4, 8, Math.PI, 0); ctx.fill();
      // eye
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(6, -DATA.player.h / 2, 1.8, 0, 7); ctx.fill();
      // arm
      ctx.strokeStyle = '#ff7043'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -DATA.player.h / 2 + 14); ctx.lineTo(14, -DATA.player.h / 2 + 22); ctx.stroke();
    }
    ctx.restore();
    // particles
    for (const pt of g.parts) { ctx.globalAlpha = Math.min(1, pt.t * 2); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x - camX, pt.y - camY, pt.r || 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, VH - 44, VW, 44);
    ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left';
    for (let i = 0; i < s.lives; i++) { ctx.fillStyle = '#ef5350'; ctx.beginPath(); ctx.arc(20 + i * 22, VH - 22, 8, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd54f'; ctx.fillText(`★ ${s.stars}  SCORE ${s.score}`, 100, VH - 18);
    ctx.fillStyle = '#7ec8e3'; ctx.textAlign = 'center';
    ctx.fillText(`${DATA.levels[s.level].name}  (${s.level + 1}/3)`, VW / 2, VH - 18);
    ctx.fillStyle = '#aaa'; ctx.textAlign = 'right';
    ctx.fillText('←→ move · ↑/Space jump', VW - 12, VH - 18);
    if (s.msgT > 0 && s.phase === 'play') { ctx.fillStyle = '#fff'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center'; ctx.fillText(s.msg, VW / 2, VH / 2 - 30); }
    if (['over','win','levelclear'].includes(s.phase)) drawEnd(ctx, s);
  }
  function star(ctx, x, y, r, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const a = (i * Math.PI) / pts - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  function drawTitle(ctx, s) {
    ctx.fillStyle = '#87ceeb'; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#aed581'; ctx.beginPath(); ctx.arc(VW / 2 - 200, VH - 80, 160, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(VW / 2 + 240, VH - 60, 200, Math.PI, 0); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5d4037'; ctx.font = 'bold 46px monospace';
    ctx.fillText("SPRINGCURL SKIES", VW / 2, VH / 2 - 80);
    ctx.fillStyle = '#33691e'; ctx.font = 'bold 18px monospace';
    ctx.fillText('— a curly-haired kid, three worlds, one flag —', VW / 2, VH / 2 - 48);
    ctx.fillStyle = '#444'; ctx.font = '14px monospace';
    ctx.fillText('Leap for the stars', VW / 2, VH / 2 - 10);
    ctx.fillText('Collect stars, dodge hazards, reach the flag!', VW / 2, VH / 2 + 16);
    ctx.fillStyle = '#b71c1c'; ctx.font = 'bold 18px monospace';
    ctx.fillText('← → move · ↑ / SPACE jump', VW / 2, VH / 2 + 56);
    ctx.fillStyle = '#1565c0'; ctx.font = 'bold 20px monospace';
    ctx.fillText('— PRESS ENTER —', VW / 2, VH / 2 + 110);
  }
  function drawEnd(ctx, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = 'center';
    ctx.fillStyle = s.phase === 'win' ? '#ffd54f' : '#ef5350';
    ctx.font = 'bold 38px monospace';
    ctx.fillText(s.phase === 'win' ? 'ADVENTURE COMPLETE!' : s.phase === 'levelclear' ? 'LEVEL CLEAR!' : 'GAME OVER', VW / 2, VH / 2 - 30);
    ctx.fillStyle = '#fff'; ctx.font = '18px monospace';
    ctx.fillText(`SCORE ${s.score} — STARS ${s.stars}`, VW / 2, VH / 2 + 12);
    ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 16px monospace';
    ctx.fillText('ENTER — title', VW / 2, VH / 2 + 58);
  }
  return { draw, VW, VH };
})();
