// 生成アート：悟性（格子）× 構想力（流線）× 額縁（パレルゴン）
// 同じ seed からは同じ図像。収蔵品・共有カードの主図版に使う。

export const PALETTE = {
  ivory: '#F2EEE3', ink: '#16150F', gold: '#A8842C', prussian: '#1F3A5F', vermilion: '#C2412D', stone: '#8E887A',
};

function hash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seedStr) {
  let a = hash(seedStr);
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function drawArt(ctx, x, y, w, h, seedStr, { dark = false } = {}) {
  const r = rng(seedStr);
  const P = PALETTE;
  const bg = dark ? '#0E0E10' : P.ivory;
  const fg = dark ? P.ivory : P.ink;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

  // 悟性：格子と、いくつかの充填されたセル
  const cells = 5 + Math.floor(r() * 6);
  const cw = w / cells, ch = h / cells;
  const accents = [P.gold, P.prussian, P.vermilion];
  const accent = accents[Math.floor(r() * accents.length)];
  const nFill = 1 + Math.floor(r() * 4);
  for (let i = 0; i < nFill; i++) {
    const cx = Math.floor(r() * cells), cy = Math.floor(r() * cells);
    const sw = 1 + Math.floor(r() * 2), sh = 1 + Math.floor(r() * 2);
    ctx.fillStyle = i === 0 ? accent : (dark ? 'rgba(242,238,227,0.08)' : 'rgba(22,21,15,0.07)');
    ctx.fillRect(x + cx * cw, y + cy * ch, cw * sw, ch * sh);
  }
  ctx.strokeStyle = dark ? 'rgba(242,238,227,0.18)' : 'rgba(22,21,15,0.16)';
  ctx.lineWidth = Math.max(1, w / 600);
  for (let i = 1; i < cells; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * cw, y); ctx.lineTo(x + i * cw, y + h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + i * ch); ctx.lineTo(x + w, y + i * ch); ctx.stroke();
  }

  // 構想力：流れ場の曲線
  const f1 = 1 + r() * 3, f2 = 1 + r() * 3, ph = r() * Math.PI * 2, swirl = 0.6 + r() * 1.6;
  const field = (px, py) => {
    const u = (px - x) / w, v = (py - y) / h;
    return Math.sin(u * f1 * Math.PI + ph) * swirl + Math.cos(v * f2 * Math.PI - ph) * swirl;
  };
  const lines = 26 + Math.floor(r() * 30);
  ctx.lineCap = 'round';
  for (let i = 0; i < lines; i++) {
    let px = x + r() * w, py = y + r() * h;
    ctx.beginPath(); ctx.moveTo(px, py);
    const steps = 40 + Math.floor(r() * 80);
    for (let s = 0; s < steps; s++) {
      const a = field(px, py);
      px += Math.cos(a) * w / 160; py += Math.sin(a) * h / 160;
      ctx.lineTo(px, py);
    }
    const strong = r() < 0.12;
    ctx.strokeStyle = strong ? accent : fg;
    ctx.globalAlpha = strong ? 0.9 : 0.25 + r() * 0.45;
    ctx.lineWidth = (strong ? 2.2 : 0.6 + r() * 1.2) * (w / 400);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 調和点：円（「目的なき」中心）
  const cr = Math.min(w, h) * (0.12 + r() * 0.16);
  const ccx = x + w * (0.25 + r() * 0.5), ccy = y + h * (0.25 + r() * 0.5);
  ctx.beginPath(); ctx.arc(ccx, ccy, cr, 0, Math.PI * 2);
  ctx.strokeStyle = fg; ctx.lineWidth = Math.max(1, w / 260); ctx.stroke();
  ctx.beginPath(); ctx.arc(ccx, ccy, cr * 0.08, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();

  // パレルゴン：額縁
  const m = Math.min(w, h) * 0.04;
  ctx.strokeStyle = fg; ctx.lineWidth = Math.max(1.5, w / 180);
  ctx.strokeRect(x + m, y + m, w - 2 * m, h - 2 * m);
  ctx.restore();
}

export function artCanvas(seedStr, size = 240, opts) {
  const c = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = size * dpr; c.height = size * dpr;
  c.style.width = '100%'; c.style.aspectRatio = '1';
  const ctx = c.getContext('2d');
  drawArt(ctx, 0, 0, c.width, c.height, seedStr, opts);
  return c;
}
