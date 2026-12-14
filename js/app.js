import { UI } from './i18n.js';
import { TERMS, TERM_BY_ID } from './terms.js';
import { LECTURES, LECTURE_BY_ID, SECTION_BY_ID, SOURCE_URL } from './lectures.js';
import { QUESTIONS, Q_BY_ID } from './questions.js';
import * as S from './store.js';
import { runQuestion, makeMatch, shuffle, h } from './games.js';
import { artCanvas, rng } from './art.js';
import { buildShareCard, prepareFile, shareFile } from './share.js';

const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
const SESSION_SIZE = 5;

// ── 言語・表示 ──
const st = () => S.get();
const uiLang = () => (st().settings.zh && st().settings.zhUi) ? 'zh' : st().settings.lang;
const t = () => UI[uiLang()];
const cLang = () => st().settings.lang === 'en' && uiLang() !== 'zh' ? 'en' : 'ja'; // 内容言語：英語以外は日本語
const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[cLang()] ?? o.ja ?? o.en ?? '');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rb = s => esc(s ?? '').replace(/\{([^|}]+)\|([^}]+)\}/g, (_, k, r) => st().settings.ruby ? `<ruby>${k}<rt>${r}</rt></ruby>` : k);
const termName = x => cLang() === 'en' ? x.en : x.ja;

function applyTheme() {
  const th = st().settings.theme;
  const dark = th === 'sublime' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'sublime' : 'beauty';
  document.documentElement.lang = { ja: 'ja', en: 'en', zh: 'zh-Hant' }[uiLang()];
  $('meta[name=theme-color]').content = dark ? '#0E0E10' : '#F2EEE3';
  // 「only」でブラウザの自動ダーク化（Samsung Internet 等）を無効化し、自前の配色を使わせる
  $('meta[name=color-scheme]').content = dark ? 'only dark' : 'only light';
}
const isDark = () => document.documentElement.dataset.theme === 'sublime';

// ── 音・振動（協和音＝共鳴、短二度＝不協和）──
let actx;
function sfx(ok) {
  if (!st().settings.sound) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = actx.currentTime;
    const freqs = ok ? [523.25, 659.25, 783.99] : [311.13, 329.63];
    freqs.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.08, now + i * 0.04 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.04 + (ok ? 0.6 : 0.35));
      o.connect(g).connect(actx.destination); o.start(now + i * 0.04); o.stop(now + 0.8);
    });
  } catch {}
}
const buzz = ok => st().settings.haptics && navigator.vibrate?.(ok ? 12 : [20, 40, 20]);

function toast(msg) {
  const el = h('div', { class: 'toast' }, msg);
  document.body.append(el);
  setTimeout(() => el.classList.add('out'), 1800);
  setTimeout(() => el.remove(), 2300);
}

