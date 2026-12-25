/*
 * Checks the Swift course with the real Swift compiler (swift/vendor/), in a real browser: every program
 * goes through the same runCode as a learner's.
 *
 *   node tests/verify-swift.js              check everything; programs that did not change use the record
 *   node tests/verify-swift.js --show id    also print what every example of a lesson prints
 *   node tests/verify-swift.js --recheck    run everything again
 *
 * Results are kept in tests/swift-verified.json, keyed by the program's text. A program that is not in the
 * record is run and added, which needs Playwright with Chromium. tests/verify.js calls this as part of the
 * full run, so CI (without a browser) only passes when the record is complete.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const swRoot = path.join(root, 'swift');
const RECORD = path.join(__dirname, 'swift-verified.json');

function load() {
  const W = { LESSONS: [] };
  W.sw = function () {
    return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`').replace(/^\n/, '').replace(/\s+$/, '');
  };
  const ctx = vm.createContext({ window: W, sw: W.sw, console });
  const html = fs.readFileSync(path.join(swRoot, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="(lessons\/[^"]+)"/g)].map((m) => m[1]);
  files.forEach((f) => vm.runInContext(fs.readFileSync(path.join(swRoot, f), 'utf8'), ctx, { filename: f }));
  return { W, html, files };
}

/* a few browser pages, each with a compiler of its own */
function pool(size) {
  let chromium;
  try { chromium = require('playwright').chromium; } catch (e) { return null; }
  const waiting = [];
  let browser = null, pages = 0;
  async function work() {
    browser = browser || chromium.launch();
    const page = await (await browser).newPage();
    await page.goto('file://' + path.join(swRoot, 'index.html'));
    while (waiting.length) {
      const job = waiting.shift();
      try { job.done(await page.evaluate((p) => window.runCode(p.code, p.tests || '', { inputs: p.inputs || [] }), job.program)); }
      catch (e) { job.done({ logs: [], results: [], error: 'HOST: ' + e.message, ranTests: false }); }
    }
    pages--;
    await page.close().catch(() => {});      // the browser may be closing already
  }
  return {
    run(program) { return new Promise((done) => { waiting.push({ program, done }); if (pages < size) { pages++; setTimeout(() => work().catch((e) => { console.log(e); process.exit(1); })); } }); },
    async stop() { if (browser) await (await browser).close(); }
  };
}

