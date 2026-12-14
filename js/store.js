// 学習データ（localStorage）。サーバー不要。進度コードで端末間移行。
const KEY = 'kcj.v1';
export const INTERVALS = [0, 1, 3, 7, 16, 35, 90]; // Leitner 箱ごとの間隔（日）
export const LEVEL_XP = [0, 150, 400, 800, 1400, 2200];
export const ART_THRESHOLD = 3;
export const ZH_GRADUATE = 5;

export function today(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function addDays(ds, n) {
  const [y, m, d] = ds.split('-').map(Number);
  return today(new Date(y, m - 1, d + n));
}
export function dayDiff(a, b) {
  const p = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((p(b) - p(a)) / 86400000);
}

function fresh() {
  return {
    v: 1,
    seed: Math.random().toString(36).slice(2, 10),
    xp: 0,
    streak: { count: 0, best: 0, last: null, freezes: 1 },
    srs: {},
    terms: {},
    art: {},
    read: {},
    daily: { date: today(), sessionDone: false, nohint: 0, read: false, xp: 0 },
    history: [],
    settings: { lang: 'ja', theme: 'auto', ruby: true, sound: true, haptics: true, zh: false, zhUi: false, easy: false },
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const s = JSON.parse(raw);
    const f = fresh();
    return { ...f, ...s, settings: { ...f.settings, ...s.settings }, streak: { ...f.streak, ...s.streak }, daily: { ...f.daily, ...s.daily } };
  } catch { return fresh(); }
}
export function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
export function get() { rollDaily(); return state; }

function rollDaily() {
  const t = today();
  if (state.daily.date !== t) state.daily = { date: t, sessionDone: false, nohint: 0, read: false, xp: 0 };
}

export function addXp(n) {
  state.xp = Math.max(0, state.xp + n);
  rollDaily();
  state.daily.xp += n;
  save();
}

export function levelInfo(xp = state.xp) {
  let i = 0;
  while (i + 1 < LEVEL_XP.length && xp >= LEVEL_XP[i + 1]) i++;
  const cur = LEVEL_XP[i], nxt = LEVEL_XP[i + 1] ?? null;
  return { index: i, cur, next: nxt, pct: nxt ? (xp - cur) / (nxt - cur) : 1 };
}

// ── SRS ──
export function recordAnswer(qid, correct) {
  const t = today();
  const r = state.srs[qid] || { box: 0, due: t, seen: 0, ok: 0, ng: 0 };
  r.seen++;
  if (correct) { r.ok++; r.box = Math.min(r.box + 1, INTERVALS.length - 1); r.due = addDays(t, INTERVALS[r.box]); }
  else { r.ng++; r.box = Math.max(0, r.box - 2); r.due = addDays(t, 1); }
  state.srs[qid] = r;
  save();
}
export function isDue(qid, t = today()) { const r = state.srs[qid]; return r && r.due <= t; }

// ── 用語の習熟・中文卒業・収蔵 ──
export function recordTerms(termIds, correct, usedZh) {
  const newArt = [];
  for (const id of termIds) {
    const s = state.terms[id] || { ok: 0, zhClean: 0, zhUsed: 0, graduated: false };
    if (usedZh) { s.zhUsed++; s.zhClean = 0; }
    if (correct) {
      s.ok++;
      if (!usedZh) { s.zhClean++; if (s.zhClean >= ZH_GRADUATE) s.graduated = true; }
      if (s.ok >= ART_THRESHOLD && !state.art[id]) { state.art[id] = today(); newArt.push(id); }
    }
    state.terms[id] = s;
  }
  save();
  return newArt;
}

export function markRead(secId) {
  const first = !state.read[secId];
  state.read[secId] = today();
  rollDaily();
  state.daily.read = true;
  save();
  return first;
}

// ── 連続記録 ──
export function completeSession(summary) {
  rollDaily();
  const t = today();
  const s = state.streak;
  let usedFreeze = false;
  if (s.last !== t) {
    const gap = s.last ? dayDiff(s.last, t) : null;
    if (gap === 1) s.count++;
    else if (gap === 2 && s.freezes > 0) { s.freezes--; s.count++; usedFreeze = true; }
    else s.count = 1;
    s.last = t;
    if (s.count % 7 === 0) s.freezes = Math.min(2, s.freezes + 1);
    s.best = Math.max(s.best, s.count);
  }
  state.daily.sessionDone = true;
  state.history.push({ date: t, ...summary });
  if (state.history.length > 400) state.history.shift();
  save();
  return { usedFreeze };
}
export function bumpNohint() { rollDaily(); state.daily.nohint++; save(); }

// 表示上の連続（昨日まで続いていれば有効）
export function liveStreak() {
  const s = state.streak; if (!s.last) return 0;
  const gap = dayDiff(s.last, today());
  if (gap <= 1) return s.count;
  if (gap === 2 && s.freezes > 0) return s.count;
  return 0;
}

export function setSetting(k, v) { state.settings[k] = v; save(); }

export function exportCode() {
  const json = JSON.stringify(state);
  return 'KCJ1.' + btoa(unescape(encodeURIComponent(json)));
}
export function importCode(code) {
  const c = code.trim();
  if (!c.startsWith('KCJ1.')) throw new Error('bad');
  const s = JSON.parse(decodeURIComponent(escape(atob(c.slice(5)))));
  if (s.v !== 1) throw new Error('bad');
  state = { ...fresh(), ...s, settings: { ...fresh().settings, ...s.settings } };
  save();
}
export function reset() { const lang = state.settings.lang; state = fresh(); state.settings.lang = lang; save(); }
