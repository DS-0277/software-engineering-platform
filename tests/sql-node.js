/*
 * Starts the SQL course's packed engines (sql/vendor/) inside Node, so
 * tests/verify-sql.js checks lessons with exactly what the page uses.
 *   const { core, sqlite, postgres } = await startSql({ postgres: true })
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.join(__dirname, '..');
const sqlRoot = path.join(root, 'sql');

function loadAssets(file) {
  const win = {};
  new Function('window', fs.readFileSync(path.join(sqlRoot, 'vendor', file), 'utf8'))(win);
  return win.SQL_ASSETS;
}
const gunzip = (b64) => zlib.gunzipSync(Buffer.from(b64, 'base64'));

// the browser build checks globalThis.process to decide if it runs in Node; hide it while starting.
// Other test files may have made a fake globalThis.window, which it would mistake for a page: hide that too.
async function asBrowser(fn) {
  const hide = ['process', 'window', 'document'];
  const saved = hide.map((k) => Object.getOwnPropertyDescriptor(globalThis, k));
  hide.forEach((k) => Object.defineProperty(globalThis, k, { value: undefined, configurable: true, writable: true }));
  try { return await fn(); } finally {
    hide.forEach((k, i) => {
      if (saved[i]) Object.defineProperty(globalThis, k, saved[i]);
      else delete globalThis[k];
    });
  }
}

async function startSqlite(core) {
  const a = loadAssets('sqlite3.js').sqlite;
  new Function(a.glue)();
  const g = { sqlite3InitModule: globalThis.sqlite3InitModule };
  delete globalThis.sqlite3InitModule;
  const bytes = gunzip(a.wasm);
  const warn = console.warn;
  console.warn = () => {};
  try {
    const sqlite3 = await g.sqlite3InitModule({
      instantiateWasm(imports, ok) { WebAssembly.instantiate(bytes, imports).then((r) => ok(r.instance)); return {}; },
      print: () => {}, printErr: () => {}
    });
    return core.sqliteAdapter(sqlite3);
  } finally { console.warn = warn; }
}

async function startPostgres(core) {
  const a = loadAssets('pglite.js').postgres;
  const lib = new Function('self', 'process', 'require', 'module', 'exports', a.lib + '\n;return self.PGliteLib;')({}, undefined, undefined, undefined, undefined);
  const pglite = await asBrowser(async () => lib.PGlite.create({
    pgliteWasmModule: await WebAssembly.compile(gunzip(a.wasm)),
    initdbWasmModule: await WebAssembly.compile(gunzip(a.initdb)),
    fsBundle: new Blob([gunzip(a.data)]),
    parsers: core.PARSERS
  }));
  const v = await pglite.query('SHOW server_version');
  return core.postgresAdapter(pglite, 'PostgreSQL ' + v.rows[0].server_version + ' (PGlite ' + a.version + ')');
}

function loadCore() {
  return new Function(fs.readFileSync(path.join(sqlRoot, 'sqlcore.js'), 'utf8') + '\n;return __sqlCoreFactory();')();
}
function loadDatasets() {
  const win = {};
  new Function('window', fs.readFileSync(path.join(sqlRoot, 'data', 'datasets.js'), 'utf8'))(win);
  return win.SQL_DATASETS;
}

async function startSql(opts = {}) {
  const core = loadCore();
  const out = { core, datasets: loadDatasets() };
  out.sqlite = await startSqlite(core);
  if (opts.postgres) out.postgres = await startPostgres(core);
  return out;
}

module.exports = { startSql, loadCore, loadDatasets };
