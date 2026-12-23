/*
 * Checks the Flutter chapter with real Flutter (frameworks-libraries-tools/flutter/vendor/), in a real browser:
 *   - every live example compiles and starts without a framework error (or shows the one it promises: expect: 'overflowed'),
 *     and passes its own `tests`, if it has any
 *   - every exercise and project: the solution passes every check, the starter does not
 *   - every live example and exercise has a picture for a phone that is still off (flutter/shots/<id>.jpg)
 *
 *   node tests/verify-flutter.js                 run what changed, use the record for the rest
 *   node tests/verify-flutter.js fl-layout ...   only these lessons
 *   node tests/verify-flutter.js --recheck       run everything again
 *
 * Results are kept in tests/flutter-verified.json, keyed by the program's text. Running needs Playwright with
 * Chromium. tests/verify.js calls this too, so CI (without a browser) only passes when the record is complete.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const dir = path.join(__dirname, '..', 'frameworks-libraries-tools');
const RECORD = path.join(__dirname, 'flutter-verified.json');
const SHOTS = path.join(dir, 'flutter', 'shots');
const SIZE = { phone: [360, 660], tablet: [820, 620], desktop: [1180, 700] };

function load() {
  const W = { LESSONS: [] };
  W.window = W;
  const ctx = vm.createContext(Object.assign(W, { console }));
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  [...html.matchAll(/<script src="(lessons\/[^"]+)"/g)].forEach((m) => vm.runInContext(fs.readFileSync(path.join(dir, m[1]), 'utf8'), ctx, { filename: m[1] }));
  return W.LESSONS;
}

async function verifyFlutter() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  const args = process.argv.slice(2), recheck = args.includes('--recheck');
  const standalone = require.main === module, only = standalone ? args.filter((a) => /^fl-/.test(a)) : [];
  const lessons = load().filter((l) => (l.phones || (l.exercises || []).concat(l.project || []).some((x) => x.kind === 'flutter')));
  const old = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : {};
  const record = {}, jobs = [], shots = new Set();
  const hash = (...parts) => crypto.createHash('sha1').update(JSON.stringify(parts)).digest('hex').slice(0, 16);

  function add(label, task, judge) {
    const key = hash(task.code, task.tests || '');
    if (task.shot) shots.add(task.shot);
    const haveShot = !task.shot || fs.existsSync(path.join(SHOTS, task.shot + '.jpg'));
    if (old[key] && !(old[key].error && !task.mayFail) && haveShot && !recheck) { record[key] = old[key]; judge(old[key]); return; }
    jobs.push({ label, task, key, judge });
  }
  const passed = (r) => !r.error && r.results.length && r.results.every((x) => x.pass);
  const ids = new Set();
  lessons.forEach((l) => {
    if (only.length && !only.includes(l.id)) return;
    (l.phones || []).forEach((d) => {
      if (ids.has(d.id)) fail(`${d.id}: used twice`); ids.add(d.id);
      if (!d.title || !d.brief) fail(`${l.id}: the example ${d.id} needs a title and a brief`);
      add(`${l.id} example ${d.id}`, { code: d.code, tests: (d.tests || '') + "\ncheck('starts', (t) { expect(find.byType(View), findsWidgets); });", shot: d.id, device: d.device }, (r) => {
        const problems = (r.logs || []).filter((x) => x.type === 'error').map((x) => x.text);
        if (r.error) fail(`${l.id} example ${d.id}: ${r.error}`);
        r.results.filter((x) => !x.pass).forEach((x) => fail(`${l.id} example ${d.id}: "${x.name}": ${x.message}`));
        if (d.expect ? !problems.some((p) => p.includes(d.expect)) : problems.length) fail(`${l.id} example ${d.id}: ${d.expect ? 'did not show the promised error "' + d.expect + '"' : problems[0].slice(0, 700)}`);
      });
    });
    [...(l.exercises || []), l.project].filter((x) => x && x.kind === 'flutter').forEach((x) => {
      if (ids.has(x.id)) fail(`${x.id}: used twice`); ids.add(x.id);
      add(`${x.id} solution`, { code: x.solution, tests: x.tests, shot: x.id, device: x.device }, (r) => {
        if (r.error) fail(`${x.id}: the solution has an error: ${r.error}`);
        else if (!r.results.length) fail(`${x.id}: no checks ran`);
        r.results.filter((c) => !c.pass).forEach((c) => fail(`${x.id}: the solution fails "${c.name}": ${c.message}`));
        const bad = (r.logs || []).filter((c) => c.type === 'error');
        if (bad.length && !x.allowErrors) fail(`${x.id}: the solution shows an error: ${bad[0].text.slice(0, 700)}`);
      });
      add(`${x.id} starter`, { code: x.starter, tests: x.tests, device: x.device, mayFail: x.starterError }, (r) => {
        if (passed(r)) fail(`${x.id}: the starter already passes every check`);
        if (r.error && !x.starterError) fail(`${x.id}: the starter does not run: ${r.error.slice(0, 700)}`);
      });
    });
  });

  if (jobs.length) {
    let chromium = null;
    try { chromium = require('playwright').chromium; } catch (e) { /* CI has no browser */ }
    if (!chromium) jobs.forEach((j) => fail(`${j.label}: not in tests/flutter-verified.json. Run node tests/verify-flutter.js on a computer with Playwright and commit the record.`));
    else {
      fs.mkdirSync(SHOTS, { recursive: true });
      const browser = await chromium.launch(), total = jobs.length;
      let n = 0;
      const work = async () => {
        const page = await browser.newPage({ viewport: { width: 1200, height: 720 } });
        await page.goto('file://' + path.join(dir, 'index.html'));
        await page.evaluate(() => { document.body.innerHTML = '<div id="h" style="position:fixed;left:0;top:0;background:#f3eadb"></div>'; window.PHONE = window.FLUTTER.phone(document.getElementById('h')); });
        while (jobs.length) {
          const j = jobs.shift(), [w, h] = SIZE[j.task.device || 'phone'];
          let r;
          try {
            await page.evaluate(([w, h]) => { const s = document.getElementById('h').style; s.width = w + 'px'; s.height = h + 'px'; }, [w, h]);
            r = await page.evaluate((t) => window.PHONE.check(t.code, t.tests), j.task);
            if (j.task.shot && !r.error) {
              // a picture of the app as it looks right after it starts
              const s = await page.evaluate((c) => window.PHONE.run(c), j.task.code);
              if (!s.error) { await page.waitForTimeout(j.task.device === 'desktop' ? 900 : 700); await page.screenshot({ path: path.join(SHOTS, j.task.shot + '.jpg'), type: 'jpeg', quality: 70, clip: { x: 0, y: 0, width: w, height: h } }); }
            }
          } catch (e) { fail(`${j.label}: ${e.message.slice(0, 500)}`); continue; }
          if (/took|did not finish/.test(r.error || '')) { fail(`${j.label}: ${r.error}`); continue; }
          record[j.key] = { results: r.results, logs: r.logs.filter((x) => x.type === 'error').slice(0, 3) };
          if (r.error) record[j.key].error = r.error;
          const before = failures;
          j.judge(record[j.key]);
          if (failures > before) delete record[j.key];   // only good results are kept
          if (standalone && ++n % 10 === 0) console.log(`  ${n} of ${total}`);
        }
        await page.close();
      };
      await Promise.all(Array.from({ length: Math.min(3, jobs.length) }, work));
      await browser.close();
    }
  }
  const keep = only.length ? Object.assign({}, old, record) : record;
  const text = '{\n' + Object.keys(keep).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(keep[k])).join(',\n') + '\n}\n';
  if (!fs.existsSync(RECORD) || fs.readFileSync(RECORD, 'utf8') !== text) fs.writeFileSync(RECORD, text);
  shots.forEach((s) => { if (!fs.existsSync(path.join(SHOTS, s + '.jpg'))) fail(`flutter/shots/${s}.jpg is missing`); });
  console.log(`Checked ${ids.size} Flutter apps in ${only.length || lessons.length} lessons.`);
  return failures;
}
module.exports = { verifyFlutter };
if (require.main === module) verifyFlutter().then((f) => { console.log(f ? f + ' problem(s) found.' : 'Everything passes.'); process.exit(f ? 1 : 0); });
