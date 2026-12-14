// 小遊戲エンジン：choice / sort / cloze / order / pairs
import { TERM_BY_ID } from './terms.js';
import { LECTURE_BY_ID } from './lectures.js';

const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
};
export { h };

export function shuffle(a, r = Math.random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

const TYPE_LABEL = {
  choice: { ja: '択一', en: 'Choice' }, sort: { ja: '判定', en: 'Judge' }, cloze: { ja: '原文穴埋め', en: 'Cloze' },
  order: { ja: '論証の並べ替え', en: 'Order' }, pairs: { ja: '結ぶ', en: 'Pairs' }, match: { ja: '三語マッチ', en: 'Term match' },
};

/**
 * @param root 描画先
 * @param q 問題
 * @param env { t, lang, tx(obj), rb(str), settings, onHintCost(n), sfx, buzz, openSection(secId) }
 * @returns Promise<{correct:boolean, hint:number, usedZh:boolean}>
 */
export function runQuestion(root, q, env) {
  return new Promise(resolve => {
    const { t, tx, rb } = env;
    let hintTier = 0, usedZh = false, judged = false;
    root.innerHTML = '';
    root.className = 'q q-' + q.type;
    root.dataset.qid = q.id;

    const lec = LECTURE_BY_ID[q.lec];
    const meta = h('div', { class: 'q-meta' },
      h('span', { class: 'q-type' }, tx(TYPE_LABEL[q.type])),
      lec ? h('span', {}, t.lecture(lec.no)) : null);
    const prompt = h('h2', { class: 'q-prompt', html: rb(q.type === 'sort' ? (env.lang === 'en' ? 'Which kind?' : 'どちらに属するか。') : tx(q.q)) });
    const body = h('div', { class: 'q-body' });
    const hintBox = h('div', { class: 'q-hintbox', hidden: true });
    const hints = buildHints();
    const actions = h('div', { class: 'q-actions' });
    const fb = h('div', { class: 'q-feedback', hidden: true });
    root.append(meta, prompt, body, hints, hintBox, actions, fb);

    function buildHints() {
      const terms = (q.terms || []).map(id => TERM_BY_ID[id]).filter(Boolean);
      const bar = h('div', { class: 'q-hints' });
      const b1 = h('button', { class: 'chip', onclick: () => showHint(1) }, t.hint1);
      const b2 = h('button', { class: 'chip', onclick: () => showHint(2) }, t.hint2, h('small', {}, ' ', t.hintCost(2)));
      bar.append(h('span', { class: 'q-hints-label' }, t.hint), b1, b2);
      const zhAvail = env.settings.zh && terms.some(x => !env.termGraduated(x.id));
      if (zhAvail) bar.append(h('button', { class: 'chip chip-zh', onclick: () => showHint(3) }, t.hint3, h('small', {}, ' ', t.hintCost(5))));
      function showHint(n) {
        if (judged && n > 1) return;
        if (n === 2 && hintTier < 2) env.onHintCost(2);
        if (n === 3 && !usedZh) { env.onHintCost(5); usedZh = true; }
        hintTier = Math.max(hintTier, n);
        hintBox.hidden = false;
        const rows = [];
        if (n === 1) {
          if (terms.length) rows.push(...terms.map(x => h('div', { class: 'hint-row' }, h('b', { html: rb(`{${x.ja}|${x.kana}}`) }), h('span', { class: 'de' }, x.de), h('span', { class: 'en' }, x.en))));
          else rows.push(h('div', { class: 'hint-row muted' }, env.lang === 'en' ? 'No key term for this one.' : 'この問いに特定の術語はありません。'));
        }
        if (n === 2) {
          const easy = env.lang === 'en' ? (q.hint?.en || q.hint?.ja) : q.hint?.ja;
          if (easy) rows.push(h('div', { class: 'hint-row easy', html: rb(easy) }));
          rows.push(...terms.map(x => h('div', { class: 'hint-row' }, h('b', {}, x.ja), h('span', {}, env.lang === 'en' ? x.def.en : x.def.easy))));
        }
        if (n === 3) {
          rows.push(...terms.filter(x => !env.termGraduated(x.id)).map(x => h('div', { class: 'hint-row zh' }, h('b', {}, x.ja), h('span', { lang: 'zh-Hant' }, x.zh))));
        }
        hintBox.innerHTML = '';
        hintBox.append(...rows);
      }
      return bar;
    }

    function judge(correct, answerText) {
      if (judged) return;
      judged = true;
      root.classList.add(correct ? 'is-correct' : 'is-wrong');
      env.sfx(correct); env.buzz(correct);
      document.body.classList.remove('resonate', 'dissonate');
      void document.body.offsetWidth;
      document.body.classList.add(correct ? 'resonate' : 'dissonate');
      fb.hidden = false;
      fb.innerHTML = '';
      fb.append(...[
        h('div', { class: 'fb-head' }, h('span', { class: 'fb-mark' }, correct ? '◯' : '△'), h('strong', {}, correct ? t.correct : t.wrong)),
        !correct && answerText ? h('div', { class: 'fb-answer' }, h('span', { class: 'label' }, t.answerIs), h('span', { html: answerText.split('\n').map(rb).join('<br>') })) : null,
        h('p', { class: 'fb-ex', html: rb(tx(q.ex)) }),
        h('div', { class: 'fb-ref' }, h('span', { class: 'label' }, t.source), ' ', q.ref,
          q.sec ? h('button', { class: 'link', onclick: () => env.openSection(q.sec) }, t.readSource, ' →') : null),
      ].filter(Boolean));
      actions.innerHTML = '';
      fb.append(h('div', { class: 'q-actions' }, h('button', { class: 'btn btn-primary', onclick: () => resolve({ correct, hint: hintTier, usedZh }) }, env.isLast ? t.finish : t.next)));
      fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // ───────── 各タイプ ─────────
    if (q.type === 'choice') {
      const opts = shuffle(q.options.map((o, i) => ({ o, i })));
      const list = h('div', { class: 'options' });
      opts.forEach(({ o, i }, k) => {
        const b = h('button', { class: 'option', onclick: () => {
          if (judged) return;
          b.classList.add(i === q.answer ? 'right' : 'picked-wrong');
          list.querySelectorAll('.option').forEach(x => { if (+x.dataset.i === q.answer) x.classList.add('right'); x.disabled = true; });
          judge(i === q.answer, tx(q.options[q.answer]));
        } }, h('span', { class: 'opt-key' }, 'ABCD'[k]), h('span', { html: rb(tx(o)) }));
        b.dataset.i = i;
        list.append(b);
      });
      body.append(list);
    }

    if (q.type === 'cloze') {
      const parts = q.text.split('____');
      const blank = h('span', { class: 'blank' }, '   ');
      body.append(h('blockquote', { class: 'quote cloze-text' }, parts[0], blank, parts[1] || ''));
      const list = h('div', { class: 'chips-row' });
      shuffle(q.options.map((o, i) => ({ o, i }))).forEach(({ o, i }) => {
        const b = h('button', { class: 'chip chip-lg', onclick: () => {
          if (judged) return;
          blank.textContent = o; blank.classList.add(i === q.answer ? 'right' : 'wrong');
          list.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === q.options[q.answer]) x.classList.add('right'); });
          if (i !== q.answer) b.classList.add('picked-wrong');
          judge(i === q.answer, q.options[q.answer]);
        } }, o);
        list.append(b);
      });
      body.append(list);
    }

    if (q.type === 'sort') {
      const bins = q.bins.map(id => TERM_BY_ID[id]);
      const binLabel = b => env.lang === 'en' ? b.en : b.ja;
      const dirs = bins.length === 2 ? ['left', 'right'] : ['left', 'up', 'right'];
      const card = h('div', { class: 'swipe-card' }, h('div', { class: 'swipe-text', html: rb(tx(q.card)) }));
      const stage = h('div', { class: 'swipe-stage' },
        h('div', { class: 'swipe-guides n' + bins.length }, ...bins.map((b, i) => h('span', { class: 'guide g-' + dirs[i] }, binLabel(b)))),
        card);
      const btns = h('div', { class: 'bin-row n' + bins.length }, ...bins.map((b, i) => h('button', { class: 'bin', onclick: () => pick(i) },
        h('span', { class: 'bin-arrow' }, { left: '←', right: '→', up: '↑' }[dirs[i]]), h('span', { html: rb(`{${b.ja}|${b.kana}}`) }), env.lang === 'en' ? h('small', {}, b.en) : null)));
      body.append(stage, btns);
      function pick(i) {
        if (judged) return;
        card.classList.add('fly-' + dirs[i]);
        setTimeout(() => { card.classList.remove('fly-' + dirs[i]); card.classList.add('settled', i === q.answer ? 'right' : 'picked-wrong'); }, 420);
        btns.querySelectorAll('.bin').forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add('right'); else if (k === i) x.classList.add('picked-wrong'); });
        judge(i === q.answer, binLabel(bins[q.answer]));
      }
      // スワイプ
      let sx = 0, sy = 0, dx = 0, dy = 0, drag = false;
      card.addEventListener('pointerdown', e => { if (judged) return; drag = true; sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
      card.addEventListener('pointermove', e => {
        if (!drag) return; dx = e.clientX - sx; dy = e.clientY - sy;
        card.style.transform = `translate(${dx}px, ${Math.min(dy, 40)}px) rotate(${dx / 18}deg)`;
        stage.dataset.lean = Math.abs(dx) > 40 ? (dx < 0 ? 'left' : 'right') : (dy < -50 && bins.length === 3 ? 'up' : '');
      });
      const end = () => {
        if (!drag) return; drag = false; card.style.transition = ''; stage.dataset.lean = '';
        let dir = null;
        if (Math.abs(dx) > 90) dir = dx < 0 ? 'left' : 'right';
        else if (bins.length === 3 && dy < -90) dir = 'up';
        card.style.transform = '';
        if (dir) pick(dirs.indexOf(dir));
        dx = dy = 0;
      };
      card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    }

    if (q.type === 'order') {
      const items = q.steps.map((s, i) => ({ s, i }));
      let pool = shuffle(items);
      while (items.length > 1 && pool.every((x, k) => x.i === k)) pool = shuffle(items);
      const picked = [];
      const ans = h('ol', { class: 'order-answer' });
      const poolEl = h('div', { class: 'order-pool' });
      const check = h('button', { class: 'btn btn-primary', disabled: true, onclick: () => {
        const ok = picked.every((x, k) => x.i === k);
        ans.querySelectorAll('li').forEach((li, k) => li.classList.add(picked[k].i === k ? 'right' : 'picked-wrong'));
        judge(ok, q.steps.map((s, k) => `${k + 1}. ${tx(s)}`).join('\n'));
      } }, t.check);
      function draw() {
        ans.innerHTML = ''; poolEl.innerHTML = '';
        picked.forEach((x, k) => ans.append(h('li', { onclick: () => { if (judged) return; picked.splice(k, 1); pool.push(x); draw(); } }, h('span', { class: 'num' }, k + 1), h('span', { html: rb(tx(x.s)) }))));
        for (let k = picked.length; k < items.length; k++) ans.append(h('li', { class: 'slot' }, h('span', { class: 'num' }, k + 1)));
        pool.forEach((x, k) => poolEl.append(h('button', { class: 'order-item', onclick: () => { if (judged) return; pool.splice(k, 1); picked.push(x); draw(); } , html: rb(tx(x.s)) })));
        check.disabled = picked.length !== items.length;
      }
      draw();
      body.append(h('p', { class: 'help' }, t.orderHelp), ans, poolEl);
      actions.append(check);
    }

    if (q.type === 'pairs') {
      const left = shuffle(q.pairs.map((p, i) => ({ v: p[0], i })));
      const right = shuffle(q.pairs.map((p, i) => ({ v: p[1], i })));
      let selL = null, selR = null, mistakes = 0, done = 0;
      const colL = h('div', { class: 'pairs-col' }), colR = h('div', { class: 'pairs-col' });
      const mk = (side, x) => {
        const b = h('button', { class: 'pair', html: rb(typeof x.v === 'string' ? x.v : tx(x.v)), onclick: () => {
          if (judged || b.classList.contains('matched')) return;
          const col = side === 'L' ? colL : colR;
          col.querySelectorAll('.pair').forEach(y => y.classList.remove('sel'));
          b.classList.add('sel');
          if (side === 'L') selL = { x, b }; else selR = { x, b };
          if (selL && selR) {
            if (selL.x.i === selR.x.i) {
              const n = ++done;
              [selL.b, selR.b].forEach(y => { y.classList.remove('sel'); y.classList.add('matched'); y.dataset.n = n; });
              env.tick?.();
              if (done === q.pairs.length) judge(mistakes <= 1, null);
            } else {
              mistakes++;
              [selL.b, selR.b].forEach(y => { y.classList.remove('sel'); y.classList.add('shake'); setTimeout(() => y.classList.remove('shake'), 400); });
            }
            selL = selR = null;
          }
        } });
        return b;
      };
      left.forEach(x => colL.append(mk('L', x)));
      right.forEach(x => colR.append(mk('R', x)));
      body.append(h('p', { class: 'help' }, t.pairsHelp), h('div', { class: 'pairs' }, colL, colR));
    }
  });
}

// 三語マッチ（用語から動的生成）
export function makeMatch(termIds, lang, r = Math.random) {
  const ids = shuffle(termIds, r).slice(0, 4);
  const useDe = r() < 0.5;
  return {
    id: 'match', type: 'pairs', lec: null, terms: ids,
    q: { ja: useDe ? 'ドイツ語の原語と日本語訳を結べ。' : '英語と日本語訳を結べ。', en: useDe ? 'Match the German with the Japanese.' : 'Match the English with the Japanese.' },
    pairs: ids.map(id => { const x = TERM_BY_ID[id]; return [useDe ? x.de : x.en, `{${x.ja}|${x.kana}}`]; }),
    ex: { ja: ids.map(id => `${TERM_BY_ID[id].ja}＝${TERM_BY_ID[id].de}／${TERM_BY_ID[id].en}`).join('　'), en: ids.map(id => `${TERM_BY_ID[id].en} = ${TERM_BY_ID[id].ja} (${TERM_BY_ID[id].de})`).join('; ') },
    ref: 'Glossary',
  };
}
