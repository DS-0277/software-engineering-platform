/*
 * Opens the reading page and the practice page of every lesson of the Building AI Agents course in a real browser, straight from disk,
 * and measures the text:
 * no word may leave its box, touch the edge of a coloured box, lie on top of other text or widen the page.
 *
 *   node tests/verify-building-ai-agents-visuals.js [lesson id ...]
 *
 * Needs Playwright with Chromium, so it is not part of tests/verify.js. Run it after changing a visual.
 */
const path = require('path');
const { chromium } = require('playwright');
const { load } = require('./verify-building-ai-agents');

const WIDTHS = [1280, 1000, 820, 600, 390, 330];

function measure() {
  const out = new Set(), texts = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.add('the page is wider than the screen: ' + document.documentElement.scrollWidth);
  const hidden = (e) => { for (; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.opacity === '0' || s.display === 'none') return true; const d = e.parentElement; if (d && d.tagName === 'DETAILS' && !d.open && e.tagName !== 'SUMMARY') return true; } return false; };
  const walker = document.createTreeWalker(document.querySelector('.main') || document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const e = n.parentElement;
    // a spreadsheet cuts long text at the edge of its cell, as the real ones do
    if (e.closest('.sh-main')) continue;
    // Lesson 21.3 shows a page whose name is cut off: that is the fault the agent has to find
    if (e.closest('[data-cut]')) continue;
    if (!n.data.trim() || e.closest('script, style, textarea, .ed-hl, svg, [class^="ed-"]') || hidden(e)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    // what a scrolling box hides cannot overlap anything
    let top = -1e9, bottom = 1e9, left = -1e9, right = 1e9;
    for (let b = e; b && b !== document.body; b = b.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(b).overflowY)) { const r = b.getBoundingClientRect(); top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); }
    for (let b = e; b && b !== document.body; b = b.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(b).overflowX)) { const r = b.getBoundingClientRect(); left = Math.max(left, r.left); right = Math.min(right, r.right); }
    // the total of a long table stays at the bottom while the rows scroll under it
    const foot = e.closest('tbody') && e.closest('table').querySelector('tfoot td'); if (foot) bottom = Math.min(bottom, foot.getBoundingClientRect().top);
    for (const q of range.getClientRects()) if (q.width > 1 && q.top < bottom - 6 && q.bottom > top + 6) texts.push({ q, top: Math.max(q.top, top), bottom: Math.min(q.bottom, bottom), left: Math.max(q.left, left), right: Math.min(q.right, right), e, t: n.data.trim().slice(0, 30), pre: !!e.closest('pre') });
  }
  for (const x of texts) {
    for (let e = x.e; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (/auto|scroll/.test(s.overflowX)) break;             // this box scrolls sideways
      if (s.display === 'inline') continue;                    // a code chip inside a sentence
      const box = e.getBoundingClientRect(), painted = s.backgroundColor !== 'rgba(0, 0, 0, 0)';
      if (!painted && s.overflowX === 'visible') continue;
      if (x.q.right > box.right + 1 || x.q.left < box.left - 1 || x.q.bottom > box.bottom + 3 || x.q.top < box.top - 3) out.add('leaves its box: ' + x.t);
      else if (painted && parseFloat(s.borderRadius) > 6 && (x.q.left - box.left < 2 || box.right - x.q.right < 0.5)) out.add('touches the edge: ' + x.t);
      break;
    }
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(texts[i].bottom, texts[j].bottom) - Math.max(texts[i].top, texts[j].top) > 5) out.add('overlaps: ' + texts[i].t + ' / ' + texts[j].t);
  }
  // the words inside the charts
  document.querySelectorAll('svg.ch-svg, .ch svg').forEach((g) => {
    const m = g.getBoundingClientRect(), T = [...g.querySelectorAll('text')].filter((e) => !hidden(e)).map((e) => [e.textContent, e.getBoundingClientRect(), e]).filter((x) => x[1].width);
    T.forEach(([t, r]) => { if (r.left < m.left - 2 || r.right > m.right + 2 || r.top < m.top - 2 || r.bottom > m.bottom + 2) out.add('leaves the chart: ' + t); });
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i][1], b = T[j][1]; if (/rotate/.test((T[i][2].getAttribute('transform') || '') + (T[j][2].getAttribute('transform') || ''))) continue; if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4) out.add('overlaps in the chart: ' + T[i][0] + ' / ' + T[j][0]); }
  });
  return [...out].slice(0, 6);
}

(async () => {
  const wanted = process.argv.slice(2), ids = load().W.LESSONS.map((l) => l.id).filter((id) => !wanted.length || wanted.includes(id));
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  let problems = 0;
  const next = ids.slice();
  await Promise.all([0, 1, 2].map(async () => {
    const page = await browser.newPage();
    let id;
    page.on('pageerror', (e) => { problems++; console.log(`  ✗ ${id}: ${e.message.slice(0, 200)}`); });
    while ((id = next.shift())) {
      for (const part of ['', '/practice']) {
        const at = id + part;
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto('file://' + path.join(__dirname, '..', 'building-ai-agents', 'index.html') + '#/lesson/' + at);
        await page.reload();
        await page.waitForTimeout(500);
        for (const h of await page.$$('.visual, .dk-wait')) { await h.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(60); }
        await page.waitForTimeout(400);
        const empty = await page.evaluate(() => [...document.querySelectorAll('.visual')].filter((v) => !v.querySelector('.k3-wrap, .ki, .kl, .dk') || v.querySelector('.v-host > .empty')).length);
        if (empty || (!part && !await page.$('.visual'))) { problems++; console.log(`  ✗ ${at}: a visual did not appear`); }
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          await page.waitForTimeout(80);
          for (const p of await page.evaluate(measure)) { problems++; console.log(`  ✗ ${at} at ${width} px: ${p}`); }
        }
      }
    }
  }));
  await browser.close();
  console.log(`Measured ${ids.length} lessons at ${WIDTHS.length} widths: ${problems ? problems + ' problem(s)' : 'no text leaves its box or overlaps'}.`);
  process.exit(problems ? 1 : 0);
})();
