/*
 * runner.js — runs the learner's code safely and checks it against tests.
 *
 * __sandboxRun is one self-contained function. In the browser it is copied into
 * a Web Worker (so an infinite loop can be stopped). The Node test script in
 * tests/verify.js uses the very same function.
 *
 * What the learner's code gets:
 *   - top-level await (the code runs inside an async function)
 *   - setTimeout / setInterval that run on a "virtual clock": waiting is instant,
 *     but the ORDER of events is exactly like a real browser
 *   - Date.now() and performance.now() that follow that virtual clock
 *   - fetch() that talks to a pretend server at https://api.example.com
 *   - a course's prelude (window.COURSE_PRELUDE), run just before the learner's code
 */
function __sandboxRun(payload) {
  var code = payload.code;
  var tests = payload.tests || '';
  var prelude = payload.prelude || '';   // a course's own helpers (for example the AI course's toy model kit), defined before the learner's code
  var logs = [];
  var markIndex = null;
  var started = false;
  var MAX_LOGS = 500;
  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  var RealDate = Date;

  // ---------- show a value the way the browser console does ----------
  function inspect(v, depth, top, seen) {
    if (typeof v === 'string') {
      return top ? v : "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
    }
    if (v === null || v === undefined || typeof v === 'number' || typeof v === 'boolean') {
      return Object.is(v, -0) ? '-0' : String(v);
    }
    if (typeof v === 'bigint') return v + 'n';
    if (typeof v === 'symbol') return v.toString();
    if (typeof v === 'function') {
      var isClass = /^class[\s{]/.test(Function.prototype.toString.call(v));
      return (isClass ? '[class ' : '[Function: ') + (v.name || '(anonymous)') + ']';
    }
    seen = seen || [];
    if (seen.indexOf(v) !== -1) return '[Circular]';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v instanceof Promise) return 'Promise { <state hidden> }';
    if (depth > 3) return Array.isArray(v) ? '[Array]' : '[Object]';
    seen = seen.concat([v]);
    if (Array.isArray(v)) {
      if (!v.length) return '[]';
      return '[ ' + v.map(function (x) { return inspect(x, depth + 1, false, seen); }).join(', ') + ' ]';
    }
    if (v instanceof Map) {
      var mItems = [];
      v.forEach(function (val, key) {
        mItems.push(inspect(key, depth + 1, false, seen) + ' => ' + inspect(val, depth + 1, false, seen));
      });
      return 'Map(' + v.size + ') { ' + mItems.join(', ') + ' }';
    }
    if (v instanceof Set) {
      var sItems = [];
      v.forEach(function (val) { sItems.push(inspect(val, depth + 1, false, seen)); });
      return 'Set(' + v.size + ') { ' + sItems.join(', ') + ' }';
    }
    if (v instanceof RealDate) return isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
    if (v instanceof RegExp) return String(v);
    var ctor = v.constructor && v.constructor.name;
    var prefix = ctor && ctor !== 'Object' ? ctor + ' ' : '';
    if (Object.getPrototypeOf(v) === null) prefix = '[Object: null prototype] ';
    var keys = Object.keys(v);
    if (!keys.length) return prefix + '{}';
    return prefix + '{ ' + keys.map(function (k) {
      var label = /^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'";
      return label + ': ' + inspect(v[k], depth + 1, false, seen);
    }).join(', ') + ' }';
  }

  // ---------- compare two values (arrays, objects, Maps, Sets, Dates) ----------
  function same(a, b) {
    if (a === b || Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (a instanceof RealDate || b instanceof RealDate) {
      return a instanceof RealDate && b instanceof RealDate && a.getTime() === b.getTime();
    }
    if (a instanceof Map || b instanceof Map) {
      if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
      var okMap = true;
      a.forEach(function (val, key) { if (!b.has(key) || !same(val, b.get(key))) okMap = false; });
      return okMap;
    }
    if (a instanceof Set || b instanceof Set) {
      if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
      var okSet = true;
      a.forEach(function (val) { if (!b.has(val)) okSet = false; });
      return okSet;
    }
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    return ka.every(function (k) { return same(a[k], b[k]); });
  }

  // ---------- turn scary error messages into friendly ones ----------
  function friendly(err) {
    if (err && err.__assert) return String(err.message);
    var name = (err && err.name) || 'Error';
    var msg = err && err.message != null ? String(err.message) : String(err);
    var m;
    if (name === 'ReferenceError' && (m = /^(.+) is not defined$/.exec(msg))) {
      return 'ReferenceError: "' + m[1] + '" does not exist. Check the spelling (capital letters matter!) and make sure you create it before you use it.';
    }
    if (name === 'ReferenceError' && /before initialization/.test(msg)) {
      return 'ReferenceError: ' + msg + '. You used a variable above the line that creates it.';
    }
    if (name === 'TypeError' && /Assignment to constant/.test(msg)) {
      return 'TypeError: you tried to change a const. Use let when a value needs to change.';
    }
    if (name === 'TypeError' && (m = /^(.+) is not a function$/.exec(msg))) {
      return 'TypeError: ' + m[1] + ' is not a function. Check the spelling, and make sure it really is a function.';
    }
    if (name === 'TypeError' && (m = /^(.+) is not a constructor$/.exec(msg))) {
      return 'TypeError: ' + m[1] + ' is not a constructor. Only classes and constructor functions can be used with new.';
    }
    if (name === 'TypeError' && /Class constructor .* cannot be invoked without 'new'/.test(msg)) {
      return 'TypeError: ' + msg + '. Put the word new in front.';
    }
    if (name === 'TypeError' && /is not iterable/.test(msg)) {
      return 'TypeError: ' + msg + '. for...of and spread need an array (or another iterable).';
    }
    if (name === 'TypeError' && /Cannot read propert/.test(msg)) {
      return 'TypeError: ' + msg + '. Something is undefined (or null) where an object or array was expected.';
    }
    if (name === 'SyntaxError') {
      return 'SyntaxError: ' + msg + '. Look for a missing bracket ( ) { } [ ], a missing quote, or a typo.';
    }
    if (name === 'RangeError' && /call stack/.test(msg)) {
      return 'RangeError: a function kept calling itself forever (is the base case missing?).';
    }
    return name + ': ' + msg;
  }

  // ---------- fake console ----------
  function push(type, args) {
    if (logs.length === MAX_LOGS) {
      logs.push({ type: 'warn', text: '(too many lines — the rest are hidden)' });
    }
    if (logs.length >= MAX_LOGS) return;
    logs.push({
      type: type,
      text: Array.prototype.map.call(args, function (x) { return inspect(x, 0, true); }).join(' ')
    });
  }
  var con = {
    log: function () { push('log', arguments); },
    info: function () { push('log', arguments); },
    debug: function () { push('log', arguments); },
    table: function () { push('log', arguments); },
    dir: function () { push('log', arguments); },
    warn: function () { push('warn', arguments); },
    error: function () { push('error', arguments); },
    clear: function () { logs.length = 0; },
    group: function () {},
    groupEnd: function () {},
    time: function () {},
    timeEnd: function () {}
  };
  if (typeof WorkerGlobalScope !== 'undefined') {
    globalThis.alert = function (x) { push('log', ['alert: ' + x]); };
    globalThis.prompt = function () { push('warn', ['prompt() does not work here. Put your value in a variable instead.']); return null; };
  }

  // ---------- virtual clock: timers run instantly, in the right order ----------
  var vNow = 0, seq = 0, nextId = 1, timers = [], current = null;
  var baseNow = RealDate.now();
  var realPerfStart = typeof performance !== 'undefined' ? performance.now() : 0;

  function addTimer(fn, ms, args, every) {
    ms = Number(ms);
    if (!(ms >= 0)) ms = 0;
    var t = { id: nextId++, at: vNow + ms, seq: seq++, fn: fn, args: args, every: every ? Math.max(1, ms) : 0, cleared: false };
    timers.push(t);
    return t.id;
  }
  function vSetTimeout(fn, ms) {
    if (typeof fn !== 'function') return 0;
    return addTimer(fn, ms, Array.prototype.slice.call(arguments, 2), false);
  }
  function vSetInterval(fn, ms) {
    if (typeof fn !== 'function') return 0;
    return addTimer(fn, ms, Array.prototype.slice.call(arguments, 2), true);
  }
  function vClear(id) {
    if (current && current.id === id) current.cleared = true;
    timers = timers.filter(function (t) { return t.id !== id; });
  }
  function tick() {
    return new Promise(function (resolve) {
      if (typeof MessageChannel !== 'undefined') {
        var ch = new MessageChannel();
        ch.port1.onmessage = function () { ch.port1.close(); resolve(); };
        ch.port2.postMessage(0);
      } else {
        setTimeout(resolve, 0);
      }
    });
  }
  async function settle() {
    var steps = 0;
    await tick();
    while (timers.length) {
      if (++steps > 2000) {
        push('warn', ['A timer kept repeating, so it was stopped. (Did you forget clearInterval?)']);
        timers = [];
        break;
      }
      timers.sort(function (a, b) { return a.at - b.at || a.seq - b.seq; });
      var t = timers.shift();
      if (t.at > vNow) vNow = t.at;
      current = t;
      try {
        t.fn.apply(null, t.args);
      } catch (err) {
        push('error', ['Uncaught ' + friendly(err)]);
      }
      current = null;
      if (t.every && !t.cleared) {
        t.at = vNow + t.every;
        t.seq = seq++;
        timers.push(t);
      }
      await tick();
    }
  }

  // Date and performance follow the virtual clock
  var FakeDate = class extends RealDate {
    constructor() {
      if (arguments.length === 0) super(baseNow + vNow);
      else super(...arguments);
    }
    static now() { return baseNow + vNow; }
  };
  Object.defineProperty(FakeDate, 'name', { value: 'Date' });
  var fakePerformance = {
    now: function () {
      var real = typeof performance !== 'undefined' ? performance.now() - realPerfStart : 0;
      return vNow + real;
    }
  };

  // ---------- a pretend server for fetch() ----------
  var USERS = [
    { id: 1, name: 'Ada Lovelace', city: 'London' },
    { id: 2, name: 'Alan Turing', city: 'Manchester' },
    { id: 3, name: 'Grace Hopper', city: 'New York' }
  ];
  var TODOS = [
    { id: 1, title: 'Learn JavaScript', done: true },
    { id: 2, title: 'Build a project', done: false },
    { id: 3, title: 'Share it with a friend', done: false }
  ];
  function vFetch(url, options) {
    options = options || {};
    return new Promise(function (resolve, reject) {
      var method = String(options.method || 'GET').toUpperCase();
      var status = 200, body = null, delay = 100, networkError = false;
      var path;
      try { path = new URL(String(url), 'https://api.example.com').pathname; } catch (e) { path = String(url); }
      var m;
      if (path === '/fail') networkError = true;
      else if (path === '/slow') { body = { message: 'finally!' }; delay = 1500; }
      else if (path === '/users' && method === 'GET') body = USERS;
      else if (path === '/users' && method === 'POST') {
        var sent = {};
        try { sent = JSON.parse(options.body || '{}'); } catch (e) { sent = {}; }
        status = 201;
        body = Object.assign({ id: USERS.length + 1 }, sent);
      } else if ((m = /^\/users\/(\d+)$/.exec(path)) && method === 'GET') {
        var u = USERS.filter(function (x) { return x.id === Number(m[1]); })[0];
        if (u) body = u; else { status = 404; body = { error: 'User not found' }; }
      } else if (path === '/todos' && method === 'GET') body = TODOS;
      else if (path === '/error') { status = 500; body = { error: 'Server exploded' }; }
      else { status = 404; body = { error: 'Not found' }; }
      addTimer(function () {
        if (networkError) { reject(new TypeError('Failed to fetch')); return; }
        resolve(new Response(JSON.stringify(body), {
          status: status,
          headers: { 'Content-Type': 'application/json' }
        }));
      }, delay, [], false);
    });
  }

  // ---------- helpers used by lesson tests ----------
  var results = [];
  var queue = [];
  function assertError(message) {
    var e = new Error(message);
    e.__assert = true;
    return e;
  }
  function assert(cond, message) {
    if (!cond) throw assertError(message || 'This check did not pass.');
  }
  function assertEqual(actual, expected, message) {
    if (!same(actual, expected)) {
      var text = 'Expected ' + inspect(expected, 0, false) + ' but got ' + inspect(actual, 0, false) + '.';
      if (actual === undefined && expected !== undefined) text += ' (Did you forget to return a value?)';
      throw assertError(message ? message + ' ' + text : text);
    }
  }
  function matches(expected, text) {
    return expected instanceof RegExp ? expected.test(text) : text === expected;
  }
  function assertThrows(fn, expected, message) {
    var threw = false, err;
    try { fn(); } catch (e) { threw = true; err = e; }
    if (!threw) throw assertError(message || 'Expected an error to be thrown, but nothing was thrown.');
    var text = String(err && err.message);
    if (expected !== undefined && !matches(expected, text)) {
      throw assertError('Expected the error message ' + inspect(expected, 0, false) + ' but got ' + inspect(text, 0, false) + '.');
    }
    return err;
  }
  async function assertRejects(promiseOrFn, expected, message) {
    var threw = false, err;
    try { await (typeof promiseOrFn === 'function' ? promiseOrFn() : promiseOrFn); } catch (e) { threw = true; err = e; }
    if (!threw) throw assertError(message || 'Expected the promise to reject, but it resolved.');
    var text = String(err && err.message);
    if (expected !== undefined && !matches(expected, text)) {
      throw assertError('Expected the error message ' + inspect(expected, 0, false) + ' but got ' + inspect(text, 0, false) + '.');
    }
    return err;
  }
  function sleep(ms) { return new Promise(function (resolve) { vSetTimeout(resolve, ms); }); }
  function test(name, fn) { queue.push({ name: name, fn: fn }); }
  async function runQueue() {
    for (var i = 0; i < queue.length; i++) {
      var item = queue[i];
      var finished = false, failed = false, failure = null;
      var running = (async function () {
        try { await item.fn(); } catch (e) { failed = true; failure = e; }
        finished = true;
      })();
      await settle();
      await tick();
      if (!finished) {
        results.push({ name: item.name, pass: false, message: 'This never finished. Is there a promise that never resolves, or a callback that never runs?' });
      } else if (failed) {
        results.push({ name: item.name, pass: false, message: friendly(failure) });
      } else {
        results.push({ name: item.name, pass: true });
      }
      void running;
    }
    queue = [];
  }
  function output() {
    var end = markIndex === null ? logs.length : markIndex;
    return logs.slice(0, end)
      .filter(function (l) { return l.type === 'log'; })
      .map(function (l) { return l.text; });
  }
  var helpers = {
    test: test, assert: assert, assertEqual: assertEqual, assertThrows: assertThrows, assertRejects: assertRejects,
    output: output, source: code, sleep: sleep,
    flush: runQueue,
    mark: function () { markIndex = logs.length; started = true; }
  };

  // ---------- unhandled promise rejections ----------
  function onRejection(e) {
    var reason = e && e.reason !== undefined ? e.reason : e;
    push('error', ['Unhandled promise rejection: ' + friendly(reason)]);
    if (e && e.preventDefault) e.preventDefault();
  }
  var listening = null;
  if (typeof WorkerGlobalScope !== 'undefined' && typeof addEventListener === 'function') {
    addEventListener('unhandledrejection', onRejection);
    listening = function () { removeEventListener('unhandledrejection', onRejection); };
  } else if (typeof process !== 'undefined' && process.on) {
    process.on('unhandledRejection', onRejection);
    listening = function () { process.removeListener('unhandledRejection', onRejection); };
  }

  // keep the virtual clock running until a condition becomes true (or nothing more can happen)
  async function pump(cond) {
    for (var i = 0; i < 500; i++) {
      if (cond()) return true;
      await settle();
      if (cond()) return true;
      await tick();
    }
    return cond();
  }
  var HANG = 'Your code is waiting for something that never finishes. Is there a promise that never resolves, or a callback that never runs?';

  return (async function () {
    // 1. catch typos before running anything
    try {
      new AsyncFunction(code);
    } catch (err) {
      if (listening) listening();
      return { logs: [], results: [], error: friendly(err), ranTests: false };
    }

    // 2. start the code. With tests, it pauses at a "barrier" once all of the
    //    learner's own async work is finished, and only then are the tests run.
    var barrierResolve = null, atBarrier = false;
    helpers.barrier = function () {
      atBarrier = true;
      return new Promise(function (resolve) { barrierResolve = resolve; });
    };
    var body = (prelude ? prelude + '\n;' : '') + code;
    if (tests) {
      body += '\n;await __h.barrier();\n;await (async function(){ var test=__h.test, assertEqual=__h.assertEqual, assert=__h.assert, assertThrows=__h.assertThrows, assertRejects=__h.assertRejects, output=__h.output, source=__h.source, sleep=__h.sleep;\n' +
        tests + '\n;await __h.flush();\n})();';
    }
    var names = ['console', '__h', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'fetch', 'Date', 'performance'];
    var values = [con, helpers, vSetTimeout, vSetInterval, vClear, vClear, vFetch, FakeDate, fakePerformance];
    var mainDone = false, hasError = false, mainError = null, error = null;
    var fn = AsyncFunction.apply(null, names.concat([body]));
    Promise.resolve().then(function () { return fn.apply(null, values); }).then(
      function () { mainDone = true; },
      function (err) { mainDone = true; hasError = true; mainError = err; }
    );

    if (!tests) {
      await pump(function () { return mainDone; });
      if (!mainDone) error = HANG;
    } else {
      await pump(function () { return mainDone || atBarrier; });
      if (atBarrier && !mainDone) {
        helpers.mark();
        barrierResolve();
        await pump(function () { return mainDone; });
        if (!mainDone) error = 'Something went wrong while checking your code. ' + HANG;
      } else if (!mainDone) {
        error = HANG;
      }
    }
    if (hasError) {
      error = friendly(mainError);
      if (started) error = 'Something went wrong while checking your code: ' + error;
    }
    timers = [];
    if (tests && !started && !error) {
      error = 'Your code stopped early, before it could be checked. Do you have a "return" outside of a function?';
    }
    await tick();
    if (listening) listening();
    var shown = markIndex === null ? logs : logs.slice(0, markIndex);
    return { logs: shown, results: results, error: error, ranTests: !!tests && started };
  })();
}

/* Browser side: run inside a Web Worker with a 3 second time limit. */
function runCode(code, tests, timeLimit) {
  if (typeof timeLimit !== 'number') timeLimit = 3000;   // app.js passes an options object here
  var payload = { code: code, tests: tests || '', prelude: (typeof window !== 'undefined' && window.COURSE_PRELUDE) || '' };
  return new Promise(function (resolve) {
    var worker = null, url = null, done = false, timer = null;
    function finish(res) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { if (worker) worker.terminate(); } catch (e) { /* ignore */ }
      if (url) URL.revokeObjectURL(url);
      resolve(res);
    }
    try {
      var src = 'self.onmessage=function(e){(' + __sandboxRun.toString() + ')(e.data).then(function(r){self.postMessage(r);});};';
      url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
    } catch (e) {
      // Some browsers block workers on local files: run on the page instead.
      __sandboxRun(payload).then(resolve);
      return;
    }
    timer = setTimeout(function () {
      finish({
        logs: [], results: [], ranTests: false, timedOut: true,
        error: 'Your code ran for more than 3 seconds, so it was stopped. Do you have a loop that never ends?'
      });
    }, timeLimit);
    worker.onmessage = function (e) { finish(e.data); };
    worker.onerror = function (e) {
      finish({ logs: [], results: [], ranTests: false, error: 'Could not run your code: ' + (e.message || 'unknown error') });
    };
    worker.postMessage(payload);
  });
}

if (typeof window !== 'undefined') window.runCode = runCode;
