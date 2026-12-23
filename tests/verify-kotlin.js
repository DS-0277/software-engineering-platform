/*
 * Checks the Kotlin course with the real Kotlin compiler (kotlin/vendor/).
 *
 *   node tests/verify-kotlin.js              check everything; programs that did not change use the record
 *   node tests/verify-kotlin.js --show id    also print what every example of a lesson prints
 *
 * Compiling a program takes a second or two, so results are kept in tests/kotlin-verified.json,
 * keyed by the program's text and the engine's version. A program that is not in the record is
 * compiled and added, which needs Node 22 or newer. tests/verify.js calls this as part of the full
 * run, so CI (with an older Node) only passes when the record is complete.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { fork } = require('child_process');

const root = path.join(__dirname, '..');
const ktRoot = path.join(root, 'kotlin');
const RECORD = path.join(__dirname, 'kotlin-verified.json');

function load() {
  const W = { LESSONS: [] };
  W.kt = function () {
    return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`').replace(/^\n/, '').replace(/\s+$/, '');
  };
  const ctx = vm.createContext({ window: W, kt: W.kt, console });
  const html = fs.readFileSync(path.join(ktRoot, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="(lessons\/[^"]+)"/g)].map((m) => m[1]);
  files.forEach((f) => vm.runInContext(fs.readFileSync(path.join(ktRoot, f), 'utf8'), ctx, { filename: f }));
  return { W, html, files };
}

/* a few compilers in child processes */
function pool(size) {
  const waiting = [], idle = [];
  let stopped = false;
  function spawn() {
    const child = fork(path.join(__dirname, 'kotlin-host.js'), [], { execArgv: ['--experimental-wasm-exnref', '--stack-size=3900', '--max-old-space-size=1400'], stdio: ['ignore', 'ignore', 'pipe', 'ipc'] });
    let err = '';
    child.stderr.on('data', (d) => { err = (err + d).slice(-2000); });
    child.on('message', (m) => { const job = child.job; child.job = null; clearTimeout(child.timer); job.done(m.res); next(child); });
    child.on('exit', () => {
      const job = child.job;
      child.dead = true; clearTimeout(child.timer);
      if (job) { job.done({ logs: [], results: [], warnings: [], error: child.slow ? 'Your program ran for more than 6 seconds, so it was stopped. Is there a loop that never ends?' : 'HOST: the compiler process ended. ' + err, ranTests: false }); }
      if (!stopped && waiting.length && (job || child.count === undefined)) next(spawn());
    });
    child.fresh = true;
    return child;
  }
  function next(child) {
    if (child.dead) return;
    if (waiting.length && (child.count = (child.count || 0) + 1) > 40) { child.dead = true; child.kill(); next(spawn()); return; } // a compiler never gives memory back
    const job = waiting.shift();
    if (!job) { idle.push(child); return; }
    child.job = job;
    child.timer = setTimeout(() => { child.slow = true; child.kill('SIGKILL'); }, child.fresh ? 60000 : 25000);
    child.fresh = false;
    child.send(Object.assign({ id: 1 }, job.program));
  }
  return {
    run(program) {
      return new Promise((done) => {
        waiting.push({ program, done });
        const child = idle.pop();
        if (child) next(child);
        else if (size > 0) { size--; next(spawn()); }
      });
    },
    stop() { stopped = true; idle.forEach((c) => c.kill()); }
  };
}

