/*
 * Checks the React Native chapter with real React Native code (frameworks-libraries-tools/reactnative/), in a real browser:
 *   - every live example starts without an error (or shows the one it promises: expect: 'must be rendered'), and passes its `tests`
 *   - every exercise and project of kind 'native': the solution passes every check, the starter does not
 *
 *   node tests/verify-reactnative.js                 run what changed, use the record for the rest
 *   node tests/verify-reactnative.js rn-lists ...    only these lessons
 *   node tests/verify-reactnative.js --recheck       run everything again
 *
 * Results are kept in tests/reactnative-verified.json, keyed by the program's text. Running needs Playwright with
 * Chromium. tests/verify.js calls this too, so CI (without a browser) only passes when the record is complete.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const dir = path.join(__dirname, '..', 'frameworks-libraries-tools');
const RECORD = path.join(__dirname, 'reactnative-verified.json');

function load() {
  const W = { LESSONS: [] };
  W.window = W;
  const ctx = vm.createContext(Object.assign(W, { console }));
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  [...html.matchAll(/<script src="(lessons\/[^"]+)"/g)].forEach((m) => vm.runInContext(fs.readFileSync(path.join(dir, m[1]), 'utf8'), ctx, { filename: m[1] }));
  return W.LESSONS;
}

async function verifyReactNative() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  const standalone = require.main === module, args = standalone ? process.argv.slice(2) : [];
  const recheck = args.includes('--recheck'), only = args.filter((a) => !/^--/.test(a));
  const lessons = load().filter((l) => l.apps || (l.exercises || []).concat(l.project || []).some((x) => x.kind === 'native'));
  const old = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : {};
  const record = {}, jobs = [], ids = new Set();
  const hash = (task) => crypto.createHash('sha1').update(JSON.stringify(task)).digest('hex').slice(0, 16);

  function add(label, x, code, tests, judge) {
    const task = { code, tests, os: x.os || 'ios', keyboard: !!x.keyboard, start: x.start || '' }, key = hash(task);
    if (old[key] && !recheck) { record[key] = old[key]; judge(old[key]); return; }
    jobs.push({ label, task, key, judge });
  }
  const passed = (r) => !r.error && r.results.length && r.results.every((x) => x.pass);
  lessons.forEach((l) => {
    if (only.length && !only.includes(l.id)) return;
    (l.apps || []).forEach((d) => {
      if (ids.has(d.id)) fail(`${d.id}: used twice`); ids.add(d.id);
      if (!d.title || !d.brief) fail(`${l.id}: the example ${d.id} needs a title and a brief`);
      add(`${l.id} example ${d.id}`, d, d.code, "test('starts', async () => { await wait(300); });\n" + (d.tests || ''), (r) => {
        const problems = [r.error].concat((r.logs || []).filter((x) => x.type === 'error').map((x) => x.text), r.results.map((x) => x.message)).filter(Boolean);
        if (!r.error && !d.expect) r.results.filter((x) => !x.pass).forEach((x) => fail(`${l.id} example ${d.id}: "${x.name}": ${x.message}`));
        if (d.expect ? !problems.some((p) => p.includes(d.expect)) : problems.length) fail(`${l.id} example ${d.id}: ${d.expect ? 'did not show the promised error "' + d.expect + '"' : problems[0].slice(0, 700)}`);
      });
    });
    [...(l.exercises || []), l.project].filter((x) => x && x.kind === 'native').forEach((x) => {
      if (ids.has(x.id)) fail(`${x.id}: used twice`); ids.add(x.id);
      add(`${x.id} solution`, x, x.solution, x.tests, (r) => {
        if (r.error) fail(`${x.id}: the solution has an error: ${r.error}`);
        else if (!r.results.length) fail(`${x.id}: no checks ran`);
        r.results.filter((c) => !c.pass).forEach((c) => fail(`${x.id}: the solution fails "${c.name}": ${c.message}`));
        const bad = (r.logs || []).filter((c) => c.type === 'error');
        if (bad.length) fail(`${x.id}: the solution shows an error: ${bad[0].text.slice(0, 700)}`);
      });
      add(`${x.id} starter`, x, x.starter, x.tests, (r) => {
        if (passed(r)) fail(`${x.id}: the starter already passes every check`);
        if (r.error && !x.starterError) fail(`${x.id}: the starter does not run: ${r.error.slice(0, 700)}`);
      });
    });
  });

  if (jobs.length) {
    let chromium = null;
    try { chromium = require('playwright').chromium; } catch (e) { /* CI has no browser */ }
    if (!chromium) jobs.forEach((j) => fail(`${j.label}: not in tests/reactnative-verified.json. Run node tests/verify-reactnative.js on a computer with Playwright and commit the record.`));
    else {
      const browser = await chromium.launch(), total = jobs.length;
      let n = 0;
      const work = async () => {
        const page = await browser.newPage({ viewport: { width: 400, height: 720 } });
        await page.goto('file://' + path.join(dir, 'index.html'));
        await page.evaluate(() => { document.body.innerHTML = '<div id="h"></div>'; });
        while (jobs.length) {
          const j = jobs.shift();
          let r;
          try {
            r = await page.evaluate((t) => window.RNPHONE.phone(document.getElementById('h'), { env: { os: t.os }, keyboard: t.keyboard, start: t.start || undefined, size: () => [360, 700] }).check(t.code, t.tests), j.task);
          } catch (e) { fail(`${j.label}: ${e.message.slice(0, 500)}`); continue; }
          if (/did not finish|could not start/.test(r.error || '')) { fail(`${j.label}: ${r.error}`); continue; }
          record[j.key] = { results: r.results, logs: r.logs.filter((x) => x.type === 'error').slice(0, 3) };
          if (r.error) record[j.key].error = r.error;
          const before = failures;
          j.judge(record[j.key]);
          if (failures > before) delete record[j.key];   // only good results are kept
          if (standalone && ++n % 20 === 0) console.log(`  ${n} of ${total}`);
        }
        await page.close();
      };
      await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, work));
      await browser.close();
    }
  }
  const keep = only.length ? Object.assign({}, old, record) : record;
  const text = '{\n' + Object.keys(keep).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(keep[k])).join(',\n') + '\n}\n';
  if (!fs.existsSync(RECORD) || fs.readFileSync(RECORD, 'utf8') !== text) fs.writeFileSync(RECORD, text);
  console.log(`Checked ${ids.size} React Native apps in ${only.length || lessons.length} lessons.`);
  return failures;
}
module.exports = { verifyReactNative };
if (require.main === module) verifyReactNative().then((f) => { console.log(f ? f + ' problem(s) found.' : 'Everything passes.'); process.exit(f ? 1 : 0); });
