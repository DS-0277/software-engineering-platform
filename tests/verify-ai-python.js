/*
 * Checks the AI Engineering course as a Python course (Python is its first language, languages.js switches).
 *   - the page loads every file in python/, in an order that works
 *   - every example and code task has a Python version: examples run, solutions pass, starters do not
 *   - every changed word is really in its lesson, and no JavaScript name is left in the Python text
 *   - switching to JavaScript and back gives exactly the same course again
 *   - the toy model kit gives the same answers in both languages
 *   - the two Python downloads pass their own tests (when python3 is installed)
 *
 * Run: node tests/verify-ai-python.js [chapter ...]      (node tests/verify.js runs all of it)
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { execFileSync, spawnSync } = require('child_process');
const { startPython } = require('./pyodide-node');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'ai-engineering');

function listJs(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listJs(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []));
}

// Run the page's scripts in their order, up to the pictures (they need a real page).
function loadPage() {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const ctx = { console, document: {}, location: { href: 'file:///ai-engineering/index.html' }, performance: { now: () => 0 }, setTimeout: (fn) => setImmediate(fn), clearTimeout };   // the kit's little waits take no time here
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const loaded = [], twins = {};
  for (const [, src, inline] of html.split('<!-- lessons:end -->')[0].matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)) {
    vm.runInContext(src ? fs.readFileSync(path.join(dir, src), 'utf8') : inline, ctx, { filename: src || 'index.html' });
    if (src) loaded.push(src);
    if (/languages\.js$/.test(src || '')) {
      const add = ctx.PY_LESSON;
      ctx.PY_LESSON = (id, twin) => { twins[id] = twin; add(id, twin); };
    }
  }
  return { ctx, loaded, twins };
}

const isCode = (t) => !t.kind || t.kind === 'code';
const tasksOf = (l) => [...(l.exercises || []), ...(l.project ? [l.project] : [])];
const examplesOf = (l) => l.sections.flatMap((s) => s.examples || []);
function strings(o, skip, out = []) {
  for (const k of Object.keys(o)) {
    if (k[0] === '_' || k === 'id' || skip.includes(k)) continue;
    if (typeof o[k] === 'string') out.push(o[k]);
    else if (o[k] && typeof o[k] === 'object') strings(o[k], skip, out);
  }
  return out;
}

// Names that are written like this whatever the language: MCP and JSON Schema fields, products, EXIF keys.
const SAME_IN_BOTH = new Set(('additionalProperties minLength maxLength maxItems minItems anyOf oneOf allOf iPhone eBay iPad macOS arXiv vLLM mTLS ' +
  'inputSchema outputSchema isError resultType structuredContent nextCursor listChanged protocolVersion clientCapabilities supportedVersions serverInfo inputRequests ' +
  'inputResponses requestState requestId requestedSchema ttlMs cacheScope readOnlyHint destructiveHint idempotentHint openWorldHint appVersion corpusVersion pageToken camelCase').split(' '));
const JS_LEFTOVER = /console\.log|\bPromise\b|===|\bundefined\b|=>|\bNode\.js\b|\.mjs\b|\bnpm\b|(?<!JSON's )<code>(?:null|true|false)<\/code>/;

async function verifyAiPython(only) {
  let failures = 0;
  const fail = (msg) => { failures++; console.log('  FAIL  ' + msg); };
  const { ctx, loaded, twins } = loadPage();
  for (const file of listJs(path.join(dir, 'python'))) {
    const rel = path.relative(dir, file).split(path.sep).join('/');
    if (!loaded.includes(rel)) fail(`ai-engineering/index.html does not load ${rel} (run node tools/design-index.js)`);
  }

  // the two languages
  const LANGS = ctx.LANGUAGES, lessons = ctx.LESSONS;
  const snapshot = () => JSON.stringify([lessons, ctx.FINAL_QUIZ, ctx.COURSE]);
  const before = {};
  for (const l of lessons) before[l.id] = strings(l, ['tests', 'examples']).concat(examplesOf(l).map((e) => e.caption || '')).join('\n');
  before.final = strings(ctx.FINAL_QUIZ, []).join('\n');
  LANGS.start();
  if (LANGS.current() !== 'python') fail('Python is not the first language');
  const python = snapshot();
  LANGS.choose('js');
  if (ctx.runCode !== ctx.runJs || LANGS.engine() !== null) fail('JavaScript code would not run in the JavaScript sandbox');
  const js = snapshot();
  for (const l of lessons) for (const s of strings(l, ['tests', 'examples'])) if (!before[l.id].includes(s)) { fail(`${l.id}: the JavaScript text is not the original any more`); break; }
  LANGS.choose('python');
  if (snapshot() !== python) fail('switching to JavaScript and back does not give the same Python course');
  if (js === python) fail('the switch changes nothing');

  for (const [id, twin] of Object.entries(twins)) {
    if (!(id in before)) { fail(`python/ has a file for an unknown lesson ${id}`); continue; }
    for (const [from] of twin.text || []) if (!before[id].includes(from)) fail(`${id}: "${from}" is not in the lesson any more (python/ text list)`);
  }

  const run = await startPython(ctx.PY_SANDBOX);
  const count = { examples: 0, tasks: 0, words: 0 };
  const chapterOf = (l) => 1 + ctx.CHAPTERS.findIndex((c) => c.lessons.includes(l.id));
  for (const l of lessons) {
    if (only && only.length && !only.includes(chapterOf(l))) continue;
    const twin = twins[l.id];
    if (!twin) { fail(`${l.id}: no Python version in python/`); continue; }
    const examples = examplesOf(l), tasks = tasksOf(l).filter(isCode);
    if (examples.length !== (twin.examples || []).length) { fail(`${l.id}: ${examples.length} examples but ${(twin.examples || []).length} in Python`); continue; }
    examples.forEach((ex, i) => {
      count.examples++;
      const r = run({ code: ex.code });
      if (r.error) fail(`${l.id} example ${i + 1}: ${r.error}`);
      else if (!r.logs.length) fail(`${l.id} example ${i + 1}: prints nothing`);
    });
    for (const id of Object.keys(twin.tasks || {})) if (!tasks.some((t) => t.id === id)) fail(`${l.id}: Python version of an unknown task ${id}`);
    for (const t of tasks) {
      count.tasks++;
      if (!(twin.tasks || {})[t.id]) { fail(`${t.id}: no Python version`); continue; }
      const good = run({ code: t.solution, tests: t.tests }), wrong = good.results.filter((r) => !r.pass);
      if (good.error) fail(`${t.id}: the solution has an error: ${good.error}`);
      else if (!good.results.length) fail(`${t.id}: has no checks`);
      else if (wrong.length) fail(`${t.id}: the solution fails "${wrong[0].name}": ${wrong[0].message}`);
      const bad = run({ code: t.starter, tests: t.tests });
      if (!bad.error && bad.results.every((r) => r.pass)) fail(`${t.id}: the starter already passes every check`);
      if (/SyntaxError|IndentationError|NameError/.test(bad.error || '')) fail(`${t.id}: the starter does not run: ${bad.error}`);
      const missing = bad.results.filter((r) => /NameError/.test(r.message || ''));
      if (missing.length) fail(`${t.id}: the starter lacks a name the checks use: ${missing[0].message}`);
    }
    for (const text of strings(l, ['examples', 'starter', 'solution', 'tests'])) {
      count.words++;
      const plain = text.replace(/<[^>]+>/g, (tag) => (/^<\/?code>/.test(tag) ? tag : ' '));
      const camel = (plain.match(/(?<![\w#$\\/.-])[a-z][a-z0-9]*(?:[A-Z][a-z0-9]*)+\b/g) || []).filter((w) => !SAME_IN_BOTH.has(w));
      const left = camel[0] || (JS_LEFTOVER.exec(plain) || [])[0];
      if (left) fail(`${l.id}: "${left}" in the Python text: …${plain.slice(Math.max(0, plain.indexOf(left) - 40), plain.indexOf(left) + 40).replace(/\s+/g, ' ')}…`);
    }
  }

  if (!only || !only.length) {
    failures += await compareKits(ctx, run, fail, lessons);
    failures += checkDownloads(fail);
  }
  console.log(`  AI Engineering in Python: ${count.examples} examples, ${count.tasks} code tasks, ${count.words} texts` + (failures ? `, ${failures} FAILED` : ', all good'));
  return failures;
}

/* ---------- the same kit in both languages ---------- */
async function compareKits(ctx, run, fail, lessons) {
  const K = ctx.AIKIT;
  // every question the course asks somewhere is a test question for both kits
  const questions = [...new Set(JSON.stringify(lessons).match(/[A-Z][\w ,'£-]{8,90}\?/g))].sort();
  const words = 'cat dog car king queen Refund, please! OL-1043 naïve résumé 420 £12.50 newest'.split(' ');
  const system = K.docs.slice(0, 12).map((d) => `[${d.id}] ${d.text}`).join('\n');
  const snake = (v) => (Array.isArray(v) ? v.map(snake) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k.replace(/([a-z0-9])([A-Z])/g, (m, a, b) => a + '_' + b.toLowerCase()), snake(x)])) : v);
  const short = (v) => JSON.parse(JSON.stringify(v, (k, x) => (typeof x === 'number' ? +x.toFixed(9) : x === undefined ? null : x)));

  async function agent(q) {
    const shop = K.shop(), messages = [{ role: 'user', content: q }], out = [];
    for (let i = 0; i < 5; i++) {
      const r = await K.chat({ system: 'You are the support assistant.', messages, tools: shop.tools });
      out.push([r.text, r.stopReason, r.toolCalls, r.usage]);
      if (r.stopReason !== 'tool_use') break;
      messages.push({ role: 'assistant', content: r.text, toolCalls: r.toolCalls });
      for (const c of r.toolCalls) { const res = shop.run(c.name, c.input); out.push([res.content, res.isError]); messages.push({ role: 'tool', toolCallId: c.id, content: res.content, isError: res.isError }); }
    }
    return out;
  }
  const mine = [];
  for (const q of questions.concat(words)) {
    const reply = await K.chat({ system, messages: [{ role: 'user', content: q }], maxTokens: 25 });
    const events = [];
    for await (const e of K.stream({ system, messages: [{ role: 'user', content: q }] })) events.push(e);
    mine.push(short(snake([q, K.tokenize(q), K.embedText(q), K.bm25(K.docs, q).slice(0, 4), K.vectorSearch(K.docs, q, 4), K.lawSearch(K.laws, q, 4), reply, events, await agent(q)])));
  }
  const rnd = K.rng(7);
  const once = short(snake([[rnd(), rnd(), rnd()], K.softmax([2, 1, 0.1], 0.7), K.models, K.docs, K.laws, K.words.map((w) => K.embed(w)), K.cost('balanced-m', { input: 1200, output: 300 }),
    K.trainBPE('low lower lowest newer newest '.repeat(20), 12).merges]));

  const code = `import json, pathlib
def short(v):
    if isinstance(v, bool) or v is None: return v
    if isinstance(v, (int, float)): return round(v, 9)
    if isinstance(v, dict): return {k: short(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)): return [short(x) for x in v]
    return v
def send(v):                      # the sandbox cuts very long lines
    text = json.dumps(short(v))
    for i in range(0, len(text), 4000): print("#" + text[i:i + 4000])
    print("#")
def agent(q):
    shop, messages, out = AI.shop(), [{"role": "user", "content": q}], []
    for _ in range(5):
        r = AI.chat(system="You are the support assistant.", messages=messages, tools=shop.tools)
        out.append([r["text"], r["stop_reason"], r["tool_calls"], r["usage"]])
        if r["stop_reason"] != "tool_use": break
        messages.append({"role": "assistant", "content": r["text"], "tool_calls": r["tool_calls"]})
        for c in r["tool_calls"]:
            res = shop.run(c["name"], c["input"]); out.append([res["content"], res["is_error"]])
            messages.append({"role": "tool", "tool_call_id": c["id"], "content": res["content"], "is_error": res["is_error"]})
    return out
system = "\\n".join(f"[{d['id']}] {d['text']}" for d in AI.docs[:12])
for q in json.loads(pathlib.Path('questions.json').read_text()):
    m = [{"role": "user", "content": q}]
    send([q, AI.tokenize(q), AI.embed_text(q), AI.bm25(AI.docs, q)[:4], AI.vector_search(AI.docs, q, 4), AI.law_search(AI.laws, q, 4),
        AI.chat(system=system, messages=m, max_tokens=25), list(AI.stream(system=system, messages=m)), agent(q)])
`;
  const received = (r) => r.logs.map((l) => l.text).join('\n').split('\n').filter((t) => t[0] === '#').map((t) => t.slice(1) || '\n').join('').trim().split('\n').map((t) => JSON.parse(t));
  const show = (v) => JSON.stringify(v).slice(0, 160);
  // object keys may come in another order
  const same = (a, b) => (a && b && typeof a === 'object' && typeof b === 'object'
    ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k])) : typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-8 : a === b);
  const NAMES = ['question', 'tokenize', 'embed_text', 'bm25', 'vector_search', 'law_search', 'chat', 'stream', 'chat with tools'];
  let compared = 0;
  for (let i = 0; i < mine.length; i += 20) {
    const part = mine.slice(i, i + 20);
    const r = run({ code, files: { 'questions.json': JSON.stringify(part.map((m) => m[0])) } });
    if (r.error) { fail('kit comparison: ' + r.error); return 0; }
    const theirs = received(r);
    theirs.forEach((t) => { if (!t[6].tool_calls.length) delete t[6].tool_calls; });   // a Python reply always has this list
    part.forEach((m, j) => m.forEach((v, n) => { compared++; if (!same(v, theirs[j] && theirs[j][n])) fail(`AI.${NAMES[n]} differs for "${m[0]}":\n      js     ${show(v)}\n      python ${show(theirs[j] && theirs[j][n])}`); }));
  }
  const r = run({ code: code.split('def agent')[0] + `rnd = AI.rng(7)
send([[rnd(), rnd(), rnd()], AI.softmax([2, 1, 0.1], 0.7), AI.models, AI.docs, AI.laws, [AI.embed(w) for w in json.loads(pathlib.Path('questions.json').read_text())], AI.cost("balanced-m", {"input": 1200, "output": 300}),
    AI.train_bpe("low lower lowest newer newest " * 20, 12)["merges"]])`, files: { 'questions.json': JSON.stringify(K.words) } });
  if (r.error) fail('kit comparison: ' + r.error);
  else received(r)[0].forEach((v, n) => { compared++; if (!same(once[n], v)) fail(`the kits differ in ${['rng', 'softmax', 'models', 'docs', 'laws', 'embed', 'cost', 'train_bpe'][n]}:\n      js     ${show(once[n])}\n      python ${show(v)}`); });
  console.log(`  toy kit: ${compared} answers compared in both languages (${mine.length} questions)`);
  return 0;
}

function checkDownloads(fail) {
  if (spawnSync('python3', ['--version']).status !== 0) { console.log('  downloads: python3 is not installed, skipped'); return 0; }
  for (const name of ['law-library-python', 'shipping-capstone-python']) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-py-'));
    execFileSync('python3', ['-m', 'zipfile', '-e', path.join(dir, 'downloads', name + '.zip'), tmp]);
    const r = spawnSync('python3', ['-m', 'unittest'], { cwd: path.join(tmp, name), encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    if (r.status !== 0 || !/\nOK/.test(r.stderr)) fail(`downloads/${name}.zip: its own tests fail\n${r.stderr.slice(-1500)}`);
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  return 0;
}

module.exports = { verifyAiPython };
if (require.main === module) {
  verifyAiPython(process.argv.slice(2).map(Number)).then((n) => process.exit(n ? 1 : 0), (e) => { console.log(String(e.stack || e).slice(0, 2000)); process.exit(1); });
}
