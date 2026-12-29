/*
 * Checks every lesson of the Building AI Agents course (building-ai-agents/) with the same engines the page uses.
 *   - Python: every example runs in the course's own Pyodide (and its JavaScript version in runner.js), starters fail their tests, solutions pass them
 *   - every tool (run viewer, attack desk, team board, context shelf, diff desk, simulator, document desk, chooser ...): it starts without an error, no goal is reached
 *     at the start, and the solution, played into a fresh tool, reaches every goal; tools among the lesson texts too
 *   - small labs, quizzes, chapters, scenarios, 3D scenes, index.html and the list of visuals fit together
 *
 *   node tests/verify-building-ai-agents.js [chapter numbers]      SHOW=<id> prints what that tool holds after the solution      TIME=1 the slowest tools      OUT=<lesson id or all> prints what the examples and solutions print
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { startPython } = require('./pyodide-node.js');
const root = path.join(__dirname, '..'), dir = path.join(root, 'building-ai-agents');
const listJs = (d) => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  .flatMap((e) => e.isDirectory() ? listJs(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);

/* the lessons, visuals and engines, loaded the way the page does it */
function load() {
  const ctx = { document: { addEventListener() {} }, console, LESSONS: [], COURSE: { lang: 'python' }, setTimeout, clearTimeout, setInterval, clearInterval, TextEncoder, TextDecoder, atob, btoa, performance, WebAssembly, URL, Blob, crypto, location: { hash: '' }, addEventListener() {} };
  ctx.window = ctx.globalThis = ctx; vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.relative(root, f) });
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) if (!/three\.min|\/app\.js|sqlcore|sqlrunner|pyrunner|setup\.js/.test(m[1])) run(path.join(dir, m[1]));
  return { W: ctx, html, run };
}
async function verifyBuildingAiAgents(only) {
  let failures = 0; const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  const n = { runs: 0, code: 0, tools: 0, scenarios: 0, notes: 0, projects: 0, questions: 0, visuals: 0 };
  let L; try { L = load(); } catch (e) { fail(e.message + '\n' + String(e.stack).split('\n')[0]); return 1; }
  const { W, html } = L;
  for (const f of listJs(path.join(dir, 'lessons')).concat(listJs(path.join(dir, 'visuals')))) {
    const rel = path.relative(dir, f).split(path.sep).join('/');
    if (!rel.startsWith('visuals/sets/') && !html.includes('src="' + rel + '"')) fail('index.html does not load ' + rel + ' (run node tools/building-ai-agents-index.js)');
  }
  const quiz = (label, qs) => qs.forEach((q, i) => {
    n.questions++;
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.answer) || !q.options[q.answer] || !q.explain) fail(`${label} question ${i + 1} is not complete`);
    if (new Set(q.options).size !== q.options.length) fail(`${label} question ${i + 1} has the same option twice`);
  });
  const D = W.DESK, show = process.env.SHOW, times = [];
  const word = (s) => String(s).replace(/<[^>]+>/g, '').slice(0, 90);
  const tool = async (id, spec) => {
    n.tools++; const t0 = Date.now(); let s;
    try { s = D.build(spec); } catch (e) { return fail(`${id}: the set-up stops: ${(e.stack || String(e)).split('\n').slice(0, 4).join(' ')}`); }
    if (!spec.goals || !spec.goals.length) return;
    try {
      const at0 = D.judge(s, spec, spec.goals.map(() => false)); at0.forEach((g, i) => { if (g && !spec.goals[i].keep) fail(`${id}: goal ${i + 1} is ticked at the start: ${word(spec.goals[i].t)}`); }); if (at0.every(Boolean)) fail(`${id}: all goals are reached at the start`);
      s = D.build(spec); s.free = true; const got = spec.goals.map(() => false);
      D.play(s, spec.solution, () => D.judge(s, spec, got));
      D.judge(s, spec, got);
      if (spec.kind === 'sim') { const ends = {}; const ways = W.SIMWALK(spec, (e) => { ends[e.end[2]] = 1; }); spec.ends.forEach((e) => { if (!ends[e[2]] && ways < 20000) fail(`${id}: nobody can reach the end "${e[2]}"`); }); if (Object.keys(ends).length < 2) fail(`${id}: every way leads to the same end`); }
      if (show === id) console.log(spec.kind === 'sim' ? [s.m, s.path, s.end] : spec.kind === 'plan' ? s.R : s.cards || s.v || s);
      got.forEach((g, i) => { if (!g) fail(`${id}: the solution misses goal ${i + 1}: ${word(spec.goals[i].t)}${spec.goals[i].err ? ' (' + spec.goals[i].err.message + ')' : ''}${s.why && s.why[i] ? ' (' + s.why[i] + ')' : ''}${s.broken ? ' (' + s.broken + ')' : ''}`); });
    } catch (e) { return fail(`${id}: ${(e.stack || String(e)).split('\n').slice(0, 4).join(' ')}`); }
    times.push([Date.now() - t0, id]);
  };
  const code = [], runs = []; const ids = new Set(), listed = new Set(), byId = {}, jobs = []; W.LESSONS.forEach((l) => { if (byId[l.id]) fail('two lessons ' + l.id); byId[l.id] = l; });
  const task = (t) => {
    if (ids.has(t.id)) fail('duplicate id ' + t.id); ids.add(t.id);
    if (D.kinds[t.kind]) jobs.push([t.id, t]);
    else if (t.kind === 'scenario') { n.scenarios++; if (t.type === 'choice' && !t.options[t.answer]) fail(t.id + ': no answer'); if (t.type === 'choice' && new Set(t.options.map((o) => o.text)).size !== t.options.length) fail(t.id + ': same option twice'); }
    else if (t.kind === 'decision') n.notes++; else if (t.tests) code.push(t); else fail(`${t.id}: unknown kind ${t.kind}`);
  };
  const placed = {}, seen = new Set(); W.VIS.list.forEach((v) => { (placed[v.lesson] = placed[v.lesson] || []).push(v); });
  for (const [ci, c] of W.CHAPTERS.entries()) for (const id of c.lessons) {
    const l = byId[id]; listed.add(id);
    if (!l) { fail(`chapter ${c.title}: no lesson ${id}`); continue; }
    if (only && only.length && !only.includes(ci + 1)) continue;
    if (!placed[id]) fail(`${id}: no visual`);
    for (const v of placed[id] || []) {
      n.visuals++; seen.add(v.name);
      if (!l.sections.some((s) => s.heading.startsWith(v.after))) fail(`${id}: no section "${v.after}" for visual ${v.name}`);
      if (!W.VIS.widgets[v.name]) fail(`${id}: no visual called ${v.name}`);
      if (D.labs[v.name]) jobs.push([v.name, D.labs[v.name]]);
    }
    l.sections.forEach((x) => (x.examples || []).forEach((e, i) => { if (!e.noRun) runs.push([id + ' / ' + x.heading, e, id]); }));
    l.exercises.forEach(task); if (l.project) { n.projects++; task(l.project); } else fail(id + ': no project');
    quiz(id, l.quiz); if (l.quiz.length < 3) fail(id + ': fewer than three questions');
    const text = JSON.stringify(l, (k, v) => (typeof v === 'string' && v.length > 1e5 ? v.slice(0, 2000) : v)); if (/undefined|\bTODO\b|[—→]/.test(text)) fail(`${id}: stray text: ${(/.{0,30}(undefined|\bTODO\b|[—→]).{0,20}/.exec(text) || [''])[0]}`);
    for (const m of text.matchAll(/href=\\"\.\.\/([^#\\"]+)/g)) if (!fs.existsSync(path.join(root, m[1]))) fail(`${id}: link to a missing page ${m[1]}`);
    for (const m of text.matchAll(/href=\\"#\/lesson\/([^\\"]+)/g)) if (!byId[m[1]]) fail(`${id}: link to a missing lesson ${m[1]}`);
  }
  for (const j of jobs) await tool(j[0], j[1]);
  // the Python (and the JavaScript beside it)
  if (runs.length || code.length) {
    const files = { 'spoke.py': fs.readFileSync(path.join(dir, 'engine/spoke.py'), 'utf8') }, py = await startPython(), out = process.env.OUT;
    if (W.SPOKE_PY !== files['spoke.py']) fail('engine/spoke.py.js is not up to date (run node tools/building-ai-agents-index.js)');
    const lines = (r) => { let rest = ''; return r.logs.map((l) => { const m = /^\u2063(\w+)([+ ])([\s\S]*)$/.exec(l.text); if (!m) return l.text; rest += m[3]; if (m[2] === '+') return ''; const d = JSON.parse(rest); rest = ''; return m[1] === 'run' ? W.RUNVIEW.items(d.items).map((x) => '    ' + x.k + ': ' + x.t).join('\n') + (d.steps ? `\n    (${d.end}, ${d.steps} steps, ${d.tokens} tokens, $${d.cost.toFixed(4)})` : '') : m[1] === 'table' ? [d.columns].concat(d.rows).map((x) => '    ' + x.join(' | ')).join('\n') : d.rows.map((x) => '    ' + x[0] + ' ' + Math.round(x[1] * 100) + '%').join('\n'); }).join('\n'); };
    for (const [name, e, id] of runs) {
      n.runs++; const r = await py({ code: e.code, tests: '', files });
      if (!!r.error !== !!e.fails) fail(`${name}: ${r.error || 'was meant to end with an error'}`); if (!r.logs.length && !r.error) fail(`${name}: prints nothing`);
      if (out === 'all' || out === id) console.log(`--- ${name}\n${lines(r)}${r.error ? '\n    ERROR ' + r.error : ''}`);
      if (e.js) { const j = await W.runCode(e.js, ''); if (j.error) fail(`${name}, JavaScript: ${j.error}`); else if (!j.logs.length) fail(`${name}, JavaScript prints nothing`); else if (out && (out === 'all' || out === id)) console.log(lines(j) === lines(r) ? '    (JavaScript prints the same)' : '--- in JavaScript\n' + lines(j)); }
    }
    for (const t of code) {
      n.code++; const a = await py({ code: t.starter, tests: t.tests, files }), b = await py({ code: t.solution, tests: t.tests, files });
      if (!a.error && a.results.length && a.results.every((x) => x.pass)) fail(`${t.id}: the starter passes already`);
      if (b.error || !b.results.length || b.results.some((x) => !x.pass)) fail(`${t.id}: the solution fails: ${b.error || b.results.filter((x) => !x.pass).map((x) => x.name + ": " + x.message).join('; ')}`);
      if (out === 'all' || out === t.id.replace(/-(\d+|p)$/, '')) console.log(`--- solution ${t.id}\n${lines(b)}`);
    }
  }
  W.LESSONS.forEach((l) => { if (!listed.has(l.id)) fail(l.id + ' is in no chapter'); });
  W.VIS.list.forEach((v) => { if (!byId[v.lesson]) fail(`visual ${v.name} belongs to no lesson`); });
  // the small labs: sliders reach their goals, every case has an answer, every wrong cell exists
  const B = W.BENCH.all, F = W.FERN, val = (x) => (typeof x === 'function' ? x(F) : x), mine = (k) => Object.entries(B[k]).filter(([x]) => !only || !only.length || seen.has(x));
  const draws = (name, r) => [].concat(r.chart || [], r.charts || []).forEach((c) => { c = val(c); if (!c || !c.type || !c.data || !c.data.length) return fail(`${name}: a chart has no data`); const f = [].concat(c.x || [], c.y || [], c.color || []); f.forEach((k) => { if (typeof k === 'string' && !(k in c.data[0])) fail(`${name}: the chart has no field ${k}`); }); });
  for (const [name, d] of mine('dials')) {
    try {
      const start = {}; d.controls.forEach((c) => { if (c.fmt && typeof c.fmt !== 'function') fail(`${name}: fmt has to be a function`); start[c.id] = c.value === undefined && c.options ? c.options[0][0] : c.value; });
      const r0 = d.run(Object.assign({}, start)); draws(name, r0); (d.goals || []).forEach((g, i) => { if (g[1](start, r0)) fail(`${name}: goal ${i + 1} is met at the start: ${g[0]}`); });
      const left = new Set((d.goals || []).map((g, i) => i)); (d.tries || []).forEach((t) => { const v = Object.assign({}, start, t), r = d.run(v); draws(name, r); left.forEach((i) => { if (d.goals[i][1](v, r)) left.delete(i); }); if (/undefined|NaN|Infinity/.test(JSON.stringify([r.say, r.cards]))) fail(`${name}: a number is missing: ${JSON.stringify([r.say, r.cards]).slice(0, 160)}`); });
      left.forEach((i) => fail(`${name}: no setting in tries reaches goal ${i + 1}: ${d.goals[i][0]}`));
      // the ends of every slider
      d.controls.forEach((c) => (c.options ? c.options.map((o) => o[0]) : [c.min, c.max]).forEach((x) => { const v = Object.assign({}, start); v[c.id] = x; const r = d.run(v); draws(name, r); if (/undefined|NaN|Infinity/.test(JSON.stringify([r.say, r.cards]))) fail(`${name}: a number is missing at ${c.id} = ${x}`); }));
    } catch (e) { fail(`${name}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
  }
  for (const [name, d] of Object.entries((W.STUDIO && W.STUDIO.CHOICES) || {})) try { d.goals.forEach((g, i) => { if (g[1]([])) fail(`${name}: goal ${i + 1} is met at the start`); if (!g[1](d.solve)) fail(`${name}: the solution misses goal ${i + 1}`); }); d.show([]); if (d.solve.some((x) => !d.items.some((y) => y[0] === x))) fail(`${name}: the solution has an unknown card`); d.show(d.items.map((x) => x[0])); } catch (e) { fail(`${name}: ${e.message}`); }
  for (const [name, d] of mine('judge')) try { val(d.items).forEach((x, i) => { draws(name, x); if (!x.q || !x.options || !x.options[x.answer] || x.options.some((o) => !o[1])) fail(`${name}: case ${i + 1} is not complete`); if (x.table) val(x.table); if (x.html) val(x.html); }); } catch (e) { fail(`${name}: ${e.message}`); }
  for (const [name, d] of mine('steps')) try { val(d.steps).forEach((x) => { draws(name, x); if (!x.t || !x.p) fail(`${name}: a step has no text`); if (x.table) val(x.table); }); } catch (e) { fail(`${name}: ${e.message}`); }
  for (const [name, d] of mine('talk')) d.cases.forEach((c) => c.turns.forEach((t, i) => { if (t.options.filter((o) => o[2] === 2).length !== 1 || t.options.some((o) => ![0, 1, 2].includes(o[2]) || !o[1]) || t.best === undefined) fail(`${name}, ${c.title}, turn ${i + 1}: needs one best answer`); }));
  for (const [name, d] of mine('spot')) { const r = val(d.rows); Object.keys(d.wrong).forEach((k) => { const [i, c] = k.split(',').map(Number); if (!r[i] || r[i][c] === undefined) fail(`${name}: no cell ${k}`); }); r.forEach((x) => { if (x.length !== d.head.length) fail(`${name}: a row has ${x.length} cells`); }); }
  for (const [name, d] of mine('deck')) d.cards.forEach((c) => { if (!c.topic || !c.say || (c.points || []).length < 3) fail(`${name}: "${c.q}" is incomplete`); });
  for (const [name, d] of mine('gaps')) d.items.forEach((x) => { if (!byId[x[2]]) fail(`${name}: no lesson ${x[2]}`); });
  // the 3D scenes: every part exists, every step moves a known actor
  const props = {}; for (const f of ['kotlin/visuals/sets/props.js', 'data-analytics/visuals/sets/garden.js', 'project-management/visuals/sets/site.js', 'sdlc/visuals/sets/craft.js', 'agentic-coding/visuals/sets/joiner.js', 'building-ai-agents/visuals/sets/bikes.js'].filter((x) => fs.existsSync(path.join(root, x)))) { const pc = vm.createContext({}); pc.window = pc; vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), pc); Object.keys(pc.KT_PROPS || {}).forEach((k) => { props[k] = 1; }); }
  const names = {}; fs.readdirSync(path.join(dir, 'visuals')).filter((f) => /^ch\d+\.js$/.test(f)).forEach((f) => (fs.readFileSync(path.join(dir, 'visuals', f), 'utf8').match(/(?:KT3D|KTINFO|KTLAB|BENCH)\.(?:lab|sheet|custom|steps|dials|judge|talk|spot|deck|gaps|sort|trace|predict|slots|clinic)\('[^']+'/g) || []).forEach((x) => { const k = x.split("'")[1]; if (names[k]) fail(`two visuals are called ${k}: in ${names[k]} and ${f}`); names[k] = f; }));
  for (const [name, lab] of Object.entries(W.KT3D.labs)) {
    try { lab.scenes.forEach((s) => W.KT3D.statesOf(lab, s)); } catch (e) { fail(`3D lab ${name}: ${e.message}`); }
    if (!['building-ai-agents/visuals/sets', 'agentic-coding/visuals/sets', 'sdlc/visuals/sets', 'kotlin/visuals/sets', 'project-management/visuals/sets', 'data-analytics/visuals/sets', 'data-science/visuals/sets'].some((p) => fs.existsSync(path.join(root, p, lab.set + '.js')))) fail(`3D lab ${name}: no room ${lab.set}`);
    for (const [k, a] of Object.entries(lab.actors)) { if (!/^(bot|glass|link|road|line|beam|rails)$/.test(a[0]) && !props[a[0]]) fail(`3D lab ${name}: no part ${a[0]}`); for (const e of ['a', 'b']) if (a[1][e] && !lab.actors[a[1][e]]) fail(`3D lab ${name}: ${k} is tied to nothing`); }
    lab.scenes.forEach((s) => { Object.keys(s.set || {}).forEach((k) => { if (!lab.actors[k]) fail(`3D lab ${name}, ${s.tab}: sets an unknown actor ${k}`); }); s.steps.forEach((st, i) => { const lines = (s.code || '').split('\n').length; (st.line || []).forEach((x) => { if (x > lines) fail(`3D lab ${name}, ${s.tab}, step ${i + 1}: line ${x} does not exist`); }); if (st.pop && !(st.pop[3] === 'close' || (st.pop[3] === 'next' ? i < s.steps.length - 1 : lab.scenes[st.pop[3]] && lab.scenes[st.pop[3]] !== s))) fail(`3D lab ${name}: a popup leads nowhere`); }); });
  }
  Object.keys(W.VIS.widgets).forEach((k) => { if (!W.VIS.list.some((v) => v.name === k)) fail(`visual ${k} is never used`); });
  if (W.FINAL_QUIZ) quiz('final exam', W.FINAL_QUIZ.questions);
  if (process.env.TIME) console.log(times.sort((a, b) => b[0] - a[0]).slice(0, 12));
  console.log(`Building AI Agents course: ${W.LESSONS.length} lessons, ${n.runs} examples run, ${n.code} code tasks, ${n.tools} tools solved, ${n.scenarios} scenarios, ${n.projects} projects, ${n.questions} questions, ${n.visuals} visuals: ${failures ? failures + ' problem(s)' : 'all good'}.`);
  return failures;
}
module.exports = { verifyBuildingAiAgents, load };
if (require.main === module) verifyBuildingAiAgents(process.argv.slice(2).map(Number)).then((f) => process.exit(f ? 1 : 0));
