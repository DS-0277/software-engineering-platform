/*
 * Checks every lesson of the DevOps course (devops/) with the same engines the page uses.
 *   - every console exercise and project: the set-up runs without an error, no goal set is reached at the start, and
 *     the solution, typed into a fresh console, reaches every goal; lesson consoles with a solution too
 *   - quizzes, chapters, scenarios, index.html and the list of visuals fit together
 *   - the exercises on the real Linux machine are checked by tests/verify-devops-linux.js, in a browser
 *
 *   node tests/verify-devops.js [chapter numbers]      SHOW=<id> prints that console's solution
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), dir = path.join(root, 'devops');
const listJs = (d) => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  .flatMap((e) => e.isDirectory() ? listJs(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);

/* the lessons, visuals and engines, loaded the way the page does it */
function load() {
  const ctx = { document: { addEventListener() {} }, console, LESSONS: [], COURSE: { lang: 'console' }, setTimeout, clearTimeout, setInterval, clearInterval, TextEncoder, TextDecoder, atob, btoa, performance, WebAssembly, URL, crypto, process, location: { hash: '' }, addEventListener() {} };
  ctx.window = ctx.globalThis = ctx; vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.relative(root, f) });
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) if (!/three\.min|\/app\.js/.test(m[1])) run(path.join(dir, m[1]));
  return { W: ctx, html, run };
}
async function tools(W, run) {
  if (W.OPTOOLS) return;
  run(path.join(dir, 'vendor', 'fzstd.js')); run(path.join(dir, 'vendor', 'wasm_exec.js'));
  W.OPSBIN = {}; const parts = [];
  for (let i = 1; i <= W.OPSTOOLS.PARTS; i++) { run(path.join(dir, 'vendor', `optools-${i}.js`)); parts.push(Buffer.from(W.OPSBIN['optools-' + i], 'base64')); }
  W.packed = Buffer.concat(parts);
  const go = new W.Go(), wasm = await WebAssembly.instantiate(vm.runInContext('fzstd.decompress(new Uint8Array(packed))', W), go.importObject);
  go.run(wasm.instance); while (!W.OPTOOLS) await new Promise((r) => setTimeout(r, 5));
}

