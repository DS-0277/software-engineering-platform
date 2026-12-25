/*
 * Checks every lesson of the Data Structures & Algorithms course (data-structures-algorithms/), with real Python
 * (the Python course's Pyodide build in Node) and the shared JavaScript runner.
 *   - every example runs (unless marked expectError / noRun), and so does its JavaScript version
 *   - every exercise and project solution passes all its checks; no starter does
 *   - quizzes, chapters, index.html and the list of visuals fit together
 *   - every algorithm player gives the answer that the Python code beside it gives, on every built-in input
 *
 *   node tests/verify-dsa.js [chapter numbers]      e.g. node tests/verify-dsa.js 3 4
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { startPython } = require('./pyodide-node');
const root = path.join(__dirname, '..'), dir = path.join(root, 'data-structures-algorithms');

function listJs(d) {
  return fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((e) => e.isDirectory() ? listJs(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
}
const py = function () { return String.raw.apply(null, arguments).replace(/\\\$\{/g, '${').replace(/^\n/, '').replace(/\s+$/, ''); };

/* the lessons and visuals, loaded the way the page does it */
function load() {
  const ctx = { document: {}, console, py, LESSONS: [], COURSE: { lang: 'python' }, setTimeout, clearTimeout };
  ctx.window = ctx; vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.relative(root, f) });
  listJs(path.join(dir, 'lessons')).filter((f) => !/chapters\.js|final-quiz\.js/.test(f)).forEach(run);
  ['chapters.js', 'final-quiz.js'].map((f) => path.join(dir, 'lessons', f)).filter(fs.existsSync).forEach(run);
  ['visuals/core.js', 'editor.js', 'kotlin/visuals/ktinfo.js', 'kotlin/visuals/ktlab.js', 'kotlin/visuals/kt3d.js'].forEach((f) => run(path.join(root, f)));
  ['algo.js', 'town.js'].concat(fs.readdirSync(path.join(dir, 'visuals')).filter((f) => /^ch\d+.*\.js$/.test(f)).sort(), 'visuals.js').forEach((f) => run(path.join(dir, 'visuals', f)));
  return { W: ctx };
}
const literal = (x) => typeof x === 'string' ? JSON.stringify(x) : Array.isArray(x) ? '[' + x.map(literal).join(', ') + ']' : x === true ? 'True' : x === false ? 'False' : x == null ? 'None' : String(x);

