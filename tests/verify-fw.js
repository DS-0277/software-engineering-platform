/*
 * Extra checks for the Frameworks, Libraries & Tools course (frameworks-libraries-tools/), on top of verify-design.js.
 *   - every 3D workshop lab: stations, tracks, code lines and steps fit together; it has a healthy scenario and a
 *     scenario with a red "Flow broken" popup; "Show the fix" buttons lead to real scenarios
 *   - every terminal lab: its solution commands are all understood and reach every mission
 *   - every IDE lab: slots, builds and screens work for every option; its solution reaches every mission
 *   - every workflow diagram: nodes and arrows exist, steps make sense
 *   - every lab and picture belongs to a real lesson and a real section; picture files exist
 *   - every lesson has at least one interactive lab or diagram, and every chapter has at least one 3D lab or terminal
 *
 * Run: node tests/verify-fw.js   (node tests/verify.js runs this too)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'frameworks-libraries-tools');

function listJs(d) {
  let out = [];
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(d, e.name);
    if (e.isDirectory()) out = out.concat(listJs(full)); else if (e.name.endsWith('.js')) out.push(full);
  }
  return out;
}

async function verifyFw() {
  let failures = 0;
  const fail = (m) => { failures++; console.log('  FAIL  ' + m); };
  if (!fs.existsSync(path.join(dir, 'index.html'))) return 0;
  const ctx = { console, Math, JSON, performance: { now: () => 0 } };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'visuals', 'core.js'), 'utf8'), ctx);
  ctx.LESSONS = []; ctx.window.LESSONS = ctx.LESSONS;
  for (const f of listJs(path.join(dir, 'lessons'))) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
  const engines = ['fw3d.js', 'fwflow.js', 'fwide.js', 'fwterm.js'].map(f => path.join(dir, 'visuals', f));
  const rest = listJs(path.join(dir, 'visuals')).filter(f => !engines.includes(f) && !/visuals\.js$|studio\.js$/.test(f));
  for (const f of engines.concat(rest)) {
    try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: path.relative(root, f) }); }
    catch (e) { fail(path.relative(root, f) + ': ' + e.message); }
  }
  const lessons = {}; ctx.LESSONS.forEach(l => { lessons[l.id] = l; });
  const placed = {};
  function where(kind, lab, after) {
    const l = lessons[lab.lesson];
    if (!l) { fail(kind + ' ' + lab.id + ': no lesson "' + lab.lesson + '"'); return; }
    const a = after || 'How it works';
    if (!l.sections.some(s => s.heading.indexOf(a) === 0)) fail(kind + ' ' + lab.id + ': lesson ' + l.id + ' has no section starting "' + a + '"');
    placed[l.id] = placed[l.id] || [];
    placed[l.id].push(kind);
  }
  const seen = {};
  const uniq = (kind, id) => { if (seen[id]) fail(kind + ' ' + id + ': id used twice'); seen[id] = 1; };
  const F3 = ctx.FW3D, FT = ctx.FWTERM, FF = ctx.FWFLOW, FI = ctx.FWIDE;
  (F3.labs || []).forEach(l => { uniq('3D lab', l.id); F3.validate(l).forEach(e => fail('3D lab ' + e)); where('3d', l, l.after); });
  (FT.labs || []).forEach(l => { uniq('terminal lab', l.id); FT.validate(l).forEach(e => fail('terminal lab ' + e)); where('term', l, l.after); });
  (FF.labs || []).forEach(l => { uniq('workflow', l.id); FF.validate(l).forEach(e => fail('workflow ' + e)); where('flow', l, l.after); });
  ((FI && FI.labs) || []).forEach(l => { uniq('IDE lab', l.id); FI.validate(l).forEach(e => fail('IDE lab ' + e)); where('ide', l, l.after); });
  (ctx.FWPICS || []).forEach(p => {
    if (!fs.existsSync(path.join(dir, 'pictures', p.file))) fail('picture ' + p.file + ': file missing');
    if (!p.alt || p.alt.length < 40) fail('picture ' + p.file + ': needs a descriptive alt text');
    where('pic', { id: p.file, lesson: p.lesson }, p.after || 'The problem');
  });
  // every lesson gets at least one lab, workflow or widget; every chapter gets at least one 3D lab or terminal
  const VIS = ctx.VIS;
  (VIS.list || []).forEach(v => { if (lessons[v.lesson]) { placed[v.lesson] = placed[v.lesson] || []; placed[v.lesson].push(v.kind); } });
  ctx.LESSONS.forEach(l => { const p = placed[l.id] || []; if (!l.phones && !l.apps && !l.screens && !p.some(k => k !== 'pic' && k !== 'diagram')) fail('lesson ' + l.id + ': has no interactive lab, workflow or widget'); });
  (ctx.CHAPTERS || []).forEach(c => { if (!c.lessons.some(id => (placed[id] || []).some(k => k === '3d' || k === 'term' || k === 'ide' || k === 'widget'))) fail('chapter ' + c.id + ': has no 3D lab, terminal lab or widget'); });
  console.log('Checked ' + (F3.labs || []).length + ' 3D labs, ' + (FT.labs || []).length + ' terminal labs, ' + (FF.labs || []).length + ' workflows, ' + ((FI && FI.labs) || []).length + ' IDE labs, ' + (ctx.FWPICS || []).length + ' pictures.');
  return failures;
}

module.exports = { verifyFw };
if (require.main === module) {
  verifyFw().then(f => { if (f) { console.log(f + ' problem(s) found.'); process.exit(1); } console.log('Everything passes.'); });
}