async function verifyDevops(only) {
  let failures = 0; const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  const n = { consoles: 0, linux: 0, scenarios: 0, notes: 0, projects: 0, questions: 0, visuals: 0 };
  let L; try { L = load(); } catch (e) { fail(e.message + '\n' + String(e.stack).split('\n')[0]); return 1; }
  const { W, html, run } = L; await tools(W, run);
  for (const f of listJs(path.join(dir, 'lessons')).concat(listJs(path.join(dir, 'visuals')))) {
    const rel = path.relative(dir, f).split(path.sep).join('/');
    if (!rel.startsWith('visuals/sets/') && !html.includes('src="' + rel + '"')) fail('index.html does not load ' + rel + ' (run node tools/devops-index.js)');
  }
  const quiz = (label, qs) => qs.forEach((q, i) => {
    n.questions++;
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.answer) || !q.options[q.answer] || !q.explain) fail(`${label} question ${i + 1} is not complete`);
    if (new Set(q.options).size !== q.options.length) fail(`${label} question ${i + 1} has the same option twice`);
  });
  const U = W.OPSUI, show = process.env.SHOW, times = [];
  const console_ = (id, spec) => {
    n.consoles++; const t0 = Date.now(); let w;
    try { w = U.build(spec); } catch (e) { return fail(`${id}: the set-up stops: ${(e.stack || e.ops || e.message || JSON.stringify(e)).split('\n').slice(0, 3).join(' ')}`); }
    if (w.setupErrors) fail(`${id}: set-up errors: ${w.setupErrors.join(' | ').slice(0, 400)}`);
    for (const p of spec.open || []) if (w.read(p) === null) fail(`${id}: no file ${p} to open`);
    if (!spec.goals || !spec.goals.length) return;
    const got = U.judge(w, spec, spec.goals.map(() => false));
    if (got.every(Boolean)) fail(`${id}: all goals are reached at the start`);
    got.forEach((g, i) => { if (g && !spec.goals[i].keep) fail(`${id}: goal ${i + 1} is ticked at the start: ${spec.goals[i].t}`); });
    if (!spec.solution) { if (!spec.free) fail(`${id}: no solution`); return; }
    w = U.build(spec); const seen = spec.goals.map(() => false); let log = '';
    for (const [p, t] of Object.entries(spec.solution.files || {})) w.write(p, t);
    U.judge(w, spec, seen);
    for (const line of U.lines(spec.solution.run)) {
      if (!line.trim()) continue;
      let r; try { r = w.run(line); } catch (e) { return fail(`${id}: "${line}" stops: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
      log += '$ ' + line + '\n' + r.out + (r.out.endsWith('\n') || !r.out ? '' : '\n'); U.judge(w, spec, seen);
    }
    if (show === id || show === 'all') console.log(`----- ${id}\n${log}`);
    if (!seen.every(Boolean)) fail(`${id}: the solution misses: ${spec.goals.filter((g, i) => !seen[i]).map((g) => g.t + (g.err ? ' (' + g.err.message + ')' : '')).join(' | ')}${show ? '' : '\n' + log.split('\n').slice(-14).join('\n')}`);
    times.push([Date.now() - t0, id]);
  };
  const ids = new Set(), listed = new Set(), byId = {}; W.LESSONS.forEach((l) => { if (byId[l.id]) fail('two lessons ' + l.id); byId[l.id] = l; });
  const task = (t) => {
    if (ids.has(t.id)) fail('duplicate id ' + t.id); ids.add(t.id);
    if (show && show !== 'all' && show !== t.id) return;
    if (t.kind === 'ops') console_(t.id, t);
    else if (t.kind === 'linux') { n.linux++; if (!t.goals.length || !t.solution.run) fail(t.id + ' is not complete'); }
    else if (t.kind === 'scenario') { n.scenarios++; if (t.type === 'choice' && !t.options[t.answer]) fail(t.id + ': no answer'); if (t.type === 'choice' && new Set(t.options.map((o) => o.text)).size !== t.options.length) fail(t.id + ': same option twice'); }
    else if (t.kind === 'decision') n.notes++; else fail(`${t.id}: unknown kind ${t.kind}`);
  };
  const placed = {}; W.VIS.list.forEach((v) => { (placed[v.lesson] = placed[v.lesson] || []).push(v); });
  for (const [ci, c] of W.CHAPTERS.entries()) for (const id of c.lessons) {
    const l = byId[id]; listed.add(id);
    if (!l) { fail(`chapter ${c.title}: no lesson ${id}`); continue; }
    if (only && only.length && !only.includes(ci + 1)) continue;
    if (!placed[id]) fail(`${id}: no visual`);
    for (const v of placed[id] || []) {
      n.visuals++;
      if (!l.sections.some((s) => s.heading.startsWith(v.after))) fail(`${id}: no section "${v.after}" for visual ${v.name}`);
      if (!W.VIS.widgets[v.name]) fail(`${id}: no visual called ${v.name}`);
      const lab = U.labs[v.name]; if (lab && !lab.real && (!show || show === 'all' || show === v.name)) console_(v.name, lab); else if (lab) n.linux++;
    }
    l.exercises.forEach(task); if (l.project) { n.projects++; task(l.project); } else fail(id + ': no project');
    quiz(id, l.quiz); if (l.quiz.length < 3) fail(id + ': fewer than three questions');
    const text = JSON.stringify(l); if (/undefined|\bTODO\b|[—→]/.test(text.replace(/[^"]*undefined (?:name|variable|reference|symbol)[^"]*/g, ''))) fail(`${id}: stray text: ${/.{30}(undefined|\bTODO\b|[—→]).{20}/.exec(text)}`);
    for (const m of text.matchAll(/href=\\"\.\.\/([^#\\"]+)/g)) if (!fs.existsSync(path.join(root, m[1]))) fail(`${id}: link to a missing page ${m[1]}`);
    for (const m of text.matchAll(/href=\\"#\/lesson\/([^\\"]+)/g)) if (!byId[m[1]]) fail(`${id}: link to a missing lesson ${m[1]}`);
  }
  W.LESSONS.forEach((l) => { if (!listed.has(l.id)) fail(l.id + ' is in no chapter'); });
  W.VIS.list.forEach((v) => { if (!byId[v.lesson]) fail(`visual ${v.name} belongs to no lesson`); });
  // the 3D scenes: every part exists, every step moves a known actor
  const props = {}; for (const f of ['kotlin/visuals/sets/props.js', 'dart/visuals/sets/trains.js', 'swift/visuals/sets/boats.js', 'data-structures-algorithms/visuals/sets/parts.js', 'devops/visuals/sets/cargo.js']) { const pc = vm.createContext({}); pc.window = pc; vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), pc); Object.keys(pc.KT_PROPS || {}).forEach((k) => { props[k] = 1; }); }
  // sliders and menus: every goal must be reachable, and none met before anything was moved
  for (const [name, d] of Object.entries((W.HARBOUR && W.HARBOUR.preview.all) || {})) {
    if (!d.goals) continue; const at = (f) => { const r = d.build(d, f); return [r, d.goals.map((g) => { try { return !!g[1](r, f); } catch (e) { return false; } })]; };
    const [, a0] = at(Object.assign({}, d.files)); a0.forEach((x, i) => { if (x) fail(`preview ${name}: goal ${i + 1} is met at the start: ${d.goals[i][0]}`); });
    const S = [].concat(d.tries || [], d.solution || []), got = d.goals.map(() => false); let last; S.forEach((s) => { const [r, g] = at(Object.assign({}, d.files, s)); last = r; g.forEach((x, i) => { if (x) got[i] = true; }); });
    if (last && last.error) fail(`preview ${name}: the solution fails: ${last.error}`); got.forEach((x, i) => { if (!x) fail(`preview ${name}: goal ${i + 1} is not reached: ${d.goals[i][0]}`); });
  }
  // the interview helpers: each turn has a best answer, each card has points, each gap leads to a lesson
  for (const [name, d] of Object.entries((W.HARBOUR && W.HARBOUR.room.all) || {})) d.cases.forEach((c) => c.turns.forEach((t, i) => { if (t.options.filter((o) => o[2] === 2).length !== 1 || t.options.some((o) => ![0, 1, 2].includes(o[2]) || !o[1]) || !t.best) fail(`room ${name}, ${c.title}, turn ${i + 1}: needs one best answer`); }));
  for (const [name, d] of Object.entries((W.HARBOUR && W.HARBOUR.deck.all) || {})) d.cards.forEach((c) => { if (!c.topic || !c.say || (c.points || []).length < 3) fail(`deck ${name}: "${c.q}" is incomplete`); });
  for (const [name, d] of Object.entries((W.HARBOUR && W.HARBOUR.gaps.all) || {})) d.items.forEach((x) => { const c = W.CHAPTERS[x[0] - 1]; if (!c || !c.lessons.includes(x[2])) fail(`gaps ${name}: ${x[2]} is not in chapter ${x[0]}`); });
  for (const [name, d] of Object.entries((W.HARBOUR && W.HARBOUR.dials.all) || {})) {
    const opts = d.controls.map((c) => c.options ? c.options.map((o) => (Array.isArray(o) ? o[0] : o)) : c.min === undefined ? [false, true] : Array.from({ length: Math.floor((c.max - c.min) / (c.step || 1)) + 1 }, (x, i) => +(c.min + i * (c.step || 1)).toFixed(6))), left = new Set((d.goals || []).map((g, i) => i));
    let start = {}; d.controls.forEach((c, i) => { start[c.id] = c.value === undefined ? opts[i][0] : c.value; });
    const all = opts.reduce((a, o) => a * o.length, 1);
    const at = (n) => { if (all <= 20000) { const v = {}; d.controls.forEach((c, i) => { v[c.id] = opts[i][n % opts[i].length]; n = Math.floor(n / opts[i].length); }); return v; } const v = {}; d.controls.forEach((c, i) => { v[c.id] = opts[i][Math.floor(Math.random() * opts[i].length)]; }); return v; };
    try {
      const r0 = d.run(start); (d.goals || []).forEach((g, i) => { if (g[1](start, r0)) fail(`dials ${name}: goal ${i + 1} is met at the start: ${g[0]}`); });
      for (let n = 0; n < Math.min(all, 20000) && (left.size || n < 500); n++) { const v = at(n), r = d.run(v); if (r.table && !Array.isArray(r.table)) { fail(`dials ${name}: table is not a list`); break; } left.forEach((i) => { if (d.goals[i][1](v, r)) left.delete(i); }); }
      left.forEach((i) => fail(`dials ${name}: goal ${i + 1} cannot be reached: ${d.goals[i][0]}`));
    } catch (e) { fail(`dials ${name}: ${e.message}`); }
  }
  for (const [name, lab] of Object.entries(W.KT3D.labs)) {
    try { lab.scenes.forEach((s) => W.KT3D.statesOf(lab, s)); } catch (e) { fail(`3D lab ${name}: ${e.message}`); }
    if (!['dock', 'bay', 'watchroom'].includes(lab.set) && !fs.existsSync(path.join(root, 'kotlin/visuals/sets', lab.set + '.js'))) fail(`3D lab ${name}: no room ${lab.set}`);
    for (const [k, a] of Object.entries(lab.actors)) { if (!/^(bot|glass|link|road|line|beam)$/.test(a[0]) && !props[a[0]]) fail(`3D lab ${name}: no part ${a[0]}`); for (const e of ['a', 'b']) if (a[1][e] && !lab.actors[a[1][e]]) fail(`3D lab ${name}: ${k} is tied to nothing`); }
    lab.scenes.forEach((s) => { Object.keys(s.set || {}).forEach((k) => { if (!lab.actors[k]) fail(`3D lab ${name}, ${s.tab}: sets an unknown actor ${k}`); }); s.steps.forEach((st, i) => { const lines = (s.code || '').split('\n').length; (st.line || []).forEach((x) => { if (x > lines) fail(`3D lab ${name}, ${s.tab}, step ${i + 1}: line ${x} does not exist`); }); if (st.pop && st.pop[3] !== undefined && !lab.scenes[st.pop[3]]) fail(`3D lab ${name}: a popup leads nowhere`); }); });
  }
  Object.keys(W.VIS.widgets).forEach((k) => { if (!W.VIS.list.some((v) => v.name === k)) fail(`visual ${k} is never used`); });
  if (W.FINAL_QUIZ) quiz('final exam', W.FINAL_QUIZ.questions);
  if (process.env.TIME) console.log(times.sort((a, b) => b[0] - a[0]).slice(0, 12));
  console.log(`DevOps course: ${W.LESSONS.length} lessons, ${n.consoles} consoles solved, ${n.scenarios} scenarios, ${n.linux} on real Linux, ${n.projects} projects, ${n.questions} questions, ${n.visuals} visuals: ${failures ? failures + ' problem(s)' : 'all good'}.`);
  return failures;
}
module.exports = { verifyDevops, load, tools };
if (require.main === module) verifyDevops(process.argv.slice(2).map(Number)).then((f) => process.exit(f ? 1 : 0));
