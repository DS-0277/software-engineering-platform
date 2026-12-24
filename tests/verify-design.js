/*
 * Checks the design-engine courses (software-architecture/, system-design/, ai-engineering/, computer-fundamentals/, cloud-computing/), which use the shared design kit (design-kit/).
 *   - index.html loads every lesson file and every visuals file
 *   - every lesson is in a chapter, ids are unique, every quiz question has a valid answer and an explanation
 *   - code exercises: the solution passes every check and the starter does not (same sandbox as the JavaScript course)
 *   - design exercises: the model answer passes its own rubric, the starter does not, and the palette can build the model answer
 *   - sim exercises: the reference settings meet the targets and the starting settings do not
 *   - estimate, scenario and decision exercises are complete and their answers are valid
 *   - every picture and widget belongs to a real lesson section, and every one is used
 *   - the simulator gives the same result for the same seed
 *
 * Run: node tests/verify-design.js      (node tests/verify.js runs this too)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const runnerSource = fs.readFileSync(path.join(root, 'runner.js'), 'utf8');
const sandboxRun = new Function(runnerSource + '\n;return __sandboxRun;')();

function listJs(dir) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(listJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

function kitContext() {
  const ctx = { console, document: {}, performance: { now: () => 0 } };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ['visuals/core.js', 'design-kit/core.js', 'design-kit/exercises.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  }
  return ctx;
}

async function verifyDesignCourse(folder) {
  let failures = 0;
  const fail = (msg) => { failures++; console.log('  FAIL  ' + msg); };
  const dir = path.join(root, folder);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const ctx = kitContext();
  const DK = ctx.DK;
  const K = ctx.EXERCISE_KINDS;

  // the simulator repeats exactly for the same seed
  {
    const d = { nodes: [{ id: 'u', type: 'client' }, { id: 's', type: 'service', props: { replicas: 2 } }, { id: 'db', type: 'db' }], edges: [{ from: 'u', to: 's' }, { from: 's', to: 'db' }] };
    const a = JSON.stringify(DK.simulate(d, { rps: 80, seed: 3 })), b = JSON.stringify(DK.simulate(d, { rps: 80, seed: 3 }));
    if (a !== b) fail('the simulator gives different results for the same seed');
  }

  // lessons
  ctx.window.LESSONS = [];
  for (const file of listJs(path.join(dir, 'lessons'))) {
    const rel = path.relative(dir, file).split(path.sep).join('/');
    if (html.indexOf('src="' + rel + '"') === -1) fail(`${folder}/index.html does not load ${rel} (run node tools/design-index.js)`);
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: path.relative(root, file) }); }
    catch (e) { fail(`${path.relative(root, file)}: ${e.message}`); }
  }
  for (const file of listJs(path.join(dir, 'visuals'))) {
    const rel = path.relative(dir, file).split(path.sep).join('/');
    if (html.indexOf('src="' + rel + '"') === -1) fail(`${folder}/index.html does not load ${rel} (run node tools/design-index.js)`);
  }
  const lessons = ctx.window.LESSONS;
  const PRELUDE = ctx.window.COURSE_PRELUDE || '';   // a course's own kit, e.g. the AI toy model (ai-engineering/lessons/00-ai-kit.js) or the toy computer (computer-fundamentals/lessons/00-cf-kit.js)
  const chapters = ctx.window.CHAPTERS || [];
  const finalQuiz = ctx.window.FINAL_QUIZ;
  const checked = { exercises: 0, projects: 0, questions: 0, kinds: {} };
  const ids = new Set();

  function checkQuiz(label, questions) {
    (questions || []).forEach((q, i) => {
      checked.questions++;
      if (!q.q || !Array.isArray(q.options) || q.options.length < 2) fail(`${label} question ${i + 1}: missing text or options`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${label} question ${i + 1}: answer index is out of range`);
      if (!q.explain) fail(`${label} question ${i + 1}: add an explanation`);
    });
  }

  async function checkTask(t, label) {
    if (!t.id || !t.title) fail(`${label}: needs id and title`);
    if (ids.has(t.id)) fail(`duplicate id ${t.id}`);
    ids.add(t.id);
    const kind = t.kind || 'code';
    checked.kinds[kind] = (checked.kinds[kind] || 0) + 1;
    if (kind !== 'steps' && !t.hint) fail(`${t.id}: add a hint`);
    if (!t.instructions) fail(`${t.id}: needs instructions`);
    if (kind === 'code') {
      const good = await sandboxRun({ code: t.solution, tests: t.tests, prelude: PRELUDE });
      const failed = good.results.filter((r) => !r.pass);
      if (good.error) fail(`${t.id}: solution has an error: ${good.error}`);
      else if (!good.results.length) fail(`${t.id}: has no checks`);
      else if (failed.length) fail(`${t.id}: solution fails "${failed[0].name}": ${failed[0].message}`);
      const bad = await sandboxRun({ code: t.starter, tests: t.tests, prelude: PRELUDE });
      if (!bad.error && bad.results.length && bad.results.every((r) => r.pass)) fail(`${t.id}: the starter already passes every check`);
    } else if (kind === 'design') {
      if (!Array.isArray(t.rubric) || !t.rubric.length) fail(`${t.id}: needs a rubric`);
      else {
        t.rubric.forEach((c, i) => { if (!c.text) fail(`${t.id}: rubric item ${i + 1} needs text`); if (!c.why) fail(`${t.id}: rubric item ${i + 1} needs a "why"`); });
        if (!t.reference) fail(`${t.id}: needs a reference design`);
        else {
          const r = DK.checkDesign(t.reference, t.rubric);
          if (!r.ok) fail(`${t.id}: the reference design fails "${r.items.find((x) => !x.ok).text}" ${r.items.find((x) => !x.ok).detail}`);
          const pal = t.palette || Object.keys(DK.TYPES);
          t.reference.nodes.forEach((n) => { if (!DK.TYPES[n.type]) fail(`${t.id}: unknown component type ${n.type}`); else if (pal.indexOf(n.type) === -1 && !(t.starter && t.starter.nodes.some((s) => s.type === n.type))) fail(`${t.id}: the palette cannot add a ${n.type}`); });
        }
        if (DK.checkDesign(t.starter || { nodes: [], edges: [] }, t.rubric).ok) fail(`${t.id}: the starting design already passes`);
      }
      (t.palette || []).forEach((p) => { if (!DK.TYPES[p]) fail(`${t.id}: palette has unknown type ${p}`); });
    } else if (kind === 'sim') {
      if (!t.design || !Array.isArray(t.controls) || !t.controls.length || !t.targets || !t.load) fail(`${t.id}: needs design, controls, targets and load`);
      else {
        t.controls.forEach((c) => {
          if (!t.design.nodes.some((n) => n.id === c.node)) fail(`${t.id}: control "${c.label}" points at a missing node ${c.node}`);
          if (c.start < c.min || c.start > c.max) fail(`${t.id}: control "${c.label}" starts outside its range`);
        });
        if (!Array.isArray(t.solution) || t.solution.length !== t.controls.length) fail(`${t.id}: needs solution values, one per control`);
        else {
          t.solution.forEach((v, i) => { const c = t.controls[i]; if (v < c.min || v > c.max) fail(`${t.id}: solution value for "${c.label}" is outside the slider range`); });
          const good = K.simResult(t, t.solution);
          if (!good.ok) fail(`${t.id}: the reference settings miss a target: ${good.checks.filter((c) => !c.ok).map((c) => c.text + ' (got ' + c.got + ')').join('; ')}`);
        }
        if (K.simResult(t, t.controls.map((c) => c.start)).ok) fail(`${t.id}: the starting settings already meet every target`);
      }
    } else if (kind === 'estimate') {
      if (typeof t.answer !== 'number' || !t.steps) fail(`${t.id}: needs a numeric answer and worked steps`);
      else if (!DK.inRange(t.answer, t)) fail(`${t.id}: the answer is outside its own accepted range`);
    } else if (kind === 'scenario') {
      if (t.type === 'choice') {
        if (!Array.isArray(t.options) || t.options.length < 2) fail(`${t.id}: needs options`);
        else {
          if (!Number.isInteger(t.answer) || t.answer < 0 || t.answer >= t.options.length) fail(`${t.id}: answer index out of range`);
          t.options.forEach((o, i) => { if (!o.text || !o.why) fail(`${t.id}: option ${i + 1} needs text and why`); });
        }
      } else if (t.type === 'order') {
        if (!Array.isArray(t.items) || t.items.length < 3) fail(`${t.id}: needs at least 3 items to order`);
        else if (new Set(t.items).size !== t.items.length) fail(`${t.id}: items must be different`);
      } else if (t.type === 'sort') {
        if (!Array.isArray(t.buckets) || t.buckets.length < 2 || !Array.isArray(t.items) || t.items.length < 4) fail(`${t.id}: needs 2+ buckets and 4+ items`);
        else t.items.forEach((it) => {
          if (t.buckets.indexOf(it.bucket) === -1) fail(`${t.id}: "${it.text}" goes to an unknown bucket ${it.bucket}`);
          if (!it.why) fail(`${t.id}: "${it.text}" needs a why`);
        });
        if (t.buckets) t.buckets.forEach((b) => { if (!t.items.some((it) => it.bucket === b)) fail(`${t.id}: bucket "${b}" gets no cards`); });
      } else fail(`${t.id}: scenario type must be choice, order or sort`);
      if (t.diagram) { const r = DK.graph(t.diagram); if (!r.nodes.length) fail(`${t.id}: diagram is empty`); }
    } else if (kind === 'decision') {
      if (!Array.isArray(t.prompts) || !t.prompts.length || !Array.isArray(t.checklist) || !t.checklist.length || !t.model) fail(`${t.id}: needs prompts, checklist and a model answer`);
    } else if (kind === 'steps') {
      if (!Array.isArray(t.steps) || t.steps.length < 2) fail(`${t.id}: a steps project needs 2+ steps`);
      else for (const s of t.steps) {
        if (!s.kind || s.kind === 'steps' || s.kind === 'code') fail(`${t.id}: step ${s.id} must be design, sim, estimate, scenario or decision`);
        await checkTask(s, `${t.id} step`);
      }
    } else if (kind === 'dom') {
      // runs in a browser preview (React/Vue code); checked in a real browser, not here
      if (!t.html || !t.solution || !t.tests || !t.starter) fail(`${t.id}: a dom task needs html, starter, solution and tests`);
    } else if (kind === 'flutter') {
      // real Flutter code; run in a real browser by verify-flutter.js
      if (!t.solution || !t.tests || !t.starter) fail(`${t.id}: a flutter task needs starter, solution and tests`);
    } else if (kind === 'native') {
      // real React Native code; run in a real browser by verify-reactnative.js
      if (!t.solution || !t.tests || !t.starter) fail(`${t.id}: a native task needs starter, solution and tests`);
    } else if (kind === 'kmp') {
      // Kotlin for a shared module; compiled and run in a real browser by verify-kmp.js
      if (!t.solution || !t.tests || !t.starter) fail(`${t.id}: a kmp task needs starter, solution and tests`);
    } else fail(`${t.id}: unknown kind ${kind}`);
  }

  const lessonIds = new Set();
  for (const lesson of lessons) {
    if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.title || !lesson.summary) fail(`${lesson.id}: needs a title and summary`);
    if (!lesson.sections || lesson.sections.length < 3) fail(`${lesson.id}: needs at least 3 sections`);
    if (!lesson.recap || !lesson.recap.length) fail(`${lesson.id}: needs key takeaways (recap)`);
    for (const section of lesson.sections || []) {
      if (!section.heading || !section.html) fail(`${lesson.id}: every section needs a heading and html`);
      for (const [i, ex] of (section.examples || []).entries()) {
        if (ex.noRun) continue;
        const res = await sandboxRun({ code: ex.code, tests: '', prelude: PRELUDE });
        if (ex.expectError ? !res.error : res.error) fail(`${lesson.id}: example ${i + 1} in "${section.heading}": ${res.error || 'expected an error'}`);
      }
    }
    if (!lesson.exercises || lesson.exercises.length < 2) fail(`${lesson.id}: needs at least 2 practice tasks`);
    for (const ex of lesson.exercises || []) { checked.exercises++; await checkTask(ex, `${lesson.id} exercise`); }
    if (!lesson.project) fail(`${lesson.id}: needs a project`);
    else { checked.projects++; await checkTask(lesson.project, `${lesson.id} project`); }
    if (!lesson.quiz || lesson.quiz.length < 5) fail(`${lesson.id}: needs a quiz of 5+ questions`);
    checkQuiz(lesson.title, lesson.quiz);
  }

  // chapters
  const listed = new Set();
  chapters.forEach((c) => c.lessons.forEach((id) => {
    if (!lessonIds.has(id)) fail(`chapter "${c.title}" lists a lesson that does not exist: ${id}`);
    if (listed.has(id)) fail(`lesson ${id} is listed in two chapters`);
    listed.add(id);
  }));
  lessons.forEach((l) => { if (!listed.has(l.id)) fail(`lesson ${l.id} is not in any chapter`); });

  // pictures and widgets
  const vctx = { console, document: {}, performance: { now: () => 0 } };
  vctx.window = vctx;
  vm.createContext(vctx);
  const vfiles = ['visuals/core.js'].map((f) => path.join(root, f)).concat(listJs(path.join(dir, 'visuals')).sort((a, b) => (path.basename(a) === 'visuals.js') - (path.basename(b) === 'visuals.js')));
  for (const f of vfiles) {
    try { vm.runInContext(fs.readFileSync(f, 'utf8'), vctx, { filename: path.relative(root, f) }); }
    catch (e) { fail(`${path.relative(root, f)}: ${e.message}`); }
  }
  const VIS = vctx.VIS || { list: [], widgets: {}, diagrams: {} };
  const seen = new Set();
  let nw = 0, nd = 0;
  for (const v of VIS.list) {
    const label = `${v.kind} "${v.name}" in ${v.lesson}`;
    const lesson = lessons.find((l) => l.id === v.lesson);
    if (!lesson) { fail(`${label}: no such lesson`); continue; }
    if (!lesson.sections.some((s) => s.heading.indexOf(v.after) === 0)) fail(`${label}: no section heading starts with "${v.after}"`);
    if (seen.has(v.kind + v.name)) fail(`${label}: used twice`);
    seen.add(v.kind + v.name);
    if (!v.title) fail(`${label}: needs a title`);
    if (v.kind === 'widget') { nw++; if (typeof VIS.widgets[v.name] !== 'function') fail(`${label}: widget is not defined`); }
    else if (v.kind === 'diagram') {
      nd++;
      if (typeof VIS.diagrams[v.name] !== 'function') fail(`${label}: diagram is not defined`);
      else { let svg = ''; try { svg = VIS.diagrams[v.name](); } catch (e) { fail(`${label}: ${e.message}`); } if (svg.indexOf('<svg') !== 0 || svg.indexOf('NaN') !== -1) fail(`${label}: the drawing looks wrong`); }
    } else fail(`${label}: kind must be widget or diagram`);
  }
  Object.keys(VIS.widgets).forEach((k) => { if (!seen.has('widget' + k)) fail(`widget "${k}" is never used`); });
  Object.keys(VIS.diagrams).forEach((k) => { if (!seen.has('diagram' + k)) fail(`diagram "${k}" is never used`); });
  lessons.forEach((l) => { if (!l.phones && !l.apps && !l.screens && !VIS.list.some((v) => v.lesson === l.id && v.kind === 'widget')) fail(`${l.id}: needs at least one interactive widget`); });

  if (finalQuiz) checkQuiz('Final exam', finalQuiz.questions); else fail('FINAL_QUIZ is missing');

  const kinds = Object.keys(checked.kinds).map((k) => checked.kinds[k] + ' ' + k).join(', ');
  console.log(`Checked ${chapters.length} chapters, ${lessons.length} lessons, ${checked.exercises} practice tasks and ${checked.projects} projects (${kinds}), ` +
    `${checked.questions} quiz questions, ${nw} widgets and ${nd} diagrams.`);
  return failures;
}

module.exports = { verifyDesignCourse };

if (require.main === module) {
  (async () => {
    let f = 0;
    for (const c of ['software-architecture', 'system-design', 'ai-engineering', 'computer-fundamentals', 'cloud-computing', 'data-engineering', 'frameworks-libraries-tools']) {
      if (fs.existsSync(path.join(root, c, 'index.html'))) { console.log(`---- ${c} ----`); f += await verifyDesignCourse(c); }
    }
    if (f) { console.log(f + ' problem(s) found.'); process.exit(1); }
    console.log('Everything passes.');
  })();
}
