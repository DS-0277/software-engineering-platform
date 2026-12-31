/*
 * Checks every lesson in this course.
 *   - every code example runs (unless it is marked expectError / noRun / preview)
 *   - every exercise and project solution passes ALL of its checks
 *   - every exercise and project starter does NOT pass (so nobody gets a free tick)
 *   - every quiz question has a valid answer
 *   - every lesson belongs to a chapter
 *
 * Browser-only exercises (kind: 'dom') are checked in a real browser, not here.
 *
 * Run it from the course folder:   node tests/verify.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const runnerSource = fs.readFileSync(path.join(root, 'runner.js'), 'utf8');
const sandboxRun = new Function(runnerSource + '\n;return __sandboxRun;')();

global.window = { LESSONS: [] };

function listJs(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(listJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}
const jsRoot = path.join(root, 'javascript');
const lessonDir = path.join(jsRoot, 'lessons');
for (const file of listJs(lessonDir)) {
  new Function(fs.readFileSync(file, 'utf8'))();
}
const lessons = global.window.LESSONS;
const chapters = global.window.CHAPTERS || [];
const finalQuiz = global.window.FINAL_QUIZ;

let failures = 0;
const checked = { examples: 0, exercises: 0, projects: 0, questions: 0, browser: 0 };
function fail(msg) { failures++; console.log('  FAIL  ' + msg); }

function checkQuiz(label, questions) {
  questions.forEach((q, i) => {
    checked.questions++;
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2) fail(`${label} question ${i + 1}: missing text or options`);
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) fail(`${label} question ${i + 1}: answer index is out of range`);
    if (!q.explain) fail(`${label} question ${i + 1}: add an explanation`);
  });
}

async function checkTask(task, label) {
  if (!task.id || !task.title || !task.instructions) fail(`${label}: needs id, title and instructions`);
  if (!task.hint) fail(`${task.id}: add a hint`);
  if (task.kind === 'dom') { checked.browser++; return; }
  if (task.kind === 'selfcheck') {
    if (!Array.isArray(task.checklist) || !task.checklist.length) fail(`${task.id}: a self-check project needs a checklist`);
    checked.browser++;
    return;
  }
  const good = await sandboxRun({ code: task.solution, tests: task.tests });
  const failed = good.results.filter((r) => !r.pass);
  if (good.error) fail(`${task.id}: solution has an error: ${good.error}`);
  else if (!good.results.length) fail(`${task.id}: has no checks`);
  else if (failed.length) fail(`${task.id}: solution fails "${failed[0].name}": ${failed[0].message}`);

  const bad = await sandboxRun({ code: task.starter, tests: task.tests });
  const starterPasses = !bad.error && bad.results.length > 0 && bad.results.every((r) => r.pass);
  if (starterPasses) fail(`${task.id}: the starter code already passes every check`);
}

(async function main() {
  const ids = new Set();
  const lessonIds = new Set();

  for (const lesson of lessons) {
    console.log(`Lesson: ${lesson.title}`);
    if (lessonIds.has(lesson.id)) fail(`duplicate lesson id ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (!lesson.sections || !lesson.sections.length) fail(`${lesson.id}: needs sections`);

    for (const section of lesson.sections) {
      for (const [i, ex] of (section.examples || []).entries()) {
        if (ex.noRun || ex.preview) continue;
        checked.examples++;
        const res = await sandboxRun({ code: ex.code, tests: '' });
        if (ex.expectError ? !res.error : res.error) {
          fail(`${lesson.id}: example ${i + 1} in "${section.heading}": ${res.error || 'was expected to show an error but did not'}`);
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

  // chapters
  const listed = new Set();
  chapters.forEach((c) => c.lessons.forEach((id) => {
    if (!lessonIds.has(id)) fail(`chapter "${c.title}" lists a lesson that does not exist: ${id}`);
    if (listed.has(id)) fail(`lesson ${id} is listed in two chapters`);
    listed.add(id);
  }));
  lessons.forEach((l) => { if (!listed.has(l.id)) fail(`lesson ${l.id} is not in any chapter (add it to lessons/chapters.js)`); });

  // pictures and interactive widgets
  {
    const vm = require('vm');
    const ctx = { document: {}, console };
    ctx.window = ctx;
    vm.createContext(ctx);
    for (const f of ['core'].concat(fs.readdirSync(path.join(jsRoot, 'visuals')).filter((n) => n.endsWith('.js')).map((n) => n.slice(0, -3)).sort((a, b) => (a === 'visuals') - (b === 'visuals') || a.localeCompare(b)))) {
      try { vm.runInContext(fs.readFileSync(f === 'core' ? path.join(root, 'visuals', 'core.js') : path.join(jsRoot, 'visuals', f + '.js'), 'utf8'), ctx, { filename: f + '.js' }); }
      catch (e) { fail(`visuals/${f}.js: ${e.message}`); }
    }
    const VIS = ctx.VIS || { list: [], widgets: {}, diagrams: {} };
    let nw = 0, nd = 0;
    const seen = new Set();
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
          if (svg.indexOf('<svg') !== 0 || svg.indexOf('NaN') !== -1) fail(`${label}: the drawing looks wrong`);
        }
      } else fail(`${label}: kind must be widget or diagram`);
      if (!v.title) fail(`${label}: needs a title`);
    }
    Object.keys(VIS.widgets).forEach((k) => { if (!VIS.list.some((v) => v.name === k && v.kind === 'widget')) fail(`widget "${k}" is never used`); });
    Object.keys(VIS.diagrams).forEach((k) => { if (!VIS.list.some((v) => v.name === k && v.kind === 'diagram')) fail(`diagram "${k}" is never used`); });
    console.log(`Checked ${nw} interactive widgets and ${nd} diagrams.`);
  }

  if (finalQuiz) checkQuiz('Final exam', finalQuiz.questions);
  else fail('FINAL_QUIZ is missing');

  console.log(`\nChecked ${chapters.length} chapters, ${lessons.length} lessons, ${checked.examples} examples, ` +
    `${checked.exercises} exercises, ${checked.projects} projects, ${checked.questions} quiz questions.`);
  if (checked.browser) console.log(`(${checked.browser} browser-only exercises/projects are checked in a real browser.)`);
  // the Python course (python/), checked with real Python
  if (fs.existsSync(path.join(root, 'python', 'lessons'))) {
    console.log('\n---- Python course ----');
    failures += await require('./verify-python').verifyPython();
  }
  // the TypeScript course (typescript/), checked with the real TypeScript compiler
  if (fs.existsSync(path.join(root, 'typescript', 'lessons'))) {
    console.log('\n---- TypeScript course ----');
    failures += await require('./verify-typescript').verifyTypeScript();
  }
  // the SQL course (sql/), checked on real SQLite and PostgreSQL (SQL_ENGINES=sqlite for a quick run)
  if (fs.existsSync(path.join(root, 'sql', 'lessons'))) {
    console.log('\n---- SQL course ----');
    failures += await require('./verify-sql').verifySql();
  }
  // the Kotlin course (kotlin/): compiled and run with the real Kotlin compiler (Node 22 or newer; an older Node checks the stored results)
  if (fs.existsSync(path.join(root, 'kotlin', 'lessons'))) {
    console.log('\n---- Kotlin course ----');
    failures += await require('./verify-kotlin').verifyKotlin();
  }
  // the Dart course (dart/): run with the real Dart compiler in Chromium; without a browser, the stored results are checked
  if (fs.existsSync(path.join(root, 'dart', 'lessons'))) {
    console.log('\n---- Dart course ----');
    failures += await require('./verify-dart').verifyDart();
  }
  // the Swift course (swift/): run with the real Swift compiler in Chromium; without a browser, the stored results are checked
  if (fs.existsSync(path.join(root, 'swift', 'lessons'))) {
    console.log('\n---- Swift course ----');
    failures += await require('./verify-swift').verifySwift();
  }
  // the Data Structures & Algorithms course: every example, solution and algorithm run, on real Python
  if (fs.existsSync(path.join(root, 'data-structures-algorithms', 'lessons'))) {
    console.log('\n---- Data Structures & Algorithms course ----');
    failures += await require('./verify-dsa').verifyDsa();
  }
  // the DevOps course: every console exercise solved, every set-up and goal checked (the real Linux ones need a browser: tests/verify-devops-linux.js)
  if (fs.existsSync(path.join(root, 'devops', 'lessons'))) {
    console.log('\n---- DevOps course ----');
    failures += await require('./verify-devops').verifyDevops();
  }
  // the Computer Networking course: every lab solved in the simulated network, every goal checked at the start and at the end
  if (fs.existsSync(path.join(root, 'computer-networking', 'lessons'))) {
    console.log('\n---- Computer Networking course ----');
    failures += await require('./verify-networking').verifyNetworking();
  }
  // the Data Analytics course: every spreadsheet, query, SQL, chart and BI exercise solved, every goal checked at the start and at the end
  if (fs.existsSync(path.join(root, 'data-analytics', 'lessons'))) {
    console.log('\n---- Data Analytics course ----');
    failures += await require('./verify-data-analytics').verifyDataAnalytics();
  }
  // the Data Science course: every notebook solved and every example run with the page's own Python and R (what passed once is in datascience-verified.json)
  if (fs.existsSync(path.join(root, 'data-science', 'lessons'))) {
    console.log('\n---- Data Science course ----');
    failures += await require('./verify-data-science').verifyDataScience();
  }
  // the Project Management course: every plan, board, simulation, document and spreadsheet solved, every goal checked at the start and at the end
  if (fs.existsSync(path.join(root, 'project-management', 'lessons'))) {
    console.log('\n---- Project Management course ----');
    failures += await require('./verify-project-management').verifyProjectManagement();
  }
  // the Software Development Life Cycle course: every stack choice, trace map, pipeline, code bench, simulation and document solved
  if (fs.existsSync(path.join(root, 'sdlc', 'lessons'))) {
    console.log('\n---- Software Development Life Cycle course ----');
    failures += await require('./verify-sdlc').verifySdlc();
  }
  // the Agentic Coding course: every agent task, context shelf, diff, rules bench, Git yard, simulation and document solved
  if (fs.existsSync(path.join(root, 'agentic-coding', 'lessons'))) {
    console.log('\n---- Agentic Coding course ----');
    failures += await require('./verify-agentic-coding').verifyAgenticCoding();
  }
  // the Building AI Agents course: every example run, every code task, desk, simulation and capstone solved
  if (fs.existsSync(path.join(root, 'building-ai-agents', 'lessons'))) {
    console.log('\n---- Building AI Agents course ----');
    failures += await require('./verify-building-ai-agents').verifyBuildingAiAgents();
  }
  // the UX/UI Design course: every design board, note wall, user flow, document, simulation and sorting task solved
  if (fs.existsSync(path.join(root, 'ux-ui-design', 'lessons'))) {
    console.log('\n---- UX/UI Design course ----');
    failures += await require('./verify-ux-ui-design').verifyUxUiDesign();
  }
  // the design courses (software-architecture/, system-design/), built on the shared design kit
  for (const c of ['software-architecture', 'system-design', 'ai-engineering', 'computer-fundamentals', 'cloud-computing', 'data-engineering', 'frameworks-libraries-tools']) {
    if (fs.existsSync(path.join(root, c, 'index.html'))) {
      console.log(`\n---- ${c} course ----`);
      failures += await require('./verify-design').verifyDesignCourse(c);
      if (c === 'ai-engineering') failures += await require('./verify-ai-python').verifyAiPython();
    }
  }
  // Cloud Computing 3D labs: name tags and red warnings must make sense on their own sliders
  if (fs.existsSync(path.join(root, 'cloud-computing', 'visuals', 'labs.js'))) {
    console.log('\n---- Cloud Computing lab warnings ----');
    const win = { cloudLabs: [] }, cat = path.join(root, 'cloud-computing', 'visuals', 'catalog');
    for (const f of fs.readdirSync(cat).sort()) new Function('window', fs.readFileSync(path.join(cat, f), 'utf8'))(win);
    const engine = fs.readFileSync(path.join(root, 'cloud-computing', 'visuals', 'labs.js'), 'utf8');
    const formulas = new Function(engine.match(/const formulas=(\{[\s\S]*?\n\});/)[0] + 'return formulas;')();
    let checked = 0;
    for (const l of win.cloudLabs) {
      if (!l.warn) { fail('cloud lab ' + l.id + ': needs name tags and warning rules (tags, warn)'); continue; }
      checked++;
      const calc = formulas[l.expr], name = 'cloud lab ' + l.id;
      if (!l.tags || !l.tags.s || !l.tags.f) fail(name + ': needs tags with at least s (source) and f (moving dots)');
      if (['fleet', 'network'].includes(l.scene) && !l.tags.m) fail(name + ': ' + l.scene + ' scenes need tags.m for the repeated items');
      const minB = l.y.includes('%') || l.id === 'quorum' ? 0 : 1;
      const bs = l.id === 'subnets' ? [1, 2, 4, 8, 16, 32, 64, 128, 256] : Array.from({ length: l.maxB - minB + 1 }, (_, i) => minB + i);
      let red = 0, green = 0;
      for (let a = 1; a <= l.maxA; a++) for (const b of bs) {
        if (l.id === 'quorum' && b > a) continue;
        const n = calc(a, b), hit = l.warn.find(([t]) => t(a, b, n));
        if (!hit) { green++; continue; }
        red++;
        const msg = hit[1](a, b, n);
        if (typeof msg !== 'string' || msg.length < 20 || /NaN|undefined|Infinity/.test(msg)) fail(name + ': bad warning text at a=' + a + ', b=' + b + ': ' + msg);
      }
      if (!red) fail(name + ': no slider setting triggers its warning');
      if (!green) fail(name + ': every slider setting shows a warning');
    }
    console.log('Checked name tags and warnings for ' + checked + ' of ' + win.cloudLabs.length + ' labs.');
  }
  // Data Engineering dioramas and SQL workshops
  if (fs.existsSync(path.join(root, 'data-engineering', 'index.html'))) {
    console.log('\n---- Data Engineering dioramas and SQL ----');
    failures += await require('./verify-data-engineering').verifyDataEngineering();
  }
  // Frameworks, Libraries & Tools: 3D labs, terminal labs, workflows and pictures
  if (fs.existsSync(path.join(root, 'frameworks-libraries-tools', 'index.html'))) {
    console.log('\n---- Frameworks, Libraries & Tools labs ----');
    failures += await require('./verify-fw').verifyFw();
    failures += await require('./verify-flutter').verifyFlutter();
    failures += await require('./verify-reactnative').verifyReactNative();
    failures += await require('./verify-kmp').verifyKmp();
  }
  // the front door and the 3D Code Library: every ready course must open
  {
    console.log('\n---- Entry points ----');
    const front = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    if (front.indexOf("location.replace('library/index.html')") === -1) fail('index.html does not forward to library/index.html');
    const launcher = fs.readFileSync(path.join(root, 'Software Engineering Platform.app', 'Contents', 'MacOS', 'launcher'), 'utf8');
    if (launcher.indexOf('/library/index.html') === -1) fail('the Mac app does not open library/index.html');
    if (/\/Users\//.test(launcher)) fail('the Mac app has a hard-coded /Users/ path');
    const libWin = {};
    new Function('window', fs.readFileSync(path.join(root, 'library', 'courses.js'), 'utf8'))(libWin);
    let ready = 0;
    const pages = fs.readFileSync(path.join(root, '.github', 'workflows', 'pages.yml'), 'utf8');
    const published = (pages.match(/(?:cp -r |for d in )[^\n;]+/g) || []).join(' ').split(/\s+/);
    for (const section of libWin.LIBRARY_SECTIONS || []) {
      for (const c of section.courses || []) {
        if (!c.ready) continue;
        ready++;
        if (!c.href || !fs.existsSync(path.join(root, 'library', c.href))) fail(`library course ${c.title}: ${c.href} does not exist`);
        // the live site only holds the folders the Pages workflow copies, so each course must be listed there
        const folder = String(c.href).split('/')[1];
        if (published.indexOf(folder) === -1) fail(`library course ${c.title}: ${folder}/ is not copied to the live site by .github/workflows/pages.yml`);
      }
    }
    // the TypeScript course moved from ts/ to typescript/; the old address must keep forwarding
    const oldTs = path.join(root, 'ts', 'index.html');
    if (!fs.existsSync(oldTs) || fs.readFileSync(oldTs, 'utf8').indexOf("location.replace('../typescript/index.html'") === -1) fail('ts/index.html does not forward to typescript/index.html');
    if (fs.existsSync(oldTs) && fs.readdirSync(path.join(root, 'ts')).length !== 1) fail('ts/ should only hold the forwarding index.html');
    console.log(`Checked index.html, the Mac app, the old ts/ address and ${ready} ready courses in the library.`);
  }
  if (failures) {
    console.log(`${failures} problem(s) found.`);
    process.exit(1);
  }
  console.log('Everything passes.');
})();
