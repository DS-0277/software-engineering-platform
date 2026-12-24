/*
 * Checks the shared Kotlin of the Kotlin Multiplatform chapter (Frameworks course, Chapter 27) with the real Kotlin compiler (kotlin/vendor/).
 *
 *   node tests/verify-kmp.js [lesson ids] [--recheck] [--show]     needs Node 22 or newer for programs that are not in the record
 *
 * Every live example runs for Android and for the iPhone, every solution passes its checks on both, and no starting code does.
 * Results are kept in tests/kmp-verified.json, by the text of the program. It also notices when the code of the Compose apps
 * (kmp/compose/apps.js) has changed since tools/build-kmp.js compiled them. tests/verify.js calls this as part of the full run.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const os = require('os');
const crypto = require('crypto');
const { fork } = require('child_process');

const course = path.join(__dirname, '..', 'frameworks-libraries-tools');
const RECORD = path.join(__dirname, 'kmp-verified.json');
const PHONES = ['android', 'ios'];

function load() {
  const W = { LESSONS: [], VIS: { list: [], widgets: {}, diagrams: {} } };
  W.window = W;
  const ctx = vm.createContext(W);
  const html = fs.readFileSync(path.join(course, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="((?:lessons|kmp)\/[^"]+)"/g)].map((m) => m[1]).filter((f) => !/kmprun|kmpframe|final-quiz/.test(f));
  files.concat('kmp/compose/vendor/list.js').forEach((f) => vm.runInContext((/vendor/.test(f) ? 'var self = window;\n' : '') + fs.readFileSync(path.join(course, f), 'utf8'), ctx, { filename: f }));
  return W;
}

async function verifyKmp() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  ✗ ' + m); };
  const args = process.argv.slice(2), only = args.filter((a) => /^km/.test(a)), show = args.includes('--show'), recheck = args.includes('--recheck');
  const W = load(), J = W.KMPJOIN, ids = new Set(), old = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : {}, record = {};
  const jobs = [], count = { examples: 0, exercises: 0, apps: 0 };
  const program = (label, code, tests, phone, then) => {
    const b = J.join(code, phone, { tests: !!tests });
    const done = (r) => { if (r.error) r = Object.assign({}, r, { error: J.explain(r.error, b) }); if (show) console.log(`--- ${label} on ${phone}\n${r.out}${r.error ? '\n' + r.error : ''}`); then(r); };
    if (b.error) { done({ out: '', error: b.error, results: [] }); return; }
    const key = crypto.createHash('sha1').update(b.source + '\0' + (tests || '')).digest('hex').slice(0, 16);
    if (old[key] && !recheck) { record[key] = old[key]; done(old[key]); return; }
    jobs.push({ key, label, code: b.source, tests: tests || '', done });
  };
  const both = (label, code, tests, then) => { const got = {}; PHONES.forEach((p) => program(label, code, tests, p, (r) => { got[p] = r; if (got.android && got.ios) then(got); })); };

  W.LESSONS.forEach((l) => {
    if (only.length && !only.includes(l.id)) return;
    (l.shared || []).forEach((d) => {
      count.examples++;
      if (!d.id || !d.title || !d.code) fail(`${l.id}: a live example needs id, title and code`);
      if (ids.has(d.id)) fail(`${l.id}: the id ${d.id} is used twice`);
      ids.add(d.id);
      both(`${l.id} ${d.id}`, d.code, '', (got) => PHONES.forEach((p) => {
        if (got[p].error) fail(`${l.id} ${d.id} on ${p}: ${got[p].error}`);
        else if (!got[p].out) fail(`${l.id} ${d.id} on ${p}: prints nothing`);
      }));
    });
    (l.screens || []).forEach((d) => {
      count.apps++;
      const app = W.KMPAPP.find(d.app);
      if (!app) { fail(`${l.id} ${d.id}: no app ${d.app} in kmp/compose/apps.js`); return; }
      Object.keys(d.picks || {}).forEach((s) => { if (!app.slots[s] || !app.slots[s].options[d.picks[s]]) fail(`${l.id} ${d.id}: ${d.app} has no switch ${s} ${d.picks[s]}`); });
    });
    [...(l.exercises || []), l.project].filter((x) => x && x.kind === 'kmp').forEach((x) => {
      count.exercises++;
      const label = `${l.id} ${x.id}`;
      if (!x.title || !x.instructions || !x.hint || !x.starter || !x.solution || !x.tests) { fail(`${label}: needs title, instructions, starter, solution, tests and hint`); return; }
      both(label + ' solution', x.solution, x.tests, (got) => PHONES.forEach((p) => {
        if (got[p].error) fail(`${label} solution on ${p}: ${got[p].error}`);
        else if (!got[p].results.length) fail(`${label} solution on ${p}: no checks ran`);
        got[p].results.filter((c) => !c.pass).forEach((c) => fail(`${label} solution on ${p}: "${c.name}": ${c.message}`));
      }));
      both(label + ' starter', x.starter, x.tests, (got) => { if (PHONES.every((p) => !got[p].error && got[p].results.every((c) => c.pass))) fail(`${label}: the starting code already passes`); });
    });
  });
  if (W.KMP_BUILT !== W.KMPAPP.stamp()) fail('kmp/compose/apps.js has changed since its apps were compiled. Run node tools/build-kmp.js <work folder>.');

  // one program that is needed twice is compiled once
  const work = new Map();
  jobs.forEach((j) => { if (!work.has(j.key)) work.set(j.key, []); work.get(j.key).push(j); });
  const queue = [...work.values()];
  if (queue.length && Number(process.versions.node.split('.')[0]) < 22) queue.splice(0).forEach((js) => fail(`${js[0].label}: not in tests/kmp-verified.json. Run node tests/verify-kmp.js with Node 22 or newer and commit the record.`));
  const total = queue.length;
  await Promise.all(Array.from({ length: Math.min(total, 3, Math.max(1, os.cpus().length - 1)) }, async () => {
    let child = null, uses = 0;
    while (queue.length) {
      const js = queue.shift(), j = js[0];
      if (!child || ++uses > 40) { if (child) child.kill(); uses = 0; child = fork(path.join(__dirname, 'kotlin-host.js'), [], { execArgv: ['--experimental-wasm-exnref', '--stack-size=3900', '--max-old-space-size=1400'], stdio: ['ignore', 'ignore', 'inherit', 'ipc'] }); }
      const res = await new Promise((ok) => {
        const timer = setTimeout(() => { child.kill('SIGKILL'); child = null; ok({ logs: [], results: [], error: 'It was stopped after 60 seconds.' }); }, 60000);
        child.once('message', (m) => { clearTimeout(timer); ok(m.res); });
        child.send({ id: 1, code: j.code, tests: j.tests, inputs: [] });
      });
      if (/^HOST:/.test(res.error || '')) { fail(`${j.label}: ${res.error.slice(0, 400)}`); continue; }
      const r = { out: res.logs.map((l) => l.text).join('\n'), results: res.results };
      if (res.error) r.error = res.error;
      if (!/was stopped/.test(r.error || '')) record[j.key] = r;
      js.forEach((x) => x.done(r));
    }
    if (child) child.kill();
  }));
  const keep = only.length ? Object.assign({}, old, record) : record;
  const text = '{\n' + Object.keys(keep).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(keep[k])).join(',\n') + '\n}\n';
  if (!fs.existsSync(RECORD) || fs.readFileSync(RECORD, 'utf8') !== text) fs.writeFileSync(RECORD, text);
  console.log(`  Kotlin Multiplatform chapter: ${count.examples} live examples, ${count.exercises} exercises, ${count.apps} Compose apps (${total} programs compiled now, the rest from the record).`);
  return failures;
}

module.exports = { verifyKmp };
if (require.main === module) verifyKmp().then((n) => { console.log(n ? `${n} problem(s) found.` : 'The Kotlin Multiplatform chapter passes.'); process.exit(n ? 1 : 0); });
