/*
 * Checks every lesson in the TypeScript course (typescript/) with the real TypeScript
 * compiler: the course's own packed compiler (typescript/vendor/) runs inside Node, and
 * the JavaScript it makes runs in the same sandbox as in the browser (../runner.js).
 *   - every code example type-checks and runs (unless it is marked expectError / noRun)
 *   - every exercise and project solution passes ALL of its checks
 *   - every exercise and project starter does NOT pass
 *   - browser examples and exercises (preview / kind 'dom') type-check
 *   - every quiz question has a valid answer, every lesson is in a chapter
 *   - every picture and widget is connected to a lesson section
 *
 * Run it from the course folder:   node tests/verify-typescript.js
 * (node tests/verify.js runs this too, after the other courses.)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const tsRoot = path.join(root, 'typescript');

function listJs(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(listJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

// the compiler, the engine and the sandbox, exactly as the page uses them
function startTypeScript() {
  const assets = { window: {} };
  vm.createContext(assets);
  vm.runInContext(fs.readFileSync(path.join(tsRoot, 'vendor', 'ts-compiler.js'), 'utf8'), assets);
  vm.runInContext(fs.readFileSync(path.join(tsRoot, 'vendor', 'ts-libs.js'), 'utf8'), assets);
  const box = { module: { exports: {} } };
  box.exports = box.module.exports;
  vm.createContext(box);
  vm.runInContext(assets.window.TS_ASSETS.compiler, box, { filename: 'typescript.js' });
  const tsc = box.module.exports;
  const [makeEngine, finish] = new Function(fs.readFileSync(path.join(tsRoot, 'tsengine.js'), 'utf8') + '\n;return [__tsEngine, __tsFinish];')();
  const engine = makeEngine(tsc, assets.window.TS_ASSETS.libs);
  const sandboxRun = new Function(fs.readFileSync(path.join(root, 'runner.js'), 'utf8') + '\n;return __sandboxRun;')();
  async function run(payload) {
    const compiled = engine.compile(payload);
    if (compiled.error) return finish(compiled, null);
    return finish(compiled, await sandboxRun({ code: compiled.js, tests: compiled.testsJs }));
  }
  return { run, engine, version: tsc.version };
}

async function verifyTypeScript() {
  let failures = 0;
  const fail = (msg) => { failures++; console.log('  FAIL  ' + msg); };
  const checked = { examples: 0, exercises: 0, projects: 0, questions: 0, browser: 0 };

  const ctx = { window: { LESSONS: [] }, console };
  ctx.ts = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`'); };
  vm.createContext(ctx);
  for (const file of listJs(path.join(tsRoot, 'lessons'))) {
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: path.relative(root, file) }); }
    catch (e) { fail(`${path.relative(root, file)}: ${e.message}`); }
  }
  const W = ctx.window;
  const lessons = W.LESSONS;
  const chapters = W.CHAPTERS || [];

  const html = fs.readFileSync(path.join(tsRoot, 'index.html'), 'utf8');
  for (const file of listJs(path.join(tsRoot, 'lessons'))) {
    const rel = path.relative(tsRoot, file).split(path.sep).join('/');
    if (html.indexOf('src="' + rel + '"') === -1) fail(`typescript/index.html does not load ${rel} (run node tools/typescript-index.js)`);
  }

  const { run, engine, version } = startTypeScript();
  console.log(`TypeScript ${version} compiler loaded.`);

  function checkQuiz(label, questions) {
    questions.forEach((q, i) => {
      checked.questions++;
      if (!q.q || !Array.isArray(q.options) || q.options.length < 2) fail(`${label} question ${i + 1}: missing text or options`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${label} question ${i + 1}: answer index is out of range`);
      if (!q.explain) fail(`${label} question ${i + 1}: add an explanation`);
    });
  }
  function typeChecks(label, code) {
    const c = engine.compile({ code });
    if (c.error) fail(`${label}: ${c.error.split('\n').slice(0, 4).join(' | ')}`);
  }
  async function checkTask(task, label) {
    if (!task.id || !task.title || !task.instructions) fail(`${label}: needs id, title and instructions`);
    if (!task.hint) fail(`${task.id}: add a hint`);
    if (task.kind === 'dom' || task.kind === 'selfcheck') {
      checked.browser++;
      if (task.kind === 'selfcheck' && (!Array.isArray(task.checklist) || !task.checklist.length)) fail(`${task.id}: a self-check project needs a checklist`);
      if (task.solution) typeChecks(`${task.id} solution`, task.solution);
      return;
    }
    const opts = { tests: task.tests, files: task.files };
    const good = await run(Object.assign({ code: task.solution }, opts));
    const failed = good.results.filter((r) => !r.pass);
    if (good.error) fail(`${task.id}: solution has an error: ${good.error}`);
    else if (!good.results.length) fail(`${task.id}: has no checks`);
    else if (failed.length) fail(`${task.id}: solution fails "${failed[0].name}": ${failed[0].message}`);
    const bad = await run(Object.assign({ code: task.starter }, opts));
    if (!bad.error && bad.results.length > 0 && bad.results.every((r) => r.pass)) fail(`${task.id}: the starter code already passes every check`);
  }

  const ids = new Set();
  const lessonIds = new Set();
  for (const lesson of lessons) {
    console.log(`TypeScript lesson: ${lesson.title}`);
    if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.sections || !lesson.sections.length) fail(`${lesson.id}: needs sections`);
    for (const section of lesson.sections || []) {
      for (const [i, ex] of (section.examples || []).entries()) {
        if (ex.noRun) continue;
        checked.examples++;
        const where = `${lesson.id}: example ${i + 1} in "${section.heading}"`;
        if (ex.preview) {
          const c = engine.compile({ code: ex.code });
          if (ex.expectError ? !c.error : c.error) fail(`${where}: ${c.error || 'was expected to show an error but did not'}`);
          continue;
        }
        const res = await run({ code: ex.code, files: ex.files });
        if (ex.expectError ? !res.error : res.error) fail(`${where}: ${res.error || 'was expected to show an error but did not'}`);
        if (ex.expect !== undefined) {
          const got = res.logs.filter((l) => l.type === 'log').map((l) => l.text).join('\n');
          if (got !== ex.expect) fail(`${where} printed ${JSON.stringify(got)}, expected ${JSON.stringify(ex.expect)}`);
        }
      }
    }
    for (const exercise of lesson.exercises || []) {
      checked.exercises++;
      if (ids.has(exercise.id)) fail(`duplicate id ${exercise.id}`);
      ids.add(exercise.id);
      await checkTask(exercise, `${lesson.id} exercise`);
    }
    if (lesson.project) {
      checked.projects++;
      if (ids.has(lesson.project.id)) fail(`duplicate id ${lesson.project.id}`);
      ids.add(lesson.project.id);
      await checkTask(lesson.project, `${lesson.id} project`);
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
  lessons.forEach((l) => { if (!listed.has(l.id)) fail(`lesson ${l.id} is not in any chapter (typescript/lessons/chapters.js)`); });

  // pictures and interactive widgets
  {
    const vctx = { document: {}, console };
    vctx.window = vctx;
    vm.createContext(vctx);
    const files = [
      ['../visuals/core.js', path.join(root, 'visuals', 'core.js')],
      ['../python/visuals/kit.js', path.join(root, 'python', 'visuals', 'kit.js')]
    ].concat(fs.readdirSync(path.join(tsRoot, 'visuals')).filter((f) => f.endsWith('.js'))
      .sort((a, b) => (a === 'visuals.js') - (b === 'visuals.js') || (b === 'kit.js') - (a === 'kit.js') || a.localeCompare(b))
      .map((f) => ['visuals/' + f, path.join(tsRoot, 'visuals', f)]));
    for (const [rel, abs] of files) {
      if (html.indexOf('src="' + rel + '"') === -1) fail(`typescript/index.html does not load ${rel}`);
      try { vm.runInContext(fs.readFileSync(abs, 'utf8'), vctx, { filename: rel }); }
      catch (e) { fail(`typescript/${rel}: ${e.message}`); }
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
    // code inside widgets that the real compiler should accept (VIS.tsSamples, optional)
    (VIS.tsSamples || []).forEach((s) => {
      const c = engine.compile({ code: s.code });
      if (Boolean(c.error) !== Boolean(s.error)) fail(`widget sample "${s.name}": ${c.error ? c.error.split('\n').slice(0, 3).join(' | ') : 'should have a type error but has none'}`);
    });
    console.log(`Checked ${nw} TypeScript widgets and ${nd} TypeScript diagrams.`);
  }

  if (W.FINAL_QUIZ) checkQuiz('TypeScript final exam', W.FINAL_QUIZ.questions);
  else if (lessons.length) fail('typescript/lessons/final-quiz.js (FINAL_QUIZ) is missing');

  console.log(`\nTypeScript course: checked ${chapters.length} chapters, ${lessons.length} lessons, ${checked.examples} examples, ` +
    `${checked.exercises} exercises, ${checked.projects} projects, ${checked.questions} quiz questions` +
    (checked.browser ? `, and type-checked ${checked.browser} browser exercises.` : '.'));
  return failures;
}

module.exports = { verifyTypeScript, startTypeScript };

if (require.main === module) {
  verifyTypeScript().then((failures) => {
    if (failures) { console.log(`${failures} problem(s) found.`); process.exit(1); }
    console.log('Everything passes.');
  });
}