async function verifySwift() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  ✗ ' + m); };
  const { W, html } = load();
  const lessons = W.LESSONS, chapters = W.CHAPTERS || [];
  const show = process.argv.includes('--show') ? process.argv.slice(process.argv.indexOf('--show') + 1) : [];
  const engineVersion = crypto.createHash('sha1').update(['swengine.js', 'support/CourseKit.swift', 'support/Foundation.swift', 'support/Testing.swift'].map((f) => fs.readFileSync(path.join(swRoot, f), 'utf8')).join('')).digest('hex').slice(0, 8);
  const old = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : { programs: {} };
  const record = { engine: engineVersion, programs: {} };
  const recheck = process.argv.includes('--recheck');
  const workers = pool(3);
  let compiled = 0, finished = 0;
  const jobs = [], settle = {};

  function run(label, program, then) {
    const key = crypto.createHash('sha1').update(JSON.stringify([program.code, program.tests || '', program.inputs || []])).digest('hex').slice(0, 16);
    if (record.programs[key]) { jobs.push(Promise.resolve(record.programs[key]).then((r) => r && then(r))); return; }
    if (old.programs[key] && !recheck) { record.programs[key] = old.programs[key]; jobs.push(Promise.resolve(old.programs[key]).then(then)); return; }
    if (!workers) { fail(`${label}: not in tests/swift-verified.json. Run node tests/verify-swift.js on a computer with Playwright and commit the record.`); return; }
    compiled++;
    record.programs[key] = new Promise((ok) => { settle[key] = ok; });
    jobs.push(workers.run(program).then((res) => {
      if (/^HOST:/.test(res.error || '')) { fail(`${label}: ${res.error.slice(0, 600)}`); delete record.programs[key]; settle[key](null); return; }
      // a busy computer can make a good program look endless, so only a program with an endless loop may be recorded as one
      if (/ran for more than/.test(res.error || '') && !/while true/.test(program.code)) { fail(`${label}: it was stopped after 6 seconds. Run this check again.`); delete record.programs[key]; settle[key](null); return; }
      const r = { out: res.logs.map((l) => (l.type === 'log' ? '' : l.type + ': ') + l.text).join('\n') };
      if (res.error) r.error = res.error;
      if (res.ranTests) r.results = res.results.map((x) => (x.pass ? { name: x.name, pass: true } : x));
      record.programs[key] = r; settle[key](r);
      if (++finished % 25 === 0) save(Object.assign({}, old.programs, Object.fromEntries(Object.entries(record.programs).filter(([, v]) => typeof v.then !== 'function'))));
      then(r);
    }));
  }

  // saved now and then too, so an interrupted run continues where it stopped
  function save(programs) {
    const text = '{"engine":' + JSON.stringify(engineVersion) + ',"programs":{\n' + Object.keys(programs).sort().map((k) => JSON.stringify(k) + ':' + JSON.stringify(programs[k])).join(',\n') + '\n}}\n';
    if (!fs.existsSync(RECORD) || fs.readFileSync(RECORD, 'utf8') !== text) fs.writeFileSync(RECORD, text);
  }

  // List<int> written straight into a text would be read as an HTML tag and vanish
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
          if (show.includes(lesson.id) || show.includes('all')) console.log(`--- ${where}\n${r.out}${r.error ? '\n[' + r.error + ']' : ''}`);
          if (ex.expectError ? !r.error : r.error) fail(`${where}: ${r.error || 'was expected to show an error but did not'}`);
          if (!r.error && !r.out && !ex.silent) fail(`${where} prints nothing (is a print missing?)`);
          if (ex.expect !== undefined && r.out !== ex.expect) fail(`${where} printed ${JSON.stringify(r.out)}, expected ${JSON.stringify(ex.expect)}`);
        });
      });
    }
    (lesson.exercises || []).forEach((e) => { checked.exercises++; checkTask(e, `${lesson.id} exercise`); });
    if (lesson.project) { checked.projects++; checkTask(lesson.project, `${lesson.id} project`); }
    if (lesson.quiz) checkQuiz(lesson.title, lesson.quiz);
    if (!(lesson.exercises || []).length || !(lesson.quiz || []).length) fail(`${lesson.id}: needs exercises and a quiz`);
  }
  if (W.FINAL_QUIZ) checkQuiz('Swift final exam', W.FINAL_QUIZ.questions);
  else fail('swift/lessons/final-quiz.js (FINAL_QUIZ) is missing');

  const listed = new Set();
  chapters.forEach((c) => c.lessons.forEach((id) => {
    if (!lessonIds.has(id)) fail(`chapter "${c.title}" lists a lesson that does not exist: ${id}`);
    if (listed.has(id)) fail(`lesson ${id} is listed in two chapters`);
    listed.add(id);
  }));
  lessonIds.forEach((id) => { if (!listed.has(id)) fail(`lesson ${id} is not in any chapter (swift/lessons/chapters.js)`); });
  // files on disk that index.html does not load
  ['lessons', 'visuals'].forEach((d) => fs.readdirSync(path.join(swRoot, d), { recursive: true }).forEach((f) => {
    const rel = d + '/' + String(f).split(path.sep).join('/');
    if (rel.endsWith('.js') && !/visuals\/sets\//.test(rel) && !html.includes(`src="${rel}"`)) fail(`swift/index.html does not load ${rel}: run node tools/swift-index.js`);
  }));

  verifyVisuals(lessons, html, fail, run, W.FINAL_QUIZ && W.FINAL_QUIZ.questions);
  await Promise.all(jobs);
  if (workers) { await workers.stop(); save(record.programs); }
  console.log(`\nSwift course: checked ${chapters.length} chapters, ${lessons.length} lessons, ${checked.examples} examples, ${checked.exercises} exercises, ${checked.projects} projects, ${checked.questions} quiz questions (${compiled} programs run, the rest unchanged since they were last checked).`);
  return failures;
}

