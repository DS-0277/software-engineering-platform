/*
 * Checks every lesson in the SQL course (sql/) on BOTH real engines, SQLite and
 * PostgreSQL, exactly as packed for the page (sql/vendor/), with the same
 * runner code (sql/sqlcore.js) and the same lesson set-up (sql/resolve.js).
 *   - every example runs without an error (unless it is marked expectError)
 *     and, when it says so, returns the expected number of rows (expectRows)
 *   - every exercise and project solution passes ALL of its checks
 *   - every exercise and project starter does NOT pass
 *   - every quiz question has a valid answer, every lesson is in a chapter
 *   - every picture and widget is connected to a lesson section
 *
 * Run it from the course folder:   node tests/verify-sql.js
 * (node tests/verify.js runs this too, after the other courses.)
 * Only one engine:                 SQL_ENGINES=sqlite node tests/verify-sql.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { startSql } = require('./sql-node');

const root = path.join(__dirname, '..');
const sqlRoot = path.join(root, 'sql');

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

function loadLessons(fail) {
  const ctx = { window: { LESSONS: [] }, console };
  ctx.sql = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/\\`/g, '`'); };
  vm.createContext(ctx);
  for (const file of listJs(path.join(sqlRoot, 'lessons'))) {
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: path.relative(root, file) }); }
    catch (e) { fail(`${path.relative(root, file)}: ${e.message}`); }
  }
  return ctx.window;
}

async function verifySql() {
  let failures = 0;
  const fail = (msg) => { failures++; console.log('  FAIL  ' + msg); };
  const engines = (process.env.SQL_ENGINES || 'sqlite,postgres').split(',');
  const sql = await startSql({ postgres: engines.includes('postgres') });
  const resolve = new Function(fs.readFileSync(path.join(sqlRoot, 'resolve.js'), 'utf8') + '\n;return __sqlResolve;')();
  const html = fs.readFileSync(path.join(sqlRoot, 'index.html'), 'utf8');

  // index.html loads every lesson file
  for (const file of listJs(path.join(sqlRoot, 'lessons'))) {
    const rel = path.relative(sqlRoot, file).split(path.sep).join('/');
    if (html.indexOf('src="' + rel + '"') === -1) fail(`sql/index.html does not load ${rel} (run node tools/sql-index.js)`);
  }

  const checked = { examples: 0, exercises: 0, projects: 0, questions: 0 };
  let W0 = null;
  for (const engine of engines) {
    const adapter = sql[engine];
    console.log(`\n${adapter.version}`);
    const W = loadLessons(fail);
    if (!W0) W0 = W;
    resolve(W.LESSONS, W.FINAL_QUIZ, engine);
    const run = (payload) => sql.core.run(adapter, Object.assign({ datasets: sql.datasets, timeLimit: 5000 }, payload));

    async function checkTask(task, label) {
      if (!task.id || !task.title || !task.instructions) fail(`${label}: needs id, title and instructions`);
      if (!task.hint) fail(`${task.id}: add a hint`);
      if (typeof task.solution !== 'string' || typeof task.starter !== 'string' || typeof task.tests !== 'string') {
        fail(`${task.id} (${engine}): needs starter, solution and tests`);
        return;
      }
      const opts = { tests: task.tests, db: task.db, setup: task.setup };
      const good = await run(Object.assign({ code: task.solution }, opts));
      const failed = good.results.filter((r) => !r.pass);
      if (good.error) fail(`${task.id} (${engine}): solution has an error: ${good.error}`);
      else if (!good.results.length) fail(`${task.id} (${engine}): has no checks`);
      else if (failed.length) fail(`${task.id} (${engine}): solution fails "${failed[0].name}": ${failed[0].message}`);
      const bad = await run(Object.assign({ code: task.starter }, opts));
      if (!bad.error && bad.results.length > 0 && bad.results.every((r) => r.pass)) fail(`${task.id} (${engine}): the starter code already passes every check`);
    }

    const ids = new Set();
    for (const lesson of W.LESSONS) {
      process.stdout.write(`  ${lesson.title}\n`);
      for (const section of lesson.sections || []) {
        for (const [i, ex] of (section.examples || []).entries()) {
          if (ex.noRun || (ex.only && ex.only !== engine)) continue;
          checked.examples++;
          const where = `${lesson.id} (${engine}): example ${i + 1} in "${section.heading}"`;
          const res = await run({ code: ex.code, db: ex.db, setup: ex.setup });
          if (ex.expectError ? !res.error : res.error) fail(`${where}: ${res.error || 'was expected to show an error but did not'}`);
          if (ex.expectRows !== undefined) {
            const t = res.logs.filter((l) => l.type === 'table').pop();
            if (!t || t.total !== ex.expectRows) fail(`${where}: expected ${ex.expectRows} rows, got ${t ? t.total : 'no result'}`);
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
    }
  }

  // the parts that do not depend on the engine
  const W = W0 || loadLessons(fail);
  const lessons = W.LESSONS;
  const chapters = W.CHAPTERS || [];
  function checkQuiz(label, questions) {
    questions.forEach((q, i) => {
      checked.questions++;
      if (!q.q || !Array.isArray(q.options) || q.options.length < 2) fail(`${label} question ${i + 1}: missing text or options`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${label} question ${i + 1}: answer index is out of range`);
      if (!q.explain) fail(`${label} question ${i + 1}: add an explanation`);
    });
  }
  const lessonIds = new Set();
  for (const lesson of lessons) {
    if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.sections || !lesson.sections.length) fail(`${lesson.id}: needs sections`);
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
  lessons.forEach((l) => { if (!listed.has(l.id)) fail(`lesson ${l.id} is not in any chapter (sql/lessons/chapters.js)`); });

  // pictures and interactive widgets
  {
    const vctx = { document: {}, console };
    vctx.window = vctx;
    vm.createContext(vctx);
    const files = [
      ['../visuals/core.js', path.join(root, 'visuals', 'core.js')],
      ['../python/visuals/kit.js', path.join(root, 'python', 'visuals', 'kit.js')]
    ].concat(listJs(path.join(sqlRoot, 'visuals')).map((f) => path.basename(f))
      .sort((a, b) => (a === 'visuals.js') - (b === 'visuals.js') || (b === 'kit.js') - (a === 'kit.js') || a.localeCompare(b))
      .map((f) => ['visuals/' + f, path.join(sqlRoot, 'visuals', f)]));
    for (const [rel, abs] of files) {
      if (html.indexOf('src="' + rel + '"') === -1) fail(`sql/index.html does not load ${rel}`);
      try { vm.runInContext(fs.readFileSync(abs, 'utf8'), vctx, { filename: rel }); }
      catch (e) { fail(`sql/${rel}: ${e.message}`); }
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
    // SQL inside widgets (VIS.sqlSamples, optional): it must run on its engine (both if none is named),
    // and when a sample gives expect: [[...]] the rows must match what the widget claims.
    for (const s of VIS.sqlSamples || []) {
      for (const engine of engines) {
        if (s.engine && s.engine !== engine) continue;
        const res = await sql.core.run(sql[engine], { code: s.code || s.sql, db: s.db || 'bookshop', datasets: sql.datasets });
        if (res.error) { fail(`widget SQL "${s.name}" (${engine}): ${res.error.split('\n')[0]}`); continue; }
        if (s.expect) {
          const t = (res.logs || []).filter((l) => l.type === 'table').pop();
          const got = JSON.stringify(t ? t.rows : null), want = JSON.stringify(s.expect);
          if (got !== want) fail(`widget SQL "${s.name}" (${engine}): expected ${want}, got ${got}`);
        }
      }
    }
    console.log(`\nChecked ${nw} SQL widgets and ${nd} SQL diagrams.`);
  }

  if (W.FINAL_QUIZ) checkQuiz('SQL final exam', W.FINAL_QUIZ.questions);
  else if (lessons.length) fail('sql/lessons/final-quiz.js (FINAL_QUIZ) is missing');

  console.log(`SQL course: checked ${chapters.length} chapters, ${lessons.length} lessons on ${engines.join(' and ')}: ` +
    `${checked.examples} example runs, ${checked.exercises} exercise checks, ${checked.projects} project checks, ${checked.questions} quiz questions.`);
  return failures;
}

module.exports = { verifySql };

if (require.main === module) {
  verifySql().then((failures) => {
    if (failures) { console.log(`${failures} problem(s) found.`); process.exit(1); }
    console.log('Everything passes.');
  });
}
