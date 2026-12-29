/*
 * Starts the course's own Pyodide (python/vendor/pyodide/*.js) inside Node and
 * returns run({ code, tests, inputs, files }), the same runner the browser uses.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');

// startPython(source): `source` replaces window.PY_SANDBOX, for a course that adds its own kit to it
async function startPython(source) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  const vendor = path.join(root, 'python', 'vendor', 'pyodide');
  for (const f of fs.readdirSync(vendor).filter((f) => f.endsWith('.js'))) {
    vm.runInContext(fs.readFileSync(path.join(vendor, f), 'utf8'), ctx, { filename: f });
  }
  vm.runInContext(fs.readFileSync(path.join(root, 'python', 'sandbox.js'), 'utf8'), ctx, { filename: 'sandbox.js' });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pyodide-'));
  for (const [name, asset] of Object.entries(ctx.window.PY_ASSETS)) {
    fs.writeFileSync(path.join(dir, name), asset.kind === 'base64' ? Buffer.from(asset.data, 'base64') : asset.data);
  }
  const { loadPyodide } = require(path.join(dir, 'pyodide.js'));
  const py = await loadPyodide({ indexURL: dir + path.sep, stdout: () => {}, stderr: () => {} });
  const runner = fs.readFileSync(path.join(root, 'python', 'pyrunner.js'), 'utf8');   // the same protection against a full stack as in the browser
  new Function('py', 'var SAFE_CALLS = 1200;' + runner.match(/function guardStack[\s\S]*?\n    }\n/)[0] + 'guardStack(py);')(py);
  py.runPython(source || ctx.window.PY_SANDBOX);
  const sandbox = py.globals.get('_sandbox_run');
  py.globals.get('_sandbox_set_limit')(10);   // stop runaway code after 10 s
  return function run(p) {
    const out = sandbox(p.code, p.tests || '', JSON.stringify(p.inputs || []), JSON.stringify(p.files || {}));
    return JSON.parse(out);
  };
}
module.exports = { startPython };
