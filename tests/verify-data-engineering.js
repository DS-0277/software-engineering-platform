/*
 * Extra checks for the Data Engineering course (data-engineering/), on top of verify-design.js.
 *   Dioramas (visuals/kinds + visuals/catalog): every lab is tried across its settings and must
 *     - run without errors, with readable step text (no NaN or undefined)
 *     - show its red "Flow broken" warning for some setting, and be healthy for another
 *     - let every mission be reached by some setting
 *     - start from defaults that are valid settings
 *   SQL workshops: every worked answer runs on the sample database on SQLite AND PostgreSQL,
 *     returns a result, and both engines return the same rows.
 *
 * Run: node tests/verify-data-engineering.js   (node tests/verify.js runs this too)
 * SQL_ENGINES=sqlite skips PostgreSQL for a quick run.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'data-engineering');

function listJs(d) {
  let out = [];
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) out = out.concat(listJs(full)); else if (e.name.endsWith('.js')) out.push(full);
  }
  return out;
}

// Every combination of a lab's settings (ranges sampled), capped so big labs stay quick.
function settings(inputs, defaults) {
  let combos = [Object.assign({}, defaults)];
  for (const inp of inputs) {
    let vals;
    if (inp.type === 'seg') vals = inp.options.map(o => o[0]);
    else if (inp.type === 'toggle') vals = [false, true];
    else {
      const step = inp.step || 1, all = [];
      for (let v = inp.min; v <= inp.max + 1e-9; v += step) all.push(Math.round(v * 1e6) / 1e6);
      vals = all.length <= 14 ? all : all.filter((_, i) => i % Math.ceil(all.length / 12) === 0).concat([inp.max, defaults[inp.key]]);
      vals = [...new Set(vals)];
    }
    const next = [];
    for (const c of combos) for (const v of vals) next.push(Object.assign({}, c, { [inp.key]: v }));
    combos = next;
    if (combos.length > 6000) combos = combos.filter((_, i) => i % Math.ceil(combos.length / 6000) === 0);
  }
  return combos;
}

async function verifyDataEngineering() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  if (!fs.existsSync(path.join(dir, 'index.html'))) return 0;

  const ctx = { console, Math, JSON };
  ctx.window = ctx; vm.createContext(ctx);
  const files = [path.join(dir, 'visuals', 'diorama.js')].concat(listJs(path.join(dir, 'visuals', 'kinds')), listJs(path.join(dir, 'visuals', 'catalog')), [path.join(dir, 'visuals', 'workshop.js')]);
  for (const f of files) {
    try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.relative(root, f) }); }
    catch (e) { fail(path.relative(root, f) + ': ' + e.message); }
  }
  const D = ctx.DIORAMA;
  const lessonIds = new Set();
  {
    const lctx = { console }; lctx.window = lctx; lctx.window.LESSONS = []; vm.createContext(lctx);
    for (const f of listJs(path.join(dir, 'lessons'))) { try { vm.runInContext(fs.readFileSync(f, 'utf8'), lctx); } catch (e) { /* reported by verify-design */ } }
    lctx.window.LESSONS.forEach(l => lessonIds.add(l.id));
  }

  let labs = 0, tried = 0;
  const seen = new Set();
  for (const cfg of D.labs) {
    const name = 'diorama ' + cfg.id;
    if (seen.has(cfg.id)) fail(name + ': two labs for one lesson'); seen.add(cfg.id);
    if (!lessonIds.has(cfg.id)) fail(name + ': no lesson with this id');
    if (!cfg.title || !cfg.brief || !cfg.kicker) fail(name + ': needs title, kicker and brief');
    if (!Array.isArray(cfg.warn) || !cfg.warn.length) fail(name + ': needs at least one red warning rule (warn)');
    if (!Array.isArray(cfg.missions) || cfg.missions.length < 2) fail(name + ': needs at least 2 missions');
    let scn;
    try { scn = D.make(cfg); } catch (e) { fail(name + ': ' + e.message); continue; }
    labs++;
    for (const inp of scn.inputs) {
      const v = scn.defaults[inp.key];
      if (v === undefined) fail(name + ': no default for input ' + inp.key);
      else if (inp.type === 'seg' && !inp.options.some(o => o[0] === v)) fail(name + ': default ' + inp.key + '=' + v + ' is not an option');
      else if ((inp.type === 'range' || inp.type === 'number') && (v < inp.min || v > inp.max)) fail(name + ': default ' + inp.key + ' is outside its range');
    }
    let red = 0, green = 0, broken = null;
    const reached = new Set();
    for (const s of settings(scn.inputs, scn.defaults)) {
      tried++;
      let run;
      try { run = scn.evaluate(s); } catch (e) { broken = broken || ('crashes at ' + JSON.stringify(s) + ': ' + e.message); continue; }
      if (!run.steps || !run.steps.length) { broken = broken || ('no steps at ' + JSON.stringify(s)); continue; }
      const bad = run.steps.find(st => typeof st.text !== 'string' || /NaN|undefined|Infinity|\[object/.test(st.text));
      if (bad) broken = broken || ('bad step text at ' + JSON.stringify(s) + ': ' + bad.text);
      if (run.warn) { red++; if (run.warn.length < 25 || /NaN|undefined|Infinity/.test(run.warn)) broken = broken || ('bad warning text: ' + run.warn); }
      else green++;
      scn.missions.forEach(m => { if (!reached.has(m.id) && m.test(s, run)) reached.add(m.id); });
    }
    if (broken) fail(name + ': ' + broken);
    if (!red) fail(name + ': no setting shows the red "Flow broken" warning');
    if (!green) fail(name + ': every setting shows a warning');
    scn.missions.forEach(m => { if (!reached.has(m.id)) fail(name + ': mission "' + m.id + '" can never be reached'); });
  }
  lessonIds.forEach(id => { if (!seen.has(id)) fail('lesson ' + id + ' has no diorama'); });
  console.log('Checked ' + labs + ' dioramas across ' + tried + ' settings.');

  // SQL workshops on both engines
  const sqlList = D.sql || [];
  if (sqlList.length) {
    const engines = (process.env.SQL_ENGINES || 'sqlite,postgres').split(',');
    const { startSql } = require('./sql-node');
    const sql = await startSql({ postgres: engines.includes('postgres') });
    const setup = ctx.DE_FIXTURE || (() => { const c = {}; c.window = c; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(dir, 'visuals', 'fixture.js'), 'utf8'), c); return c.DE_FIXTURE; })();
    let ran = 0;
    for (const w of sqlList) {
      const label = 'SQL workshop ' + w.id;
      if (!lessonIds.has(w.id)) fail(label + ': no lesson with this id');
      if (!w.challenge || !w.sql) { fail(label + ': needs challenge and sql'); continue; }
      const outs = {};
      for (const e of engines) {
        const res = await sql.core.run(sql[e], { code: w.sql, tests: '', db: 'empty', setup, datasets: sql.datasets });
        if (res.error) { fail(label + ' on ' + e + ': ' + res.error); continue; }
        const t = (res.logs || []).filter(x => x.type === 'table').pop();
        if (!t) { fail(label + ' on ' + e + ': the worked answer returns no result'); continue; }
        if (w.check !== 'none' && !t.rows.length) fail(label + ' on ' + e + ': the worked answer returns no rows');
        outs[e] = JSON.stringify(t.rows.map(r => r.map(v => v === null ? null : String(v))));
        ran++;
      }
      if (w.check !== 'none' && outs.sqlite && outs.postgres && outs.sqlite !== outs.postgres) fail(label + ': SQLite and PostgreSQL return different rows: ' + outs.sqlite + ' vs ' + outs.postgres);
    }
    console.log('Ran ' + sqlList.length + ' SQL workshops (' + ran + ' engine runs).');
  }
  return failures;
}

module.exports = { verifyDataEngineering };
if (require.main === module) {
  verifyDataEngineering().then(f => { if (f) { console.log(f + ' problem(s) found.'); process.exit(1); } console.log('Everything passes.'); });
}
