/*
 * Checks every lesson in the Python course (python/), with real Python:
 * the course's own Pyodide build runs inside Node.
 *   - every code example runs (unless it is marked expectError / noRun)
 *   - every exercise and project solution passes ALL of its checks
 *   - every exercise and project starter does NOT pass
 *   - every quiz question has a valid answer, every lesson is in a chapter
 *   - every picture and widget is connected to a lesson section
 *
 * Run it from the course folder:   node tests/verify-python.js
 * (node tests/verify.js runs this too, after the JavaScript course.)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { startPython } = require('./pyodide-node');

const root = path.join(__dirname, '..');
const pyRoot = path.join(root, 'python');

function listJs(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(listJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

async function verifyPython() {
  let failures = 0;
  const fail = (msg) => { failures++; console.log('  FAIL  ' + msg); };
  const checked = { examples: 0, exercises: 0, projects: 0, questions: 0 };

  // load the lessons the same way the page does
  const ctx = { window: { LESSONS: [] }, console };
  ctx.py = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${'); };
  vm.createContext(ctx);
  for (const file of listJs(path.join(pyRoot, 'lessons'))) {
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: path.relative(root, file) }); }
    catch (e) { fail(`${path.relative(root, file)}: ${e.message}`); }
  }
  const W = ctx.window;
  const lessons = W.LESSONS;
  const chapters = W.CHAPTERS || [];

  // every lesson file is listed in python/index.html
  const html = fs.readFileSync(path.join(pyRoot, 'index.html'), 'utf8');
  for (const file of listJs(path.join(pyRoot, 'lessons'))) {
    const rel = path.relative(pyRoot, file).split(path.sep).join('/');
    if (html.indexOf('src="' + rel + '"') === -1) fail(`python/index.html does not load ${rel}`);
  }

  console.log('Starting Python (Pyodide) ...');
  const run = await startPython();

  function checkQuiz(label, questions) {
    questions.forEach((q, i) => {
      checked.questions++;
      if (!q.q || !Array.isArray(q.options) || q.options.length < 2) fail(`${label} question ${i + 1}: missing text or options`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${label} question ${i + 1}: answer index is out of range`);
      if (!q.explain) fail(`${label} question ${i + 1}: add an explanation`);
    });
  }
  function checkTask(task, label) {
    if (!task.id || !task.title || !task.instructions) fail(`${label}: needs id, title and instructions`);
    if (!task.hint) fail(`${task.id}: add a hint`);
    const opts = { tests: task.tests, inputs: task.inputs, files: task.files };
    const good = run(Object.assign({ code: task.solution }, opts));
    const failed = good.results.filter((r) => !r.pass);
    if (good.error) fail(`${task.id}: solution has an error: ${good.error}`);
    else if (!good.results.length) fail(`${task.id}: has no checks`);
    else if (failed.length) fail(`${task.id}: solution fails "${failed[0].name}": ${failed[0].message}`);
    const bad = run(Object.assign({ code: task.starter }, opts));
    if (!bad.error && bad.results.length > 0 && bad.results.every((r) => r.pass)) fail(`${task.id}: the starter code already passes every check`);
  }

  const ids = new Set();
  const lessonIds = new Set();
  for (const lesson of lessons) {
    console.log(`Python lesson: ${lesson.title}`);
    if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.sections || !lesson.sections.length) fail(`${lesson.id}: needs sections`);
    for (const section of lesson.sections || []) {
      for (const [i, ex] of (section.examples || []).entries()) {
        if (ex.noRun) continue;
        checked.examples++;
        const res = run({ code: ex.code, inputs: ex.inputs, files: ex.files });
        if (ex.expectError ? !res.error : res.error) {
          fail(`${lesson.id}: example ${i + 1} in "${section.heading}": ${res.error || 'was expected to show an error but did not'}`);
        }
        if (ex.expect !== undefined) {
          const got = res.logs.filter((l) => l.type === 'log').map((l) => l.text).join('\n');
          if (got !== ex.expect) fail(`${lesson.id}: example ${i + 1} in "${section.heading}" printed ${JSON.stringify(got)}, expected ${JSON.stringify(ex.expect)}`);
        }
      }
    }
    for (const exercise of lesson.exercises || []) {
      checked.exercises++;
      if (ids.has(exercise.id)) fail(`duplicate id ${exercise.id}`);
      ids.add(exercise.id);
      checkTask(exercise, `${lesson.id} exercise`);
    }
    if (lesson.project) {
      checked.projects++;
      if (ids.has(lesson.project.id)) fail(`duplicate id ${lesson.project.id}`);
      ids.add(lesson.project.id);
      checkTask(lesson.project, `${lesson.id} project`);
    }
    if (lesson.quiz) checkQuiz(lesson.title, lesson.quiz);
    const items = (lesson.exercises || []).length + (lesson.project ? 1 : 0) + (lesson.quiz && lesson.quiz.length ? 1 : 0);
    if (!items) fail(`${lesson.id}: needs at least one exercise, a quiz, or a project`);
  }

  const listed = new Set();
  chapters.forEach((c) => c.lessons.forEach((id) => {
    if (!lessonIds.has(id)) fail(`chapter "${c.title}" lists a lesson that does not exist: ${id}`);
    if (listed.has(id)) fail(`lesson ${id} is listed in two chapters`);
    listed.add(id);
  }));
  lessons.forEach((l) => { if (!listed.has(l.id)) fail(`lesson ${l.id} is not in any chapter (python/lessons/chapters.js)`); });

  // pictures and interactive widgets
  {
    const vctx = { document: {}, console };
    vctx.window = vctx;
    vm.createContext(vctx);
    const files = [['../visuals/core.js', path.join(root, 'visuals', 'core.js')]].concat(
      fs.readdirSync(path.join(pyRoot, 'visuals')).filter((f) => f.endsWith('.js'))
        .sort((a, b) => (a === 'visuals.js') - (b === 'visuals.js') || (b === 'kit.js') - (a === 'kit.js') || a.localeCompare(b))
        .map((f) => ['visuals/' + f, path.join(pyRoot, 'visuals', f)]));
    for (const [rel, abs] of files) {
      if (html.indexOf('src="' + rel + '"') === -1) fail(`python/index.html does not load ${rel}`);
      try { vm.runInContext(fs.readFileSync(abs, 'utf8'), vctx, { filename: rel }); }
      catch (e) { fail(`python/${rel}: ${e.message}`); }
    }
    const VIS = vctx.VIS || { list: [], widgets: {}, diagrams: {} };
    let nw = 0, nd = 0;
    for (const v of VIS.list) {
      const lesson = lessons.find((l) => l.id === v.lesson);
      const label = `visual ${v.kind} "${v.name}" in ${v.lesson}`;
      if (!lesson) { fail(`${label}: no such lesson`); continue; }
      if (!lesson.sections.some((sec) => sec.heading.indexOf(v.after) === 0)) fail(`${label}: no section starts with "${v.after}"`);
      if (v.kind === 'widget') { nw++; if (typeof VIS.widgets[v.name] !== 'function') fail(`${label}: widget is not defined`); }
      else if (v.kind === 'diagram') {
        nd++;
        if (typeof VIS.diagrams[v.name] !== 'function') fail(`${label}: diagram is not defined`);
        else {
          let svg = '';
          try { svg = VIS.diagrams[v.name](); } catch (e) { fail(`${label}: ${e.message}`); }
          if (svg.indexOf('<svg') !== 0 || svg.indexOf('NaN') !== -1 || svg.indexOf('undefined') !== -1) fail(`${label}: the drawing looks wrong`);
        }
      } else fail(`${label}: kind must be widget or diagram`);
      if (!v.title) fail(`${label}: needs a title`);
    }
    Object.keys(VIS.widgets).forEach((k) => { if (!VIS.list.some((v) => v.name === k && v.kind === 'widget')) fail(`widget "${k}" is never used`); });
    Object.keys(VIS.diagrams).forEach((k) => { if (!VIS.list.some((v) => v.name === k && v.kind === 'diagram')) fail(`diagram "${k}" is never used`); });
    console.log(`Checked ${nw} Python widgets and ${nd} Python diagrams.`);
  }

  if (W.FINAL_QUIZ) checkQuiz('Python final exam', W.FINAL_QUIZ.questions);

  console.log(`\nPython course: checked ${chapters.length} chapters, ${lessons.length} lessons, ${checked.examples} examples, ` +
    `${checked.exercises} exercises, ${checked.projects} projects, ${checked.questions} quiz questions.`);
  return failures;
}

module.exports = { verifyPython };

if (require.main === module) {
  verifyPython().then((failures) => {
    if (failures) { console.log(`${failures} problem(s) found.`); process.exit(1); }
    console.log('Everything passes.');
  });
}
