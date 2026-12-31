/*
 * Checks the live HTML and CSS benches of the UX/UI Design course in Chromium: no goal is reached at the start, and the solution reaches all of them.
 *   node tests/verify-ux-ui-design-live.js [lesson id ...]        Needs Playwright, so it is not part of tests/verify.js.
 */
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0;
  await p.goto('file://' + path.join(__dirname, '..', 'ux-ui-design', 'index.html')); await p.waitForTimeout(400);
  const R = await p.evaluate(async (only) => {
    const out = [], D = window.DESK, jobs = Object.entries(D.labs).filter((x) => x[1].kind === 'live'); window.LESSONS.forEach((l) => { if (!only.length || only.includes(l.id)) l.exercises.concat(l.project || []).forEach((t) => { if (t.kind === 'live') jobs.push([t.id, t]); }); });
    for (const [id, t] of jobs) { if (!(t.goals || []).length) continue; const a = await D.liveCheck(t), z = await D.liveCheck(t, t.solution); a.res.forEach((r, i) => { if (r && !a.keep[i]) out.push(id + ': reached at the start: ' + a.goals[i]); }); z.res.forEach((r, i) => { if (!r) out.push(id + ': the solution misses: ' + z.goals[i] + (z.why[i] ? ' (' + z.why[i] + ')' : '')); }); if (z.wide) out.push(id + ': the solution is wider than its page'); }
    return { n: jobs.length, out };
  }, process.argv.slice(2));
  R.out.forEach((x) => { bad++; console.log('  ✗ ' + x); }); console.log(`${R.n} live benches: ${bad ? bad + ' problem(s)' : 'all good'}.`); await b.close(); process.exit(bad ? 1 : 0);
})();
