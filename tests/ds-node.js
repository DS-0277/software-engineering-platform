/*
 * The notebooks' own Python and R (data-science/vendor), started inside Node.
 *   const { startDS } = require('./ds-node'); const ds = await startDS(); await ds.run(job)      job: see data-science/engine/kernel.js
 */
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const dir = path.join(__dirname, '..', 'data-science');
function pack(name, into) {
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(dir, 'vendor', name + '.js'), 'utf8'), ctx);
  const out = []; for (const [n, [gz, b]] of Object.entries(ctx.window.DS_PACK[name])) { const u = Buffer.from(b, 'base64'), f = path.join(into, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, gz ? zlib.gunzipSync(u) : u); out.push(f); } return out;
}
async function startDS() {
  const ctx = { console, setTimeout, clearTimeout, TextDecoder, TextEncoder, URL }; ctx.window = ctx.globalThis = ctx; vm.createContext(ctx);
  for (const f of ['../data-analytics/engine/data.js', 'engine/garden.js', 'engine/pykernel.js', 'engine/rkernel.js', 'engine/kernel.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-')), has = {}; let py = null, r = null; const put = {}, rput = {};
  async function python() {
    if (py) return py; pack('core', tmp); globalThis.__ds = null;
    fs.writeFileSync(path.join(tmp, 'asm.mjs'), fs.readFileSync(path.join(tmp, 'asm.js'), 'utf8').replace(/self\.__pyodideModule=(\w+);\s*$/, 'export default $1;').replace(/"https:\/\/pyodide\.local\/pyodide\.asm\.mjs"/g, 'import.meta.url'));
    const mod = (await import(path.join(tmp, 'asm.mjs'))).default, { loadPyodide } = require(path.join(tmp, 'pyodide.js'));
    py = await loadPyodide({ indexURL: tmp + path.sep, createPyodideModule: mod, lockFileContents: fs.readFileSync(path.join(tmp, 'lock.json'), 'utf8'), stdout() {}, stderr() {} });
    await lib('base'); py.runPython(ctx.DS_GARDEN); py.runPython(ctx.DS_KERNEL); return py;
  }
  async function lib(n) { if (has[n]) return; has[n] = 1; await py.loadPackage(pack(n, tmp), { checkIntegrity: false, messageCallback() {}, errorCallback(m) { throw Error(m); } }); }
  const company = (code, seen) => { const T = ctx.FERN.tables(), o = {}; for (const m of code.matchAll(/data\/(\w+)\.csv/g)) if (T[m[1]] && !seen[m[1]]) { seen[m[1]] = 1; o['data/' + m[1] + '.csv'] = ctx.KERNEL.csv(T[m[1]]); } return o; };
  async function run(job) {
    const all = job.cells.map((c) => c.code).concat(job.checks || [], job.setup || '').join('\n');
    if (job.lang === 'r') {
      if (!r) { const d = path.join(tmp, 'r'); pack('r', d); const { WebR } = require(path.join(d, 'webr.cjs')); r = new WebR({ baseUrl: d + path.sep }); await r.init(); await r.evalRVoid(ctx.DS_RKERNEL); }
      for (const m of all.matchAll(/data\/(\w+)\.csv/g)) if (!rput[m[1]]) { rput[m[1]] = 1; const T = ctx.FERN.tables()[m[1]], t = T ? ctx.KERNEL.csv(T) : (await python()).globals.get('_get')(m[1]); await r.FS.writeFile('/home/web_user/data/' + m[1] + '.csv', new TextEncoder().encode(t)); }
      return JSON.parse(await r.evalRString(ctx.KERNEL.rcall(job)));
    }
    await python(); for (const n of ctx.KERNEL.want(all)) await lib(n);
    const F = company(all, put); if (Object.keys(F).length) py.globals.get('_put')(JSON.stringify(F));
    return JSON.parse(py.globals.get('_run')(JSON.stringify(job)));
  }
  return { run, close() { if (r) r.close(); fs.rmSync(tmp, { recursive: true, force: true }); }, ctx };
}
module.exports = { startDS };
