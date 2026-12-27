/*
 * Checks every lesson of the Data Science course (data-science/) with the same Python and R the page uses.
 *   - every notebook: its first cells don't reach a goal, and the solution, run in an empty memory, reaches every goal; notebooks among the lesson texts too
 *   - every code example in the lessons: run again, it prints what the lesson shows
 *   - small labs, quizzes, chapters, scenarios, 3D scenes, index.html and the list of visuals fit together
 * Notebooks that passed once are kept in tests/datascience-verified.json and are only run again when they, their data or the engine change.
 *
 *   node tests/verify-data-science.js [chapter numbers]      SHOW=<id> prints what the solution of that notebook prints      ALL=1 runs everything again
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const crypto = require('crypto'), { startDS } = require('./ds-node');
const root = path.join(__dirname, '..'), dir = path.join(root, 'data-science');
const listJs = (d) => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  .flatMap((e) => e.isDirectory() ? listJs(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);

/* the lessons, visuals and engines, loaded the way the page does it */
function load() {
  const ctx = { document: { addEventListener() {} }, console, LESSONS: [], COURSE: { lang: 'text' }, setTimeout, clearTimeout, setInterval, clearInterval, TextEncoder, TextDecoder, atob, btoa, performance, WebAssembly, URL, Blob, crypto, location: { hash: '' }, addEventListener() {} };
  ctx.window = ctx.globalThis = ctx; vm.createContext(ctx);
  const run = (f) => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.relative(root, f) });
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"]+)"/g)) if (!/three\.min|\/app\.js|sqlcore|sqlrunner/.test(m[1])) run(path.join(dir, m[1]));
  return { W: ctx, html, run };
}
async function verifyDataScience(only) {
  let failures = 0; const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  const n = { tools: 0, examples: 0, scenarios: 0, notes: 0, projects: 0, questions: 0, visuals: 0 };
  let L; try { L = load(); } catch (e) { fail(e.message + '\n' + String(e.stack).split('\n')[0]); return 1; }
  const { W, html } = L;
  for (const f of listJs(path.join(dir, 'lessons')).concat(listJs(path.join(dir, 'visuals')))) {
    const rel = path.relative(dir, f).split(path.sep).join('/');
    if (!rel.startsWith('visuals/sets/') && !html.includes('src="' + rel + '"')) fail('index.html does not load ' + rel + ' (run node tools/data-science-index.js)');
  }
  const quiz = (label, qs) => qs.forEach((q, i) => {
    n.questions++;
    if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.answer) || !q.options[q.answer] || !q.explain) fail(`${label} question ${i + 1} is not complete`);
    if (new Set(q.options).size !== q.options.length) fail(`${label} question ${i + 1} has the same option twice`);
  });
  const D = W.DESK, show = process.env.SHOW, record = path.join(__dirname, 'datascience-verified.json'), md5 = (t) => crypto.createHash('md5').update(t).digest('hex');
  let known = {}; try { known = JSON.parse(fs.readFileSync(record, 'utf8')); } catch (e) { /* no record yet */ } if (process.env.ALL) known = {};
  const engine = md5(['engine/garden.js', 'engine/pykernel.js', 'engine/rkernel.js', 'engine/kernel.js', '../data-analytics/engine/data.js'].map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('')), fresh = {}, times = [];
  let ds = null; const start = async () => ds || (ds = await startDS()), word = (s) => String(s).replace(/<[^>]+>/g, '').slice(0, 90);
  const errOf = (r) => { const c = r.cells.find((x) => !x.ok), o = c && c.out.find((x) => x.k === 'err'); return o ? 'cell ' + (c.i + 1) + ': ' + o.v + ' ' + (o.lines || []).slice(-1).map((l) => 'line ' + l.n + ': ' + l.code) : ''; };
  const tool = async (id, spec) => {
    n.tools++; if (!spec.goals) return; const key = md5(engine + JSON.stringify([spec.lang, spec.setup, spec.cells, spec.solution, spec.goals.map((g) => [g.t, g.py, g.ask])])); if (known[id] === key && show !== id) { fresh[id] = key; return; }
    const bad = failures, t0 = Date.now();
    try {
      const h = await start(); let s = D.build(spec); s.take(await h.run(s.job())); s.free = false;
      const at0 = D.judge(s, spec, spec.goals.map(() => false)); at0.forEach((g, i) => { if (g) fail(`${id}: goal ${i + 1} is ticked at the start: ${word(spec.goals[i].t)}`); });
      if (spec.goals.some((g) => g.py)) {
        s = D.build(spec); s.play(spec.solution); const r = await h.run(s.job()); if (errOf(r)) fail(`${id}: the solution stops at ${errOf(r)}`); s.take(r); s.free = true;
        if (show === id) r.cells.forEach((c) => c.out.forEach((o) => console.log(/img|svg/.test(o.k) ? '[' + o.k + ']' : o.k === 'html' ? o.v.replace(/<\/t[dh]>/g, '  ').replace(/<\/tr>/g, '\n').replace(/<[^>]+>/g, '').replace(/\n\s*\n+/g, '\n') : o.v)));
        const got = D.judge(s, spec, spec.goals.map(() => false)); got.forEach((g, i) => { const c = (r.checks || [])[i] || {}; if (!g) fail(`${id}: the solution misses goal ${i + 1}: ${word(spec.goals[i].t)} (${c.msg || ''} ${c.err || ''})`); });
      }
    } catch (e) { fail(`${id}: ${(e.stack || String(e)).split('\n').slice(0, 4).join(' ')}`); }
    if (failures === bad) fresh[id] = key; times.push([Date.now() - t0, id]);
  };
  // the examples of one lesson share one memory
  const examples = async (l) => {
    const E = l.sections.flatMap((s) => s.examples || []).filter((e) => e.out); n.examples += E.length; if (!E.length) return; const key = md5(engine + JSON.stringify(E.map((e) => [e.lang, e.code, e.out]))), id = 'learn-' + l.id; if (known[id] === key) { fresh[id] = key; return; }
    const bad = failures, h = await start(), seen = {}, plain = (L) => JSON.stringify(L.map((o) => (/img|svg/.test(o.k) ? o.k : o.v)));
    for (const [i, e] of E.entries()) { const lang = e.lang === 'r' ? 'r' : 'py', r = await h.run({ lang, nb: id + lang, fresh: !seen[lang], cells: [{ i, code: e.code }], checks: [] }); seen[lang] = 1; if (!e.varies && e.out.length && plain(r.cells[0].out) !== plain(e.out)) fail(`${l.id}: example ${i + 1} prints something else now: ${plain(r.cells[0].out).slice(0, 300)}`); }
    if (failures === bad) fresh[id] = key;
  };
  const ids = new Set(), listed = new Set(), byId = {}, jobs = []; W.LESSONS.forEach((l) => { if (byId[l.id]) fail('two lessons ' + l.id); byId[l.id] = l; });
  const task = (t) => {
    if (ids.has(t.id)) fail('duplicate id ' + t.id); ids.add(t.id);
    if (D.kinds[t.kind]) jobs.push([t.id, t]);
    else if (t.kind === 'scenario') { n.scenarios++; if (t.type === 'choice' && !t.options[t.answer]) fail(t.id + ': no answer'); if (t.type === 'choice' && new Set(t.options.map((o) => o.text)).size !== t.options.length) fail(t.id + ': same option twice'); }
    else if (t.kind === 'decision') n.notes++; else fail(`${t.id}: unknown kind ${t.kind}`);
  };
  const placed = {}, seen = new Set(); W.VIS.list.forEach((v) => { (placed[v.lesson] = placed[v.lesson] || []).push(v); });
  for (const [ci, c] of W.CHAPTERS.entries()) for (const id of c.lessons) {
    const l = byId[id]; listed.add(id);
    if (!l) { fail(`chapter ${c.title}: no lesson ${id}`); continue; }
    if (only && only.length && !only.includes(ci + 1)) continue;
    if (!/fix-it$/.test(l.id) && (!placed[id] && !l.sections.some((s) => (s.examples || []).some((e) => e.out)))) fail(`${id}: nothing to look at`);
    for (const v of placed[id] || []) {
      n.visuals++; seen.add(v.name);
      if (!l.sections.some((s) => s.heading.startsWith(v.after))) fail(`${id}: no section "${v.after}" for visual ${v.name}`);
      if (!W.VIS.widgets[v.name]) fail(`${id}: no visual called ${v.name}`);
      if (D.labs[v.name]) jobs.push([v.name, D.labs[v.name]]);
    }
    l.exercises.forEach(task); if (l.project) { n.projects++; task(l.project); } else fail(id + ': no project');
    quiz(id, l.quiz); if (l.quiz.length < 3) fail(id + ': fewer than three questions');
    const text = JSON.stringify(l, (k, v) => (k === 'out' || k === 'py' ? 0 : v)); if (/undefined|\bTODO\b|[—→]|\{\{/.test(text)) fail(`${id}: stray text: ${(/.{0,30}(undefined|\bTODO\b|[—→]).{0,20}/.exec(text) || [''])[0]}`);
    for (const m of text.matchAll(/href=\\"\.\.\/([^#\\"]+)/g)) if (!fs.existsSync(path.join(root, m[1]))) fail(`${id}: link to a missing page ${m[1]}`);
    for (const m of text.matchAll(/href=\\"#\/lesson\/([^\\"]+)/g)) if (!byId[m[1]]) fail(`${id}: link to a missing lesson ${m[1]}`);
  }
  for (const j of jobs) await tool(j[0], j[1]);
  for (const [ci, c] of W.CHAPTERS.entries()) if (!only || !only.length || only.includes(ci + 1)) for (const id of c.lessons) if (byId[id]) await examples(byId[id]);
  if (ds) {
    ds.close(); if (only && only.length) try { known = JSON.parse(fs.readFileSync(record, 'utf8')); } catch (e) { /* no record yet */ }   // another run may have added chapters meanwhile
    fs.writeFileSync(record, JSON.stringify(Object.assign({}, only && only.length ? known : {}, fresh), null, 0).replace(/,/g, ',\n') + '\n');
  }
  W.LESSONS.forEach((l) => { if (!listed.has(l.id)) fail(l.id + ' is in no chapter'); });
  W.VIS.list.forEach((v) => { if (!byId[v.lesson]) fail(`visual ${v.name} belongs to no lesson`); });
  // the small labs: sliders reach their goals, every case has an answer, every wrong cell exists
  const B = W.BENCH.all, F = W.FERN, val = (x) => (typeof x === 'function' ? x(F) : x), mine = (k) => Object.entries(B[k]).filter(([x]) => !only || !only.length || seen.has(x));
  const draws = (name, r) => [].concat(r.chart || [], r.charts || []).forEach((c) => { c = val(c); if (!c || !c.type || !c.data || !c.data.length) return fail(`${name}: a chart has no data`); const f = [].concat(c.x || [], c.y || [], c.color || []); f.forEach((k) => { if (typeof k === 'string' && !(k in c.data[0])) fail(`${name}: the chart has no field ${k}`); }); });
  for (const [name, d] of mine('dials')) {
    try {
      const start = {}; d.controls.forEach((c) => { start[c.id] = c.value === undefined && c.options ? c.options[0][0] : c.value; });
      const r0 = d.run(Object.assign({}, start)); draws(name, r0); (d.goals || []).forEach((g, i) => { if (g[1](start, r0)) fail(`${name}: goal ${i + 1} is met at the start: ${g[0]}`); });
      const left = new Set((d.goals || []).map((g, i) => i)); (d.tries || []).forEach((t) => { const v = Object.assign({}, start, t), r = d.run(v); draws(name, r); left.forEach((i) => { if (d.goals[i][1](v, r)) left.delete(i); }); if (/undefined|NaN|Infinity/.test(JSON.stringify([r.say, r.cards]))) fail(`${name}: a number is missing: ${JSON.stringify([r.say, r.cards]).slice(0, 160)}`); });
      left.forEach((i) => fail(`${name}: no setting in tries reaches goal ${i + 1}: ${d.goals[i][0]}`));
      // the ends of every slider
      d.controls.forEach((c) => (c.options ? c.options.map((o) => o[0]) : [c.min, c.max]).forEach((x) => { const v = Object.assign({}, start); v[c.id] = x; const r = d.run(v); draws(name, r); if (/undefined|NaN|Infinity/.test(JSON.stringify([r.say, r.cards]))) fail(`${name}: a number is missing at ${c.id} = ${x}`); }));
    } catch (e) { fail(`${name}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
  }
  for (const [name, d] of mine('judge')) try { val(d.items).forEach((x, i) => { draws(name, x); if (!x.q || !x.options || !x.options[x.answer] || x.options.some((o) => !o[1])) fail(`${name}: case ${i + 1} is not complete`); if (x.table) val(x.table); if (x.html) val(x.html); }); } catch (e) { fail(`${name}: ${e.message}`); }
  for (const [name, d] of mine('steps')) try { val(d.steps).forEach((x) => { draws(name, x); if (!x.t || !x.p) fail(`${name}: a step has no text`); if (x.table) val(x.table); }); } catch (e) { fail(`${name}: ${e.message}`); }
  for (const [name, d] of mine('talk')) d.cases.forEach((c) => c.turns.forEach((t, i) => { if (t.options.filter((o) => o[2] === 2).length !== 1 || t.options.some((o) => ![0, 1, 2].includes(o[2]) || !o[1]) || !t.best) fail(`${name}, ${c.title}, turn ${i + 1}: needs one best answer`); }));
  for (const [name, d] of mine('spot')) { const r = val(d.rows); Object.keys(d.wrong).forEach((k) => { const [i, c] = k.split(',').map(Number); if (!r[i] || r[i][c] === undefined) fail(`${name}: no cell ${k}`); }); r.forEach((x) => { if (x.length !== d.head.length) fail(`${name}: a row has ${x.length} cells`); }); }
  for (const [name, d] of mine('deck')) d.cards.forEach((c) => { if (!c.topic || !c.say || (c.points || []).length < 3) fail(`${name}: "${c.q}" is incomplete`); });
  for (const [name, d] of mine('gaps')) d.items.forEach((x) => { if (!byId[x[2]]) fail(`${name}: no lesson ${x[2]}`); });
  // the 3D scenes: every part exists, every step moves a known actor
  const props = {}; for (const f of ['kotlin/visuals/sets/props.js', 'data-analytics/visuals/sets/garden.js', 'data-science/visuals/sets/trialgarden.js'].filter((x) => fs.existsSync(path.join(root, x)))) { const pc = vm.createContext({}); pc.window = pc; vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), pc); Object.keys(pc.KT_PROPS || {}).forEach((k) => { props[k] = 1; }); }
  const names = {}; fs.readdirSync(path.join(dir, 'visuals')).filter((f) => /^ch\d+\.js$/.test(f)).forEach((f) => (fs.readFileSync(path.join(dir, 'visuals', f), 'utf8').match(/(?:KT3D|KTINFO|KTLAB|BENCH)\.(?:lab|sheet|custom|steps|dials|judge|talk|spot|deck|gaps|sort|trace|predict|slots|clinic)\('[^']+'/g) || []).forEach((x) => { const k = x.split("'")[1]; if (names[k]) fail(`two visuals are called ${k}: in ${names[k]} and ${f}`); names[k] = f; }));
  for (const [name, lab] of Object.entries(W.KT3D.labs)) {
    try { lab.scenes.forEach((s) => W.KT3D.statesOf(lab, s)); } catch (e) { fail(`3D lab ${name}: ${e.message}`); }
    if (!fs.existsSync(path.join(dir, (html.match(new RegExp('\\b' + lab.set + ": '([^']+)'")) || ['', 'visuals/sets/'])[1], lab.set + '.js'))) fail(`3D lab ${name}: no room ${lab.set}`);
    for (const [k, a] of Object.entries(lab.actors)) { if (!/^(bot|glass|link|road|line|beam|rails)$/.test(a[0]) && !props[a[0]]) fail(`3D lab ${name}: no part ${a[0]}`); for (const e of ['a', 'b']) if (a[1][e] && !lab.actors[a[1][e]]) fail(`3D lab ${name}: ${k} is tied to nothing`); }
    lab.scenes.forEach((s) => { Object.keys(s.set || {}).forEach((k) => { if (!lab.actors[k]) fail(`3D lab ${name}, ${s.tab}: sets an unknown actor ${k}`); }); s.steps.forEach((st, i) => { const lines = (s.code || '').split('\n').length; (st.line || []).forEach((x) => { if (x > lines) fail(`3D lab ${name}, ${s.tab}, step ${i + 1}: line ${x} does not exist`); }); if (st.pop && !(st.pop[3] === 'close' || (st.pop[3] === 'next' ? i < s.steps.length - 1 : lab.scenes[st.pop[3]] && lab.scenes[st.pop[3]] !== s))) fail(`3D lab ${name}: a popup leads nowhere`); }); });
  }
  Object.keys(W.VIS.widgets).forEach((k) => { if (!W.VIS.list.some((v) => v.name === k)) fail(`visual ${k} is never used`); });
  if (W.FINAL_QUIZ) quiz('final exam', W.FINAL_QUIZ.questions);
  if (process.env.TIME) console.log(times.sort((a, b) => b[0] - a[0]).slice(0, 12));
  console.log(`Data Science course: ${W.LESSONS.length} lessons, ${n.tools} notebooks solved, ${n.examples} examples, ${n.scenarios} scenarios, ${n.projects} projects, ${n.questions} questions, ${n.visuals} visuals: ${failures ? failures + ' problem(s)' : 'all good'}.`);
  return failures;
}
module.exports = { verifyDataScience, load };
if (require.main === module) verifyDataScience(process.argv.slice(2).map(Number)).then((f) => process.exit(f ? 1 : 0));