/* pictures, labs and 3D scenes: do they load, do they exist, is every one used? */
function verifyVisuals(lessons, html, fail, run, exam) {
  const reg = {};
  const fakeEl = () => ({ style: {}, classList: { add() {} }, appendChild() {} });
  const ctx = { document: { currentScript: null, createElement: fakeEl }, console, SW_LESSONS: lessons };
  ctx.window = ctx;
  vm.createContext(ctx);
  ctx.highlightCode = (s) => s; ctx.esc = (s) => s;
  ctx.sw = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`').replace(/^\n/, '').replace(/\s+$/, ''); };
  const files = [...html.matchAll(/<script src="((?:\.\.\/visuals|\.\.\/kotlin\/visuals|visuals)\/[^"]+)"/g)].map((m) => m[1]);
  files.forEach((f) => {
    try { vm.runInContext(fs.readFileSync(path.join(swRoot, f), 'utf8'), ctx, { filename: f }); } catch (e) { fail(`swift/${f}: ${e.message}`); }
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
  const one = (t) => String(t).replace(/\s+/g, ' ');
  // 3D labs: known rooms and parts, steps that make sense
  const parts = {};
  ['kotlin/visuals/sets/props.js', 'dart/visuals/sets/trains.js', 'swift/visuals/sets/boats.js'].forEach((f) => vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), { window: parts }));
  const props = parts.KT_PROPS;
  Object.keys(ctx.KT3D.labs).forEach((name) => {
    const s = ctx.KT3D.labs[name];
    if (!['swift', 'dart', 'kotlin'].some((c) => fs.existsSync(path.join(root, c, 'visuals', 'sets', s.set + '.js')))) fail(`3D lab ${name}: no room called ${s.set}`);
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
  // programs shown beside a 3D scene or in a step-through lab print what the steps say
  const shown = (label, code, steps, inputs, loose) => {
    if (loose || !code || !steps.some((x) => x.out != null)) return;
    run(label, { code, inputs }, (r) => {
      const want = steps.map((x) => x.out).filter((x) => x != null).join('\n'), got = r.out + (r.error ? '\n' + r.error : '');
      if (one(got).trim() !== one(want).trim()) fail(`${label}: the steps say ${JSON.stringify(want)}, but it prints ${JSON.stringify(got)}`);
    });
  };
  Object.keys(ctx.KT3D.labs).forEach((name) => ctx.KT3D.labs[name].scenes.forEach((sc) => shown(`3D lab ${name}, scene "${sc.tab}"`, sc.code, sc.steps, sc.inputs, sc.loose)));
  Object.keys(ctx.KTLAB.traces).forEach((name) => shown(`step-through ${name}`, ctx.KTLAB.traces[name].code, ctx.KTLAB.traces[name].steps, ctx.KTLAB.traces[name].inputs, ctx.KTLAB.traces[name].loose));
  // the error clinic: the message shown must be the compiler's own, and the fix must work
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
    const label = `final exam, program ${JSON.stringify(q.run.slice(0, 40))}`, want = q.options[q.answer].replace(/<br>/g, '\n');
    run(label, { code: q.run }, (r) => { if (r.error || one(r.out).trim() !== one(want)) fail(`${label}: the marked answer is ${JSON.stringify(want)}, but it prints ${JSON.stringify(r.error || r.out)}`); });
  });
  // pictures used by infographics
  Object.keys(ctx.KTINFO.sheets).forEach((name) => {
    let out = '';
    try { out = ctx.KTINFO.html(ctx.KTINFO.sheets[name]); } catch (e) { fail(`infographic ${name}: ${e.message}`); return; }
    if (/undefined|NaN/.test(out)) fail(`infographic ${name}: something is missing in it`);
    [...out.matchAll(/pics\/([\w-]+)\.jpg/g)].forEach((m) => { if (!fs.existsSync(path.join(swRoot, 'visuals', 'pics', m[1] + '.jpg'))) fail(`infographic ${name}: no picture ${m[1]}.jpg`); });
  });
  console.log(`Checked ${n} Swift visuals (${Object.keys(ctx.KT3D.labs).length} 3D labs, ${Object.keys(ctx.KTINFO.sheets).length} infographics).`);
}

module.exports = { verifySwift, load };

if (require.main === module) {
  verifySwift().then((failures) => {
    if (failures) { console.log(`${failures} problem(s) found.`); process.exit(1); }
    console.log('Everything passes.');
    process.exit(0);
  });
}