async function verifyDsa(only) {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  const n = { examples: 0, js: 0, exercises: 0, projects: 0, questions: 0, players: 0 };
  let W; try { W = load().W; } catch (e) { fail(e.message + '\n' + String(e.stack).split('\n')[0]); return 1; }
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const f of listJs(path.join(dir, 'lessons')).concat(listJs(path.join(dir, 'visuals')))) {
    const rel = path.relative(dir, f).split(path.sep).join('/');
    if (!rel.startsWith('visuals/sets/') && !html.includes('src="' + rel + '"')) fail('index.html does not load ' + rel + ' (run node tools/dsa-index.js)');
  }
  const run = await startPython();
  const runnerCtx = vm.createContext({ console, setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask, structuredClone, performance, URL });
  vm.runInContext(fs.readFileSync(path.join(root, 'runner.js'), 'utf8'), runnerCtx);

  const quiz = (label, qs) => qs.forEach((q, i) => {
    n.questions++;
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.answer) || !q.options[q.answer] || !q.explain) fail(`${label} question ${i + 1} is not complete`);
    if (new Set(q.options).size !== q.options.length) fail(`${label} question ${i + 1} has the same option twice`);
  });
  const ids = new Set(), listed = new Set();
  const task = (t) => {
    if (ids.has(t.id)) fail('duplicate id ' + t.id); ids.add(t.id);
    const good = run({ code: t.solution, tests: t.tests }), bad = good.results.find((r) => !r.pass);
    if (good.error) fail(`${t.id}: the solution stops: ${good.error}`);
    else if (!good.results.length) fail(`${t.id}: has no checks`);
    else if (bad) fail(`${t.id}: the solution fails "${bad.name}": ${bad.message}`);
    const start = run({ code: t.starter, tests: t.tests });
    if (!start.error && start.results.length && start.results.every((r) => r.pass)) fail(`${t.id}: the starter already passes`);
  };
  const byId = {}; W.LESSONS.forEach((l) => { if (byId[l.id]) fail('two lessons ' + l.id); byId[l.id] = l; });
  for (const [ci, c] of W.CHAPTERS.entries()) for (const id of c.lessons) {
    const l = byId[id]; listed.add(id);
    if (!l) { fail(`chapter ${c.title}: no lesson ${id}`); continue; }
    if (only && only.length && !only.includes(ci + 1)) continue;
    for (const s of l.sections) for (const ex of s.examples || []) {
      if (!ex.noRun) {
        n.examples++; const r = run({ code: ex.code });
        if (!!ex.expectError !== !!r.error) fail(`${id}, "${s.heading}": ${r.error || 'was expected to stop with an error'}`);
        else if (!ex.expectError && !r.logs.length) fail(`${id}, "${s.heading}": prints nothing`);
        if (process.env.SHOW) console.log(`--- ${id} | ${s.heading}\n${r.logs.map((x) => x.text).join('\n')}`);
        if (ex.js) {
          n.js++; runnerCtx.payload = { code: ex.js }; const j = await vm.runInContext('__sandboxRun(payload)', runnerCtx);
          if (j.error || !j.logs.length) fail(`${id}, "${s.heading}" in JavaScript: ${j.error || 'prints nothing'}`);
          if (process.env.SHOW) console.log(`--- JavaScript\n${j.logs.map((x) => x.text).join('\n')}`);
        }
      }
    }
    if (!l.exercises.length || !l.project || !l.quiz.length) fail(`${id}: needs exercises, a quiz and a project`);
    l.exercises.forEach((t) => { n.exercises++; task(t); });
    if (l.project) { n.projects++; task(l.project); }
    quiz(l.title, l.quiz);
  }
  Object.keys(byId).forEach((id) => { if (!listed.has(id)) fail(`lesson ${id} is in no chapter`); });

  // the visuals
  const VIS = W.VIS, used = new Set(), chapterOf = {};
  W.CHAPTERS.forEach((c, i) => c.lessons.forEach((id) => { chapterOf[id] = i + 1; }));
  for (const v of VIS.list) {
    used.add(v.name); const l = byId[v.lesson];
    if (!l) fail(`visual ${v.name}: no lesson ${v.lesson}`);
    else if (!l.sections.some((s) => s.heading.startsWith(v.after))) fail(`visual ${v.name}: no section "${v.after}" in ${v.lesson}`);
    if (typeof VIS.widgets[v.name] !== 'function') fail(`visual ${v.name} does not exist`);
  }
  Object.keys(VIS.widgets).forEach((k) => { if (!used.has(k)) fail(`visual ${k} is never used`); });
  Object.keys(byId).forEach((id) => { if (!VIS.list.some((v) => v.lesson === id)) fail(`${id} has no visual`); });
  const props = {}; { const pc = vm.createContext({}); pc.window = pc; ['kotlin/visuals/sets/props.js', 'dart/visuals/sets/trains.js', 'swift/visuals/sets/boats.js', 'data-structures-algorithms/visuals/sets/parts.js'].forEach((f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), pc)); Object.assign(props, pc.KT_PROPS); }
  for (const [name, lab] of Object.entries(W.KT3D.labs)) {
    try { lab.scenes.forEach((s) => W.KT3D.statesOf(lab, s)); } catch (e) { fail(`3D lab ${name}: ${e.message}`); }
    Object.entries(lab.actors).forEach(([k, a]) => { if (!/^(bot|glass|link|road|line|beam)$/.test(a[0]) && !props[a[0]]) fail(`3D lab ${name}: no part ${a[0]}`); if (a[1].a && !lab.actors[a[1].a]) fail(`3D lab ${name}: ${k} starts nowhere`); if (a[1].b && !lab.actors[a[1].b]) fail(`3D lab ${name}: ${k} ends nowhere`); });
    lab.scenes.forEach((s) => s.steps.forEach((st, i) => { const lines = (s.code || '').split('\n').length; (st.line || []).forEach((x) => { if (x > lines) fail(`3D lab ${name}, ${s.tab}, step ${i + 1}: line ${x} does not exist`); }); if (!st.t || !st.p) fail(`3D lab ${name}, ${s.tab}, step ${i + 1}: needs t and p`); }));
  }
  for (const [name, spec] of Object.entries(W.ALGO.players)) {
    const v = VIS.list.find((x) => x.name === name); if (only && only.length && v && !only.includes(chapterOf[v.lesson])) continue;
    for (const a of spec.tabs || [spec]) {
      const inputs = a.inputs || spec.inputs || [], base = Object.fromEntries(inputs.map((i) => [i[0], String(i[2])])), code = (a.code || '').replace(/^\n/, '').replace(/\s+$/, '');
      for (const p of [['start', {}]].concat(a.presets || spec.presets || [])) {
        n.players++; const label = `player ${name}${a.tab ? ' / ' + a.tab : ''} (${p[0]})`; let r;
        try { r = W.ALGO.record(a, Object.assign({}, base, p[1]), inputs); } catch (e) { if (!(p[2] === 'refused' && typeof e === 'string')) fail(label + ': ' + (e.message || e)); continue; }
        const lines = code.split('\n').length;
        r.frames.forEach((f, i) => { f.line.forEach((x) => { if (code && x > lines) fail(`${label}, frame ${i + 1}: line ${x} does not exist`); }); if (/undefined|NaN/.test(JSON.stringify([f.note, f.views]))) fail(`${label}, frame ${i + 1}: ${f.note}`); });
        const call = a.call; if (!call) continue;
        const src = 'import bisect, functools, heapq, math, random\nfrom collections import *\n' + (a.prep || spec.prep || '') + '\n' + code + '\nimport json as _j\nprint("=>" + _j.dumps(' + call.replace(/\{(\w+)\}/g, (_, k) => literal(r.values[k])) + '))';
        const got = run({ code: src }), last = got.logs.map((x) => x.text).join('\n').split('=>').pop();
        const norm = (x) => { try { return JSON.stringify(JSON.parse(x)); } catch (e) { return x; } };
        if (got.error) fail(`${label}: Python stops: ${got.error}`);
        else if (norm(last) !== norm(JSON.stringify(r.answer === undefined ? null : r.answer))) fail(`${label}: the player says ${JSON.stringify(r.answer)}, Python says ${last}`);
      }
    }
  }
  if (W.FINAL_QUIZ) {
    quiz('Final exam', W.FINAL_QUIZ.questions);
    const plain = (x) => x.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    for (const q of W.FINAL_QUIZ.questions) if (q.run) { const r = run({ code: q.run }), got = r.logs.map((x) => x.text).join('\n'); if (r.error || got !== plain(q.options[q.answer])) fail(`final exam: prints ${got || r.error}, the answer says ${plain(q.options[q.answer])}`); }
  }
  console.log(`Data Structures & Algorithms: ${W.CHAPTERS.length} chapters, ${W.LESSONS.length} lessons, ${VIS.list.length} visuals. Checked ${n.examples} examples (${n.js} also in JavaScript), ${n.exercises} exercises, ${n.projects} projects, ${n.questions} questions, ${n.players} algorithm runs.`);
  return failures;
}
module.exports = { verifyDsa, load };
if (require.main === module) verifyDsa(process.argv.slice(2).map(Number)).then((f) => { console.log(f ? f + ' problem(s) found.' : 'Everything passes.'); process.exit(f ? 1 : 0); });
