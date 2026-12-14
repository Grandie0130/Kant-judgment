// 共有カード生成（1080×1350, Instagram 縦長比）＋ Web Share API
import { drawArt, PALETTE } from './art.js';

function wrap(ctx, text, maxW, isCJK) {
  const lines = [];
  const tokens = isCJK ? [...text] : text.split(/(\s+)/);
  let line = '';
  for (const tk of tokens) {
    const test = line + tk;
    if (ctx.measureText(test).width > maxW && line.trim()) {
      // 行頭禁則（句読点）
      if (isCJK && /^[、。，．」』）〕・ー]$/.test(tk)) { line = test; continue; }
      lines.push(line.trimEnd()); line = tk.trimStart();
    } else line = test;
  }
  if (line.trim()) lines.push(line.trimEnd());
  return lines;
}

export async function buildShareCard(d) {
  // d: { dateStr, title, quote, quoteRef, conceptJa, conceptDe, conceptEn, correct, total, streak, levelName, seed, lang, dark, labels }
  await document.fonts?.ready;
  const W = 1080, H = 1350;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const dark = d.dark;
  const bg = dark ? '#0E0E10' : PALETTE.ivory, fg = dark ? PALETTE.ivory : PALETTE.ink, mute = dark ? 'rgba(242,238,227,0.55)' : 'rgba(22,21,15,0.55)';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // 背景格子
  ctx.strokeStyle = dark ? 'rgba(242,238,227,0.06)' : 'rgba(22,21,15,0.06)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 45) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 45) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  const M = 72;
  // 図版
  drawArt(ctx, M, M, 470, 470, d.seed, { dark });

  // 縦書きタイトル（右上）
  ctx.fillStyle = fg;
  ctx.font = '700 64px "Shippori Mincho B1", "Hiragino Mincho ProN", serif';
  const vt = '判断力の遊動';
  [...vt].forEach((ch, i) => ctx.fillText(ch, W - M - 64, M + 64 + i * 72));
  ctx.font = '500 22px "Zen Kaku Gothic New", sans-serif';
  ctx.fillStyle = mute;
  ctx.save(); ctx.translate(W - M - 100, M + 4); ctx.rotate(Math.PI / 2);
  ctx.fillText('KANT · KRITIK DER URTEILSKRAFT', 0, 0); ctx.restore();

  // 日付・講義
  ctx.fillStyle = fg;
  ctx.font = '500 26px "Zen Kaku Gothic New", sans-serif';
  ctx.fillText(d.dateStr, M + 510, M + 400);
  ctx.fillStyle = mute;
  const tl = wrap(ctx, d.title, W - M * 2 - 510 - 120, true);
  tl.slice(0, 3).forEach((l, i) => ctx.fillText(l, M + 510, M + 440 + i * 34));

  // 概念
  let y = M + 600;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '500 24px "Zen Kaku Gothic New", sans-serif';
  ctx.fillText(d.labels.concept, M, y);
  y += 78;
  ctx.fillStyle = fg;
  ctx.font = '700 76px "Shippori Mincho B1", serif';
  ctx.fillText(d.conceptJa, M, y);
  y += 48;
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = mute;
  ctx.fillText(`${d.conceptDe} — ${d.conceptEn}`, M, y);

  // 引用
  y += 70;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(M, y - 10, 64, 3);
  ctx.fillStyle = fg;
  ctx.font = 'italic 40px "Cormorant Garamond", Georgia, serif';
  const ql = wrap(ctx, `“${d.quote}”`, W - M * 2, false);
  const maxQ = 6;
  ql.slice(0, maxQ).forEach((l, i) => ctx.fillText(i === maxQ - 1 && ql.length > maxQ ? l.replace(/\S+$/, '…”') : l, M, y + 40 + i * 50));
  y += 40 + Math.min(ql.length, maxQ) * 50;
  ctx.font = '400 22px "Zen Kaku Gothic New", sans-serif';
  ctx.fillStyle = mute;
  ctx.fillText(d.quoteRef, M, y + 6);

  // 統計（下段）
  const by = H - M - 40;
  ctx.strokeStyle = fg; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, by - 70); ctx.lineTo(W - M, by - 70); ctx.stroke();
  const stats = [[`${d.correct}/${d.total}`, d.labels.score], [`${d.streak}`, d.labels.streak], [d.levelName, d.labels.level]];
  const colW = (W - M * 2) / 3;
  stats.forEach(([v, k], i) => {
    ctx.fillStyle = fg; ctx.font = '700 52px "Shippori Mincho B1", serif';
    ctx.fillText(v, M + i * colW, by);
    ctx.fillStyle = mute; ctx.font = '500 22px "Zen Kaku Gothic New", sans-serif';
    ctx.fillText(k, M + i * colW, by + 34);
  });
  return c;
}

// iOS Safari はタップ直後（ユーザー操作中）に share() を呼ばないと拒否するため、
// 画像ファイルは事前に用意し、タップ時は同期的に share() を呼ぶ。
export function prepareFile(canvas, filename = 'kant-today.png') {
  return new Promise(r => canvas.toBlob(b => r(new File([b], filename, { type: 'image/png' })), 'image/png'));
}

export async function shareFile(file, text) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'shared'; }
    catch (e) { if (e.name === 'AbortError') return 'aborted'; }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