// ── ナビ ──
const NAV = [
  ['today', 'navToday', '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>'],
  ['museum', 'navMuseum', '<rect x="3" y="3" width="18" height="18"/><path d="M3 10h18M10 10v11M15 3v7"/>'],
  ['terms', 'navTerms', '<path d="M5 4h10l4 4v12H5z"/><path d="M8 11h8M8 15h5"/>'],
  ['gallery', 'navGallery', '<rect x="3" y="5" width="18" height="14"/><path d="M3 15c4-5 7-5 10-1s5 3 8-1"/><circle cx="16" cy="9" r="1.5"/>'],
  ['settings', 'navSettings', '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'],
];
function renderNav(active) {
  const nav = $('#nav');
  nav.innerHTML = '';
  NAV.forEach(([id, key, icon]) => {
    nav.append(h('a', { href: '#/' + id, class: 'nav-item' + (active === id ? ' active' : ''), 'aria-current': active === id ? 'page' : null },
      h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', html: icon }), h('span', {}, t()[key])));
  });
}

// ── ルーター ──
const routes = {
  today: renderToday, done: renderToday, museum: renderMuseum, lecture: renderLecture, read: renderSection,
  terms: renderTerms, gallery: renderGallery, settings: renderSettings, session: renderSession,
};
function route() {
  const [name, arg] = (location.hash.replace(/^#\/?/, '') || 'today').split('/');
  const fn = routes[name] || renderToday;
  document.body.dataset.route = name;
  applyTheme();
  const navKey = { lecture: 'museum', read: 'museum', session: 'today' }[name] || name;
  renderNav(navKey);
  $('#nav').hidden = name === 'session';
  view.innerHTML = '';
  window.scrollTo(0, 0);
  fn(arg ? decodeURIComponent(arg) : undefined);
}
window.addEventListener('hashchange', route);

// ── 共通部品 ──
function dateLabel() {
  const d = new Date();
  if (cLang() === 'en') return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return d.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' });
}
function openSections() { return LECTURES.filter(l => l.open).flatMap(l => l.sections.map(s => ({ ...s, lec: l }))); }
function quoteOfDay() {
  const secs = openSections();
  const r = rng(S.today());
  return secs[Math.floor(r() * secs.length)];
}
function levelName(i) { return t().levels[i]; }

function statRow() {
  const s = st(); const L = S.levelInfo(); const tt = t();
  return h('div', { class: 'stats' },
    h('div', { class: 'stat' }, h('span', { class: 'stat-k' }, tt.streak), h('span', { class: 'stat-v' }, String(S.liveStreak())), h('span', { class: 'stat-u' }, tt.days)),
    h('div', { class: 'stat stat-level' }, h('span', { class: 'stat-k' }, `${tt.level} ${L.index + 1}`), h('span', { class: 'stat-v' }, levelName(L.index)),
      h('div', { class: 'bar' }, h('i', { style: `width:${Math.round(L.pct * 100)}%` })), h('span', { class: 'stat-u' }, `${s.xp} XP`)),
    h('div', { class: 'stat' }, h('span', { class: 'stat-k' }, tt.freeze), h('span', { class: 'stat-v' }, '◇'.repeat(s.streak.freezes) || '—')),
  );
}

// ── 今日 ──
function renderToday() {
  const tt = t(), s = st();
  const qd = quoteOfDay();
  const due = QUESTIONS.filter(q => S.isDue(q.id)).length;
  const unseen = QUESTIONS.filter(q => !s.srs[q.id] && LECTURE_BY_ID[q.lec].open).length;

  const hero = h('section', { class: 'hero' },
    h('h1', { class: 'vtitle' }, tt.appName),
    h('div', { class: 'hero-main' },
      h('p', { class: 'eyebrow' }, dateLabel()),
      h('p', { class: 'hero-sub' }, tt.appSub),
      statRow(),
    ));

  const passage = h('a', { class: 'card passage frame', href: `#/read/${qd.id}` },
    h('p', { class: 'eyebrow' }, tt.todayQuote, ' · ', tt.lecture(qd.lec.no)),
    h('blockquote', { class: 'quote' }, qd.quote.text),
    h('p', { class: 'ref' }, qd.quote.ref),
    h('p', { class: 'passage-title', html: rb(tx(qd.title)) }));

  const cta = h('a', { class: 'cta', href: '#/session' },
    h('span', { class: 'cta-main' }, s.daily.sessionDone ? tt.again : tt.start),
    h('span', { class: 'cta-sub' }, `${tt.qCount(SESSION_SIZE + 1)} · ${tt.minutes}`, due ? ` · ${tt.dueReview} ${due}` : '', !due && unseen ? ` · ${tt.newItems} ${unseen}` : ''),
    h('span', { class: 'cta-orb', 'aria-hidden': 'true' }));

  const q = tt.quests;
  const quests = h('section', { class: 'quests' },
    h('h2', { class: 'h-sec' }, tt.questToday),
    h('ul', {},
      h('li', { class: s.daily.sessionDone ? 'ok' : '' }, q.session),
      h('li', { class: s.daily.nohint >= 4 ? 'ok' : '' }, q.nohint, h('small', {}, ` ${Math.min(4, s.daily.nohint)}/4`)),
      h('li', { class: s.daily.read ? 'ok' : '' }, q.read)));

  // 展示室ミニマップ
  const mini = h('a', { class: 'mini-map', href: '#/museum', 'aria-label': tt.museumTitle },
    ...LECTURES.map(l => {
      const qs = QUESTIONS.filter(x => x.lec === l.id);
      const m = qs.length ? qs.filter(x => (s.srs[x.id]?.box || 0) >= 2).length / qs.length : 0;
      return h('span', { class: `mm wing-${l.wing}${l.open ? ' open' : ''}`, style: `--m:${m}` }, String(l.no));
    }));

  view.append(hero, cta, passage, quests, mini);
  if (!s.history.length) view.append(h('p', { class: 'install-hint' }, tt.install));
}

// ── セッション ──
function buildSession(secId) {
  const s = st(), T = S.today();
  let items;
  if (secId) {
    items = shuffle(QUESTIONS.filter(q => q.sec === secId));
  } else {
    const due = QUESTIONS.filter(q => S.isDue(q.id, T)).sort((a, b) => s.srs[a.id].due.localeCompare(s.srs[b.id].due));
    const fresh = QUESTIONS.filter(q => !s.srs[q.id] && LECTURE_BY_ID[q.lec].open);
    const pickDue = due.slice(0, 3);
    const pickNew = fresh.slice(0, SESSION_SIZE - pickDue.length);
    items = [...pickDue, ...pickNew];
    if (items.length < SESSION_SIZE) {
      const rest = shuffle(QUESTIONS.filter(q => !items.includes(q))).sort((a, b) => (s.srs[a.id]?.box || 0) - (s.srs[b.id]?.box || 0));
      items.push(...rest.slice(0, SESSION_SIZE - items.length));
    }
    items = shuffle(items);
  }
  // 三語マッチ：出会った用語から
  const pool = [...new Set(items.flatMap(q => q.terms || []).concat(Object.keys(s.terms)))].filter(id => TERM_BY_ID[id]);
  const termPool = pool.length >= 4 ? pool : TERMS.slice(0, 8).map(x => x.id);
  items.push(makeMatch(termPool, cLang()));
  return items;
}

async function renderSession(secId) {
  const tt = t();
  const items = buildSession(secId);
  const bar = h('div', { class: 'progress' }, ...items.map(() => h('i')));
  const close = h('a', { class: 'close', href: secId ? `#/read/${secId}` : '#/today', 'aria-label': 'close' }, '×');
  const xpEl = h('span', { class: 'session-xp' }, '+0 XP');
  const stage = h('div', { class: 'q-stage' });
  view.append(h('header', { class: 'session-head' }, close, bar, xpEl), stage);

  let correct = 0, gained = 0, nohint = 0;
  const newArt = [];
  const addXp = n => { gained += n; S.addXp(n); xpEl.textContent = `${gained >= 0 ? '+' : ''}${gained} XP`; xpEl.classList.remove('pop'); void xpEl.offsetWidth; xpEl.classList.add('pop'); };

  for (let i = 0; i < items.length; i++) {
    if (!document.body.contains(stage)) return; // 離脱
    const q = items[i];
    bar.children[i].className = 'now';
    const res = await runQuestion(stage, q, {
      t: tt, lang: cLang(), tx, rb, settings: st().settings, isLast: i === items.length - 1,
      onHintCost: n => addXp(-n), sfx, buzz, tick: () => buzz(true),
      termGraduated: id => !!st().terms[id]?.graduated,
      openSection: id => openSheet(id),
    });
    bar.children[i].className = res.correct ? 'ok' : 'ng';
    if (res.correct) { correct++; addXp(10); if (res.hint === 0) { nohint++; S.bumpNohint(); } } else addXp(2);
    if (q.id !== 'match') S.recordAnswer(q.id, res.correct);
    newArt.push(...S.recordTerms(q.terms || [], res.correct, res.usedZh));
  }
  addXp(20);
  const { usedFreeze } = S.completeSession({ correct, total: items.length, xp: gained });
  renderResult({ items, correct, gained, newArt, usedFreeze });
}

function renderResult({ items, correct, gained, newArt, usedFreeze }) {
  const tt = t(), s = st();
  view.innerHTML = '';
  window.scrollTo(0, 0);
  document.body.dataset.route = 'result';
  history.replaceState(null, '', '#/done'); // 再読み込みで新セッションが始まらないように
  $('#nav').hidden = false;
  renderNav('today');
  const L = S.levelInfo();
  // 今日の概念：最も多く登場した用語
  const counts = {};
  items.forEach(q => (q.terms || []).forEach(id => counts[id] = (counts[id] || 0) + 1));
  const topId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'urteilskraft';
  const term = TERM_BY_ID[topId];
  const secQ = items.find(q => q.sec && (q.terms || []).includes(topId)) || items.find(q => q.sec);
  const sec = secQ ? SECTION_BY_ID[secQ.sec] : quoteOfDay();
  const lec = LECTURE_BY_ID[sec.lec?.id || sec.lec];
  const seed = `${s.seed}:${S.today()}`;

  const art = artCanvas(seed, 320, { dark: isDark() });
  const card = h('section', { class: 'result' },
    h('p', { class: 'eyebrow' }, tt.resultTitle, ' · ', dateLabel()),
    h('div', { class: 'result-grid' },
      h('div', { class: 'result-art frame' }, art),
      h('div', { class: 'result-score' },
        h('span', { class: 'big' }, `${correct}`, h('small', {}, `/${items.length}`)),
        h('span', { class: 'xp' }, `${gained >= 0 ? '+' : ''}${gained} XP`),
        h('span', {}, `${tt.streak} ${S.liveStreak()}${tt.days}`),
        h('span', {}, `${levelName(L.index)}`))),
    h('div', { class: 'concept' },
      h('p', { class: 'eyebrow' }, cLang() === 'en' ? 'Concept of the day' : '今日の概念'),
      h('h2', { class: 'concept-ja', html: rb(`{${term.ja}|${term.kana}}`) }),
      h('p', { class: 'concept-de' }, `${term.de} — ${term.en}`),
      h('p', { class: 'concept-def', html: rb(tx(term.def)) })),
    h('blockquote', { class: 'quote' }, sec.quote.text),
    h('p', { class: 'ref' }, sec.quote.ref));
  if (usedFreeze) card.append(h('p', { class: 'note' }, tt.streakFreezeUsed));
  if (newArt.length) {
    card.append(h('div', { class: 'new-art' }, h('p', { class: 'eyebrow' }, tt.gotArt),
      h('div', { class: 'art-row' }, ...newArt.map(id => h('figure', {}, artCanvas(`${s.seed}:${id}`, 120, { dark: isDark() }), h('figcaption', {}, TERM_BY_ID[id].ja))))));
  }
  const shareBtn = h('button', { class: 'btn btn-primary', onclick: async () => {
    shareBtn.disabled = true;
    const c = await buildShareCard({
      dateStr: new Date().toLocaleDateString(cLang() === 'en' ? 'en-US' : 'ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }),
      title: `${tt.lecture(lec.no)}　${tx(lec.title)}`, quote: sec.quote.text, quoteRef: sec.quote.ref,
      conceptJa: term.ja, conceptDe: term.de, conceptEn: term.en, correct, total: items.length,
      streak: `${S.liveStreak()}${cLang() === 'en' ? '' : '日'}`, levelName: levelName(L.index), seed, dark: isDark(),
      labels: cLang() === 'en' ? { concept: 'CONCEPT OF THE DAY', score: 'correct', streak: 'day streak', level: 'level' } : { concept: '今日の概念', score: '正解', streak: '連続', level: 'レベル' },
    });
    shareBtn.disabled = false;
    openShareModal(c);
  } }, tt.resultShare);
  view.append(card, h('div', { class: 'result-actions' }, shareBtn, h('a', { class: 'btn', href: '#/today' }, tt.resultHome)));
}

function openShareModal(canvas) {
  const tt = t();
  let file = null;
  prepareFile(canvas).then(f => { file = f; });
  const img = h('img', { src: canvas.toDataURL('image/png'), alt: tt.shareText });
  const m = h('div', { class: 'modal', onclick: e => { if (e.target === m) m.remove(); } },
    h('div', { class: 'modal-body' }, img,
      h('div', { class: 'modal-actions' },
        h('button', { class: 'btn btn-primary', onclick: () => { if (file) shareFile(file, `${tt.shareText} #判断力批判 #Kant`); } }, tt.resultShare),
        h('button', { class: 'btn', onclick: () => m.remove() }, '×'))));
  document.body.append(m);
}

// ── 本文シート（セッション中に原文を参照）──
function openSheet(secId) {
  const sec = SECTION_BY_ID[secId]; if (!sec) return;
  const m = h('div', { class: 'sheet-wrap', onclick: e => { if (e.target === m) m.remove(); } },
    h('div', { class: 'sheet' }, h('button', { class: 'close', onclick: () => m.remove() }, '×'), sectionBody(sec, false)));
  document.body.append(m);
}

// ── 展示室 ──
function renderMuseum() {
  const tt = t(), s = st();
  const wings = { prologue: cLang() === 'en' ? 'Prologue' : '前室', beauty: cLang() === 'en' ? 'Analytic of the Beautiful' : '美の分析論', sublime: cLang() === 'en' ? 'Sublime' : '崇高', art: cLang() === 'en' ? 'Art & Genius' : '芸術と天才', garden: cLang() === 'en' ? 'Garden of Teleology' : '目的論の庭' };
  const plan = h('div', { class: 'plan' });
  LECTURES.forEach(l => {
    const qs = QUESTIONS.filter(x => x.lec === l.id);
    const m = qs.length ? qs.filter(x => (s.srs[x.id]?.box || 0) >= 2).length / qs.length : 0;
    const read = (l.sections || []).filter(x => s.read[x.id]).length;
    const el = h(l.open ? 'a' : 'div', { class: `room wing-${l.wing}${l.open ? ' open' : ' locked'}`, href: l.open ? `#/lecture/${l.id}` : null, style: `--m:${m}` },
      h('span', { class: 'room-no' }, String(l.no).padStart(2, '0')),
      h('span', { class: 'room-title', html: rb(tx(l.title)) }),
      h('span', { class: 'room-meta' }, l.open ? `${read}/${l.sections.length} · ${Math.round(m * 100)}%` : tt.locked),
      h('i', { class: 'room-fill' }));
    plan.append(el);
  });
  view.append(
    h('header', { class: 'page-head' }, h('h1', {}, tt.museumTitle), h('p', {}, tt.museumLead)),
    h('div', { class: 'legend' }, ...Object.entries(wings).map(([k, v]) => h('span', { class: `lg wing-${k}` }, v))),
    plan);
}

function renderLecture(id) {
  const l = LECTURE_BY_ID[id]; const tt = t(), s = st();
  if (!l?.open) return renderMuseum();
  view.append(
    h('a', { class: 'back', href: '#/museum' }, '← ', tt.museumTitle),
    h('header', { class: 'page-head lecture-head' },
      h('p', { class: 'eyebrow' }, tt.lecture(l.no), ` · pp.${l.pages}`),
      h('h1', { html: rb(tx(l.title)) }),
      h('p', { class: 'lead', html: rb(tx(l.lead)) })),
    h('ol', { class: 'sec-list' }, ...l.sections.map((x, i) => {
      const qs = QUESTIONS.filter(q => q.sec === x.id);
      const m = qs.length ? qs.filter(q => (s.srs[q.id]?.box || 0) >= 1).length / qs.length : 0;
      return h('li', {}, h('a', { href: `#/read/${x.id}`, class: s.read[x.id] ? 'is-read' : '' },
        h('span', { class: 'sec-no' }, `${l.no}.${i + 1}`),
        h('span', { class: 'sec-title', html: rb(tx(x.title)) }),
        h('span', { class: 'sec-meta' }, s.read[x.id] ? '◯ ' : '', `${qs.length}Q · ${Math.round(m * 100)}%`)));
    })));
}

function sectionBody(sec, withActions = true) {
  const tt = t(), s = st();
  const lec = LECTURE_BY_ID[sec.lec];
  const wrap = h('article', { class: 'reading' });
  let showEn = cLang() === 'en';
  const bodyP = h('div', { class: 'reading-body' });
  const drawBody = () => { bodyP.innerHTML = ''; (showEn ? sec.body.en : sec.body.ja).split('\n').forEach(p => bodyP.append(h('p', { html: rb(p) }))); };
  drawBody();
  const toggle = h('button', { class: 'chip', onclick: () => { showEn = !showEn; toggle.textContent = showEn ? '日本語' : 'English'; drawBody(); } }, showEn ? '日本語' : 'English');
  wrap.append(
    h('p', { class: 'eyebrow' }, tt.lecture(lec.no), ` · Harries pp.${sec.pages}`),
    h('h1', { class: 'reading-title', html: rb(tx(sec.title)) }),
    h('div', { class: 'reading-tools' }, toggle),
    bodyP);
  if (sec.diagram) wrap.append(h('table', { class: 'diagram' }, ...sec.diagram.map(([f, d]) => h('tr', {}, h('td', { class: 'formula' }, f), h('td', { html: rb(tx(d)) })))));
  wrap.append(h('figure', { class: 'quote-fig' }, h('blockquote', { class: 'quote' }, sec.quote.text), h('figcaption', { class: 'ref' }, sec.quote.ref)));
  const chips = h('div', { class: 'term-chips' }, ...sec.terms.map(id => {
    const x = TERM_BY_ID[id];
    return h('button', { class: 'term-chip', onclick: () => openTerm(id) }, h('span', { html: rb(`{${x.ja}|${x.kana}}`) }), h('small', {}, x.de));
  }));
  wrap.append(chips);
  const pdfPage = parseInt(sec.pages, 10);
  wrap.append(h('a', { class: 'link pdf-link', href: `${SOURCE_URL}#page=${pdfPage}`, target: '_blank', rel: 'noopener' }, tt.openPdf, ` (p.${pdfPage}) ↗`));
  if (withActions) {
    const readBtn = h('button', { class: 'btn' + (s.read[sec.id] ? ' done' : ''), onclick: () => {
      const first = S.markRead(sec.id);
      if (first) { S.addXp(5); toast('+5 XP'); }
      readBtn.classList.add('done'); readBtn.textContent = '◯ ' + tt.readDone;
    } }, s.read[sec.id] ? '◯ ' + tt.readDone : tt.markRead);
    wrap.append(h('div', { class: 'reading-actions' }, readBtn, h('a', { class: 'btn btn-primary', href: `#/session/${sec.id}` }, tt.play)));
  }
  return wrap;
}

function renderSection(id) {
  const sec = SECTION_BY_ID[id]; if (!sec) return renderMuseum();
  const lec = LECTURE_BY_ID[sec.lec];
  const idx = lec.sections.findIndex(x => x.id === id);
  const prev = lec.sections[idx - 1], next = lec.sections[idx + 1];
  view.append(h('a', { class: 'back', href: `#/lecture/${lec.id}` }, '← ', t().lecture(lec.no)), sectionBody(sec),
    h('nav', { class: 'pager' },
      prev ? h('a', { href: `#/read/${prev.id}`, html: '← ' + rb(tx(prev.title)) }) : h('span'),
      next ? h('a', { href: `#/read/${next.id}`, html: rb(tx(next.title)) + ' →' }) : h('span')));
}

// ── 用語 ──
function termCard(x, open = false) {
  const s = st(), stt = s.terms[x.id];
  const zhVisible = s.settings.zh && !stt?.graduated;
  const card = h('div', { class: 'term' + (open ? ' open' : ''), onclick: () => card.classList.toggle('open') },
    h('div', { class: 'term-head' },
      h('span', { class: 'term-ja', html: rb(`{${x.ja}|${x.kana}}`) }),
      s.art[x.id] ? h('span', { class: 'term-badge' }, '◆') : null),
    h('div', { class: 'term-sub' }, h('span', { class: 'de' }, x.de), h('span', { class: 'en' }, x.en)),
    h('div', { class: 'term-def' },
      h('p', { html: rb(cLang() === 'en' ? x.def.en : (s.settings.easy ? x.def.easy : x.def.ja)) }),
      x.alt ? h('p', { class: 'alt' }, (cLang() === 'en' ? 'Other renderings: ' : '別訳：'), x.alt) : null,
      zhVisible ? h('p', { class: 'zh', lang: 'zh-Hant' }, '中 ', x.zh) : null,
      s.settings.zh && stt?.graduated ? h('p', { class: 'zh grad' }, '中 — ', t().graduated) : null));
  return card;
}
function openTerm(id) {
  const m = h('div', { class: 'sheet-wrap', onclick: e => { if (e.target === m) m.remove(); } },
    h('div', { class: 'sheet sheet-sm' }, h('button', { class: 'close', onclick: () => m.remove() }, '×'), termCard(TERM_BY_ID[id], true)));
  document.body.append(m);
}
function renderTerms() {
  const tt = t();
  const list = h('div', { class: 'term-list' });
  const draw = qstr => {
    list.innerHTML = '';
    const ql = (qstr || '').toLowerCase();
    TERMS.filter(x => !ql || [x.ja, x.kana, x.de, x.en, x.alt || '', st().settings.zh ? x.zh : ''].join(' ').toLowerCase().includes(ql)).forEach(x => list.append(termCard(x)));
  };
  const input = h('input', { type: 'search', placeholder: tt.searchTerms, oninput: e => draw(e.target.value) });
  view.append(h('header', { class: 'page-head' }, h('h1', {}, tt.termsTitle), h('p', {}, tt.termsLead)), h('div', { class: 'search' }, input), list);
  draw('');
}

// ── 収蔵庫 ──
function renderGallery() {
  const tt = t(), s = st();
  const ids = Object.keys(s.art).sort((a, b) => s.art[b].localeCompare(s.art[a]));
  const count = h('p', { class: 'count' }, `${ids.length} / ${TERMS.length}`);
  view.append(h('header', { class: 'page-head' }, h('h1', {}, tt.galleryTitle), h('p', {}, tt.galleryLead), count));
  if (!ids.length) { view.append(h('p', { class: 'empty' }, tt.galleryEmpty)); }
  const grid = h('div', { class: 'gallery' });
  ids.forEach(id => {
    const x = TERM_BY_ID[id];
    grid.append(h('figure', { class: 'work', onclick: () => openTerm(id) }, artCanvas(`${s.seed}:${id}`, 200, { dark: isDark() }),
      h('figcaption', {}, h('b', {}, termName(x)), h('small', {}, `${x.de} · ${s.art[id]}`))));
  });
  // 未収蔵の枠
  TERMS.filter(x => !s.art[x.id]).forEach(x => {
    const ok = s.terms[x.id]?.ok || 0;
    grid.append(h('figure', { class: 'work empty-slot' }, h('div', { class: 'slot-box' }, h('span', {}, `${ok}/${S.ART_THRESHOLD}`)), h('figcaption', {}, h('b', {}, ok ? termName(x) : '？'), h('small', {}, ok ? x.de : '—'))));
  });
  view.append(grid);
}

// ── 設定 ──
function seg(name, opts, cur, on) {
  return h('div', { class: 'seg', role: 'radiogroup', 'aria-label': name }, ...opts.map(([v, label]) =>
    h('button', { class: cur === v ? 'on' : '', role: 'radio', 'aria-checked': String(cur === v), onclick: () => on(v) }, label)));
}
function toggle(label, key, note) {
  const s = st();
  return h('label', { class: 'toggle' }, h('span', {}, label, note ? h('small', {}, note) : null),
    h('input', { type: 'checkbox', checked: s.settings[key] ? true : null, onchange: e => { S.setSetting(key, e.target.checked); route(); } }));
}
function renderSettings() {
  const tt = t(), s = st();
  const support = h('details', { class: 'support' + (s.settings.zh ? ' on' : '') },
    h('summary', {}, tt.support, h('small', {}, tt.supportLead)),
    toggle(tt.easyJa, 'easy'),
    toggle(tt.zhSupport, 'zh', tt.zhSupportNote),
    s.settings.zh ? toggle(tt.zhUi, 'zhUi') : null);
  if (s.settings.zh) support.open = true;
  const codeBox = h('textarea', { class: 'code', rows: 3, placeholder: 'KCJ1.…' });
  view.append(
    h('header', { class: 'page-head' }, h('h1', {}, tt.settingsTitle)),
    h('section', { class: 'settings' },
      h('div', { class: 'row' }, h('span', {}, tt.language), seg(tt.language, [['ja', '日本語'], ['en', 'English']], s.settings.lang, v => { S.setSetting('lang', v); route(); })),
      h('div', { class: 'row' }, h('span', {}, tt.theme), seg(tt.theme, [['auto', tt.themeAuto], ['beauty', tt.themeBeauty], ['sublime', tt.themeSublime]], s.settings.theme, v => { S.setSetting('theme', v); route(); })),
      toggle(tt.ruby, 'ruby'), toggle(tt.sound, 'sound'), toggle(tt.haptics, 'haptics'),
      h('h2', { class: 'h-sec' }, tt.data),
      h('div', { class: 'data-actions' },
        h('button', { class: 'btn', onclick: async () => { const c = S.exportCode(); codeBox.value = c; try { await navigator.clipboard.writeText(c); toast(tt.copied); } catch { codeBox.select(); } } }, tt.exportData),
        h('button', { class: 'btn', onclick: () => { try { S.importCode(codeBox.value); toast(tt.imported); route(); } catch { toast(tt.importFail); } } }, tt.importData)),
      codeBox,
      h('h2', { class: 'h-sec' }, tt.about),
      h('p', { class: 'about' }, tt.aboutText),
      h('a', { class: 'link', href: SOURCE_URL, target: '_blank', rel: 'noopener' }, tt.openPdf, ' ↗'),
      support,
      h('button', { class: 'btn btn-danger', onclick: () => { if (confirm(tt.confirmReset)) { S.reset(); route(); } } }, tt.resetData)));
}

// ── 起動 ──
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js');
