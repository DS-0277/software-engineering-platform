/*
 * Checks the exercises of the DevOps course that run on the real Linux machine: the set-up works, the goals are not
 * reached at the start, and the solution, run as the learner, reaches all of them.
 *
 *   node tests/verify-devops-linux.js [id ...]      SHOW=1 prints what the solutions print
 *
 * Needs Playwright with Chromium, so it is not part of tests/verify.js. Run it after changing such an exercise.
 */
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const wanted = process.argv.slice(2), browser = await chromium.launch(), next = [];
  let problems = 0, done = 0, listed = false;
  const fail = (m) => { problems++; console.log('  ✗ ' + m); };
  await Promise.all([0, 1, 2].map(async () => {
    const page = await browser.newPage();
    await page.goto('file://' + path.join(__dirname, '..', 'devops', 'index.html'));
    const all = await page.evaluate(() => Object.keys(OPSUI.labs).filter((k) => OPSUI.labs[k].real).map((k) => [k, OPSUI.labs[k]])
      .concat(LESSONS.flatMap((l) => l.exercises.concat(l.project || [])).filter((t) => t.kind === 'linux').map((t) => [t.id, t])).map(([id, t]) => ({ id, setup: t.setup || '', run: (t.solution || {}).run || '', goals: (t.goals || []).map((g) => [g.t, g.sh]) })));
    if (!listed) { listed = true; next.push(...all.filter((t) => !wanted.length || wanted.includes(t.id))); }
    await page.evaluate(() => OPSLINUX.start());
    let t;
    while ((t = next.shift())) {
      done++;
      const sh = (s) => page.evaluate((x) => OPSLINUX.run(x), s), goals = async () => { const out = []; for (const g of t.goals) out.push((await sh(g[1])).code === 0); return out; };
      try {
        const set = await page.evaluate((s) => OPSLINUX.reset(s), t.setup);
        if (set.code || /not found|No such file|syntax error|cannot/.test(set.out)) fail(`${t.id}: set-up: ${set.code} ${set.out.slice(0, 300)}`);
        if (!t.goals.length) continue;
        const before = await goals(); if (before.some(Boolean)) fail(`${t.id}: reached at the start: ${t.goals.filter((g, i) => before[i]).map((g) => g[0]).join(' | ')}`);
        const r = await sh(`cat > /tmp/.sol <<'ENDSOL'\n${t.run}\nENDSOL\nsu - learner -c 'bash /tmp/.sol'; rm -f /tmp/.sol`);
        if (process.env.SHOW) console.log(`----- ${t.id}\n${r.out}`);
        const after = await goals(); if (!after.every(Boolean)) fail(`${t.id}: the solution misses: ${t.goals.filter((g, i) => !after[i]).map((g) => g[0]).join(' | ')}\n${process.env.SHOW ? '' : r.out.slice(-600)}`);
      } catch (e) { fail(`${t.id}: ${e.message.slice(0, 200)}`); await page.evaluate(() => OPSLINUX.reset('')).catch(() => {}); }
    }
  }));
  await browser.close();
  console.log(`Checked ${done} exercises on the real Linux machine: ${problems ? problems + ' problem(s)' : 'all good'}.`);
  process.exit(problems ? 1 : 0);
})();