async function verifyKotlin() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  ✗ ' + m); };
  const { W, html } = load();
  const lessons = W.LESSONS, chapters = W.CHAPTERS || [];
  const show = process.argv.includes('--show') ? process.argv.slice(process.argv.indexOf('--show') + 1) : [];
  const engineVersion = crypto.createHash('sha1').update(fs.readFileSync(path.join(ktRoot, 'ktengine.js'), 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '').replace(/\s+/g, ' '))
    .update(fs.readFileSync(path.join(ktRoot, 'vendor', 'kotlin-meta.js'))).digest('hex').slice(0, 8);
  const old = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : { programs: {} };
  const record = { engine: engineVersion, programs: {} };
  // an engine change only matters for the helpers it adds; --recheck compiles everything again
  const recheck = process.argv.includes('--recheck');
  const canCompile = Number(process.versions.node.split('.')[0]) >= 22;
  const workers = canCompile ? pool(Math.max(1, Math.min(4, os.cpus().length - (process.env.KT_SPARE ? 2 : 0)))) : null;
  let compiled = 0, finished = 0;
  const jobs = [];

  function run(label, program, then) {
    const key = crypto.createHash('sha1').update(JSON.stringify([program.code, program.tests || '', program.inputs || []])).digest('hex').slice(0, 16);
    if (record.programs[key]) { jobs.push(Promise.resolve(record.programs[key]).then(then)); return; }
    if (/ran for more than/.test((old.programs[key] || {}).error || '') && !/while \(true\)/.test(program.code)) delete old.programs[key];
    if (/KLIB loader/.test(JSON.stringify(old.programs[key] || ''))) delete old.programs[key];
    if (old.programs[key] && !recheck) { record.programs[key] = old.programs[key]; jobs.push(Promise.resolve(old.programs[key]).then(then)); return; }
    if (!workers) { fail(`${label}: not in tests/kotlin-verified.json. Run node tests/verify-kotlin.js with Node 22 or newer and commit the record.`); return; }
    compiled++;
    jobs.push(workers.run(program).then((res) => {
      if (/^HOST:/.test(res.error || '')) { fail(`${label}: ${res.error.slice(0, 600)}`); return; }
      // a busy computer can make a good program look endless, so only a program with an endless loop may be recorded as one
      if (/ran for more than/.test(res.error || '') && !/while \(true\)/.test(program.code)) { fail(`${label}: it was stopped after 6 seconds. Run this check again.`); return; }
      const r = { out: res.logs.map((l) => (l.type === 'log' ? '' : l.type + ': ') + l.text).join('\n') };
      if (res.error) r.error = res.error;
      if ((res.warnings || []).length) r.warnings = res.warnings.map((w) => w.line + ': ' + w.message);
      if (res.ranTests) r.results = res.results.map((x) => (x.pass ? { name: x.name, pass: true } : x));
      record.programs[key] = r;
      if (++finished % 10 === 0) save(Object.assign({}, old.programs, record.programs));
      then(r);
    }));
  }

  // saved now and then too, so an interrupted run continues where it stopped
  function save(programs) {
    const text = '{"engine":' + JSON.stringify(engineVersion) + ',"programs":{\n' + Object.keys(programs).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(programs[k])).join(',\n') + '\n}}\n';
    if (!fs.existsSync(RECORD) || fs.readFileSync(RECORD, 'utf8') !== text) fs.writeFileSync(RECORD, text);
  }

  // List<Int> written straight into a text would be read as an HTML tag and vanish
  const stray = (label, ...texts) => texts.flat().forEach((x) => { const m = /<(?!\/?[a-z][a-z0-9]*[\s>/])[^\s=<]/.exec(String(x || '').replace(/<!--/g, '')); if (m) fail(`${label}: write &lt; instead of < in "${String(x).slice(m.index, m.index + 30)}"`); });
  lessons.forEach((l) => {
    stray(l.id, l.title, l.summary, (l.sections || []).map((s) => [s.heading, s.html, s.tip]).flat(), (l.quiz || []).map((q) => [q.q, q.explain, q.options]).flat(2));
    [...(l.exercises || []), l.project].filter(Boolean).forEach((x) => stray(x.id, x.instructions));
  });

  const checked = { examples: 0, exercises: 0, projects: 0, questions: 0 };
  function checkQuiz(label, questions) {
    (questions || []).forEach((q, i) => {
      checked.questions++;
      if (!q.q || !Array.isArray(q.options) || q.options.length < 2) fail(`${label} question ${i + 1}: missing text or options`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${label} question ${i + 1}: answer index is out of range`);
      else if (new Set(q.options).size !== q.options.length) fail(`${label} question ${i + 1}: two options are the same`);
      if (!q.explain) fail(`${label} question ${i + 1}: add an explanation`);
    });
  }
  const ids = new Set(), lessonIds = new Set();
  function checkTask(task, label) {
    if (!task.id || !task.title || !task.instructions) fail(`${label}: needs id, title and instructions`);
    if (ids.has(task.id)) fail(`duplicate id ${task.id}`);
    ids.add(task.id);
    if (!task.hint) fail(`${task.id}: add a hint`);
    if (!task.tests || !task.solution || task.starter === undefined) { fail(`${task.id}: needs a starter, a solution and tests`); return; }
    run(`${task.id} solution`, { code: task.solution, tests: task.tests, inputs: task.inputs }, (r) => {
      const bad = (r.results || []).filter((x) => !x.pass);
      if (r.error) fail(`${task.id}: solution has an error: ${r.error}`);
      else if (!r.results || !r.results.length) fail(`${task.id}: has no checks`);
      else if (bad.length) fail(`${task.id}: solution fails "${bad[0].name}": ${bad[0].message}`);
      if (r.warnings) fail(`${task.id}: solution has a compiler warning, line ${r.warnings[0]}`);
    });
    run(`${task.id} starter`, { code: task.starter, tests: task.tests, inputs: task.inputs }, (r) => {
      if (!r.error && r.results && r.results.length && r.results.every((x) => x.pass)) fail(`${task.id}: the starter code already passes every check`);
    });
  }

  for (const lesson of lessons) {
    if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.summary || !(lesson.sections || []).length) fail(`${lesson.id}: needs a summary and sections`);
    for (const section of lesson.sections || []) {
      if (!section.heading || !section.html) fail(`${lesson.id}: a section needs a heading and text`);
      (section.examples || []).forEach((ex, i) => {
        if (ex.noRun) return;
        checked.examples++;
        const where = `${lesson.id}: example ${i + 1} in "${section.heading}"`;
        run(where, { code: ex.code, inputs: ex.inputs }, (r) => {
          if (show.includes(lesson.id) || show.includes('all')) console.log(`--- ${where}\n${r.out}${r.error ? '\n[' + r.error + ']' : ''}${r.warnings ? '\n(warnings: ' + r.warnings.join(' | ') + ')' : ''}`);
          if (ex.expectError ? !r.error : r.error) fail(`${where}: ${r.error || 'was expected to show an error but did not'}`);
          if (!r.error && !r.out && !ex.silent) fail(`${where} prints nothing (is main() a start function? is something missing?)`);
          if (r.warnings && !ex.warns) fail(`${where}: compiler warning, line ${r.warnings[0]}`);
          if (ex.expect !== undefined && r.out !== ex.expect) fail(`${where} printed ${JSON.stringify(r.out)}, expected ${JSON.stringify(ex.expect)}`);
        });
      });
    }
    (lesson.exercises || []).forEach((e) => { checked.exercises++; checkTask(e, `${lesson.id} exercise`); });
    if (lesson.project) { checked.projects++; checkTask(lesson.project, `${lesson.id} project`); }
    if (lesson.quiz) checkQuiz(lesson.title, lesson.quiz);
    if (!(lesson.exercises || []).length || !(lesson.quiz || []).length) fail(`${lesson.id}: needs exercises and a quiz`);
  }
  if (W.FINAL_QUIZ) checkQuiz('Kotlin final exam', W.FINAL_QUIZ.questions);
  else fail('kotlin/lessons/final-quiz.js (FINAL_QUIZ) is missing');

  const listed = new Set();
  chapters.forEach((c) => c.lessons.forEach((id) => {
    if (!lessonIds.has(id)) fail(`chapter "${c.title}" lists a lesson that does not exist: ${id}`);
    if (listed.has(id)) fail(`lesson ${id} is listed in two chapters`);
    listed.add(id);
  }));
  lessonIds.forEach((id) => { if (!listed.has(id)) fail(`lesson ${id} is not in any chapter (kotlin/lessons/chapters.js)`); });
  // files on disk that index.html does not load
  ['lessons', 'visuals'].forEach((d) => fs.readdirSync(path.join(ktRoot, d), { recursive: true }).forEach((f) => {
    const rel = d + '/' + String(f).split(path.sep).join('/');
    if (rel.endsWith('.js') && !/visuals\/sets\//.test(rel) && !html.includes(`src="${rel}"`)) fail(`kotlin/index.html does not load ${rel}: run node tools/kotlin-index.js`);
  }));

  verifyVisuals(lessons, html, fail, run, W.FINAL_QUIZ && W.FINAL_QUIZ.questions);
  await Promise.all(jobs);
  if (workers) workers.stop();
  if (canCompile) save(record.programs);
  console.log(`\nKotlin course: checked ${chapters.length} chapters, ${lessons.length} lessons, ${checked.examples} examples, ${checked.exercises} exercises, ${checked.projects} projects, ${checked.questions} quiz questions (${compiled} programs compiled, the rest unchanged since they were last checked).`);
  return failures;
}

/* pictures, labs and 3D scenes: do they load, do they exist, is every one used? */
function verifyVisuals(lessons, html, fail, run, exam) {
  const reg = {};
  const fakeEl = () => ({ style: {}, classList: { add() {} }, appendChild() {} });
  const ctx = { document: { currentScript: null, createElement: fakeEl }, console, KT_LESSONS: lessons };
  ctx.window = ctx;
  vm.createContext(ctx);
  ctx.highlightCode = (s) => s; ctx.esc = (s) => s;
  ctx.kt = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`').replace(/^\n/, '').replace(/\s+$/, ''); };
  const files = [...html.matchAll(/<script src="((?:\.\.\/visuals|visuals)\/[^"]+)"/g)].map((m) => m[1]);
  files.forEach((f) => {
    try { vm.runInContext(fs.readFileSync(path.join(ktRoot, f), 'utf8'), ctx, { filename: f }); } catch (e) { fail(`kotlin/${f}: ${e.message}`); }
  });
  const VIS = ctx.VIS;
  if (!VIS) return;
  let n = 0;
  const seen = new Set();
  VIS.list.forEach((v) => {
    const lesson = lessons.find((l) => l.id === v.lesson), label = `visual "${v.name}" in ${v.lesson}`;
    if (!lesson) { fail(`${label}: no such lesson`); return; }
    n++; seen.add(v.lesson);
    if (!lesson.sections.some((s) => s.heading.indexOf(v.after) === 0)) fail(`${label}: no section starts with "${v.after}"`);
    if (typeof VIS.widgets[v.name] !== 'function') fail(`${label}: it is not defined`);
    if (!v.title) fail(`${label}: needs a title`);
  });
  Object.keys(VIS.widgets).forEach((k) => { if (!VIS.list.some((v) => v.name === k)) fail(`visual "${k}" is never used`); });
  lessons.forEach((l) => { if (!seen.has(l.id)) fail(`lesson ${l.id} has no visual`); });
  // 3D labs: known rooms and parts, steps that make sense
  const props = JSON.parse(fs.readFileSync(path.join(ktRoot, 'visuals', 'sets', 'props.js'), 'utf8').replace(/^window\.KT_PROPS = /, '').replace(/;\s*$/, ''));
  Object.keys(ctx.KT3D.labs).forEach((name) => {
    const s = ctx.KT3D.labs[name];
    if (!fs.existsSync(path.join(ktRoot, 'visuals', 'sets', s.set + '.js'))) fail(`3D lab ${name}: no room called ${s.set}`);
    Object.keys(s.actors).forEach((k) => { const p = s.actors[k][0]; if (!props[p] && !['bot', 'glass', 'link', 'beam'].includes(p)) fail(`3D lab ${name}: unknown part ${p}`); });
    s.scenes.forEach((sc) => {
      try { ctx.KT3D.statesOf(s, sc); } catch (e) { fail(`3D lab ${name}: ${e.message}`); }
      Object.keys(sc.set || {}).forEach((k) => { if (!s.actors[k]) fail(`3D lab ${name}: scene "${sc.tab}" sets an unknown actor ${k}`); });
      const lines = (sc.code || '').split('\n').length;
      sc.steps.forEach((st) => {
        if (!st.t || !st.p) fail(`3D lab ${name}: a step needs a title and text`);
        (st.line || []).forEach((l) => { if (l < 1 || l > lines) fail(`3D lab ${name}: step "${st.t}" marks line ${l}, but the code has ${lines}`); });
        if (st.pop && st.pop[3] !== undefined && !s.scenes[st.pop[3]]) fail(`3D lab ${name}: a fix button opens a scene that does not exist`);
      });
    });
  });
  // the error clinic: the message shown must be the compiler's own, and the fix must work
  const one = (t) => String(t).replace(/\s+/g, ' ');
  Object.keys(ctx.KTLAB.clinics).forEach((name) => ctx.KTLAB.clinics[name].forEach((c, i) => {
    const label = `clinic ${name}, case ${i + 1}`;
    if (!c.options[c.answer] || c.options.some((o, k) => k !== c.answer && !o[1])) fail(`${label}: every wrong option needs a reason`);
    run(label, { code: c.code, inputs: c.inputs }, (r) => { if (!one(r.error).includes(one(c.error))) fail(`${label}: the real message is ${JSON.stringify(r.error)}`); });
    run(label + ' (fixed)', { code: c.fixed, inputs: c.inputs }, (r) => { if (r.error) fail(`${label}: the fix does not work: ${r.error}`); });
  }));
  // "what does this print?": the marked answer must be what the program really prints (or `fails`, part of its error)
  Object.keys(ctx.KTLAB.predicts).forEach((name) => ctx.KTLAB.predicts[name].forEach((q, i) => {
    const label = `prediction ${name}, program ${i + 1}`;
    if (new Set(q.options).size !== q.options.length) fail(`${label}: two options are the same`);
    run(label, { code: q.code, inputs: q.inputs }, (r) => {
      if (q.fails) { if (!one(r.error || '').includes(q.fails)) fail(`${label}: expected ${JSON.stringify(q.fails)}, got ${JSON.stringify(r.error || r.out)}`); }
      else if (r.error || one(r.out).trim() !== one(q.options[q.answer]).trim()) fail(`${label}: the marked answer is ${JSON.stringify(q.options[q.answer])}, but it prints ${JSON.stringify(r.error || r.out)}`);
    });
  }));
  // programs in the final exam
  (exam || []).filter((q) => q.run).forEach((q) => {
    const label = `final exam, program ${JSON.stringify(q.run.slice(0, 40))}`, want = q.options[q.answer];
    run(label, { code: q.run }, (r) => { if (r.error || one(r.out).trim() !== want) fail(`${label}: the marked answer is ${JSON.stringify(want)}, but it prints ${JSON.stringify(r.error || r.out)}`); });
  });
  // pictures used by infographics
  Object.keys(ctx.KTINFO.sheets).forEach((name) => {
    let out = '';
    try { out = ctx.KTINFO.html(ctx.KTINFO.sheets[name]); } catch (e) { fail(`infographic ${name}: ${e.message}`); return; }
    if (/undefined|NaN/.test(out)) fail(`infographic ${name}: something is missing in it`);
    [...out.matchAll(/pics\/([\w-]+)\.jpg/g)].forEach((m) => { if (!fs.existsSync(path.join(ktRoot, 'visuals', 'pics', m[1] + '.jpg'))) fail(`infographic ${name}: no picture ${m[1]}.jpg`); });
  });
  console.log(`Checked ${n} Kotlin visuals (${Object.keys(ctx.KT3D.labs).length} 3D labs, ${Object.keys(ctx.KTINFO.sheets).length} infographics).`);
}

module.exports = { verifyKotlin, load };

if (require.main === module) {
  verifyKotlin().then((failures) => {
    if (failures) { console.log(`${failures} problem(s) found.`); process.exit(1); }
    console.log('Everything passes.');
    process.exit(0);
  });
}
