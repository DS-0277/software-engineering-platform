window.LESSONS.push({
  id: 'modules',
  title: 'Modules & Code Organization',
  summary: 'Split a program into files that share only what they choose to share.',
  sections: [
    {
      heading: 'Why modules?',
      html: `
        <p>As a program grows, one giant file becomes a mess. A <b>module</b> is a separate file with its own private space. It decides what to <b>export</b> (share) and other files <b>import</b> (use) it. Benefits:</p>
        <ul>
          <li>No name clashes: variables in one file are not visible in another unless exported.</li>
          <li>Each file does one job and is easy to find, test and reuse.</li>
          <li>You can load code only when needed.</li>
        </ul>
        <p class="note">The runnable editor in this app runs a single piece of code, so the <code>import</code>/<code>export</code> examples below are for <b>reading</b> (they have no Run button). The practice exercises teach the same ideas with code that does run.</p>`,
      examples: []
    },
    {
      heading: 'export and import (ES modules)',
      html: `
        <p>Modern JavaScript has built-in modules (<b>ES modules</b>). In a browser, load the entry file with <code>&lt;script type="module" src="main.js"&gt;</code>.</p>
        <ul>
          <li><b>Named exports:</b> a file can export many things, and the importer picks them by name inside <code>{ }</code>.</li>
          <li><b>Default export:</b> one main thing per file, imported with any name you like.</li>
          <li>Use <code>as</code> to rename, and <code>import * as name</code> to get everything in one object.</li>
        </ul>`,
      examples: [
        {
          caption: 'math.js (a module that shares two functions and one default)',
          lang: 'js',
          noRun: true,
          code: `export function add(a, b) {
  return a + b;
}

export const PI = 3.14159;

function secretHelper() {}      // not exported: stays private

export default function multiply(a, b) {
  return a * b;
}`
        },
        {
          caption: 'main.js (a module that uses them)',
          lang: 'js',
          noRun: true,
          code: `import multiply, { add, PI } from "./math.js";
import * as math from "./math.js";
import { add as plus } from "./math.js";

console.log(add(2, 3), multiply(2, 3), PI);
console.log(math.add(1, 1), plus(1, 1));`
        }
      ]
    },
    {
      heading: 'Dynamic import and other module facts',
      html: `
        <ul>
          <li><b><code>import()</code></b> (with brackets) loads a module <b>later</b>, on demand, and returns a promise. Great for big features that most visitors do not need.</li>
          <li>Modules run <b>once</b>, and every importer gets the same shared instance (a simple way to share state).</li>
          <li>Modules are always in <b>strict mode</b>, and top-level <code>await</code> works.</li>
          <li>Older Node projects use <b>CommonJS</b> (<code>require()</code> and <code>module.exports</code>). Newer ones use ES modules.</li>
          <li>Bundlers (Vite, webpack) combine many modules into a few files for fast loading.</li>
        </ul>`,
      examples: [
        {
          caption: 'Loading a feature only when the user asks for it (a click handler on a page button, which Chapter 7 covers):',
          lang: 'js',
          noRun: true,
          code: `button.addEventListener("click", async () => {
  const { drawChart } = await import("./chart.js");   // downloaded now
  drawChart(data);
});`
        }
      ]
    },
    {
      heading: 'The module pattern (works anywhere)',
      html: `
        <p>Before ES modules, people used a <b>function and a closure</b> to make private space. A function runs once and returns only the public parts. It is still useful: it is exactly what a module does, and it runs right here.</p>`,
      examples: [
        {
          code: `const counterModule = (function () {
  let count = 0;                     // private

  function log(message) {            // private helper
    console.log("[counter] " + message);
  }

  return {                           // public API
    increment() { count++; log("now " + count); },
    get value() { return count; }
  };
})();

counterModule.increment();
counterModule.increment();
console.log(counterModule.value);   // 2
console.log(counterModule.count);   // undefined: private`
        }
      ]
    },
    {
      heading: 'Organizing a project',
      html: `
        <p>Good habits for structuring code:</p>
        <ul>
          <li>One module = one responsibility (for example <code>api.js</code>, <code>storage.js</code>, <code>ui.js</code>).</li>
          <li>Keep the exports <b>small</b>. The fewer things you share, the easier to change later.</li>
          <li>Avoid circular imports (A imports B and B imports A).</li>
          <li>Name files after what they contain, and keep related files in a folder with an <code>index.js</code> that re-exports the public parts.</li>
        </ul>`,
      examples: [
        {
          caption: 'A typical folder, and an index.js that re-exports',
          lang: 'js',
          noRun: true,
          code: `// project layout
//   src/
//     main.js
//     api/
//       index.js
//       users.js
//       todos.js

// src/api/index.js
export { getUsers } from "./users.js";
export { getTodos } from "./todos.js";`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'mod-iife',
      title: 'Build a module',
      instructions: `<p>Finish <code>makeScoreboard()</code> using the module pattern. It returns an object with <code>add(player, points)</code> (adds points to a player), <code>score(player)</code> (returns the player's total, or 0), and <code>leader()</code> (returns the name of the player with the most points, or <code>null</code> if nobody has played). The scores themselves must be <b>private</b>.</p>`,
      starter: `function makeScoreboard() {

}`,
      hint: 'Keep const scores = new Map() inside. add: scores.set(player, (scores.get(player) ?? 0) + points). leader: loop over scores and remember the best.',
      solution: `function makeScoreboard() {
  const scores = new Map();

  return {
    add(player, points) {
      scores.set(player, (scores.get(player) ?? 0) + points);
    },
    score(player) {
      return scores.get(player) ?? 0;
    },
    leader() {
      let best = null;
      let bestScore = -Infinity;
      for (const [player, total] of scores) {
        if (total > bestScore) {
          best = player;
          bestScore = total;
        }
      }
      return best;
    }
  };
}`,
      tests: `
        test('no leader at the start', () => assertEqual(makeScoreboard().leader(), null));
        test('adds points', () => { const s = makeScoreboard(); s.add('Ada', 5); s.add('Ada', 3); assertEqual(s.score('Ada'), 8); });
        test('unknown player has 0', () => assertEqual(makeScoreboard().score('Nobody'), 0));
        test('finds the leader', () => { const s = makeScoreboard(); s.add('Ada', 5); s.add('Ben', 9); s.add('Ada', 1); assertEqual(s.leader(), 'Ben'); });
        test('the data is private', () => assertEqual(Object.keys(makeScoreboard()).sort(), ['add', 'leader', 'score']));
        test('boards are independent', () => { const a = makeScoreboard(); const b = makeScoreboard(); a.add('X', 1); assertEqual(b.score('X'), 0); });
      `
    },
    {
      id: 'mod-registry',
      title: 'A tiny module system',
      instructions: `<p>Real module systems keep a registry of modules. Build one. Finish <code>createModules()</code> which returns <code>{ define, require }</code>:</p>
        <ul>
          <li><code>define(name, factory)</code> registers a module. <code>factory</code> is a function that returns the module's exports.</li>
          <li><code>require(name)</code> returns the module's exports. The factory must run <b>only once</b> (the first time it is required); later calls return the same object. If the module was never defined, throw an <code>Error</code> like <code>"Module not found: name"</code>.</li>
        </ul>`,
      starter: `function createModules() {

}`,
      hint: 'Keep two Maps: factories and cache. require: if cache.has(name) return it; if !factories.has(name) throw; run the factory, store it in cache, return it.',
      solution: `function createModules() {
  const factories = new Map();
  const cache = new Map();

  return {
    define(name, factory) {
      factories.set(name, factory);
    },
    require(name) {
      if (cache.has(name)) return cache.get(name);
      if (!factories.has(name)) {
        throw new Error("Module not found: " + name);
      }
      const exports = factories.get(name)();
      cache.set(name, exports);
      return exports;
    }
  };
}`,
      tests: `
        test('require returns the exports', () => { const m = createModules(); m.define('a', () => ({ x: 1 })); assertEqual(m.require('a'), { x: 1 }); });
        test('the factory runs only once', () => { const m = createModules(); let runs = 0; m.define('a', () => { runs++; return {}; }); m.require('a'); m.require('a'); assertEqual(runs, 1); });
        test('everyone gets the same object', () => { const m = createModules(); m.define('a', () => ({})); assert(m.require('a') === m.require('a'), 'Return the cached exports.'); });
        test('missing module throws', () => assertThrows(() => createModules().require('nope'), 'Module not found: nope'));
        test('modules can use other modules', () => {
          const m = createModules();
          m.define('math', () => ({ double: (n) => n * 2 }));
          m.define('app', () => ({ run: () => m.require('math').double(21) }));
          assertEqual(m.require('app').run(), 42);
        });
      `
    },
    {
      id: 'mod-reexport',
      title: 'Namespace helper',
      instructions: `<p>Modules often <b>combine</b> others (like an <code>index.js</code>). Finish <code>combine(...modules)</code>. Each module is an object of exports. Return one new object with all their exports merged (later modules win on a name clash). Also add the helper <code>namespace(module, prefix)</code> that returns a new object where every key is renamed to <code>prefix + key</code>.</p>`,
      starter: `function combine(...modules) {

}

function namespace(module, prefix) {

}`,
      hint: 'combine: Object.assign({}, ...modules). namespace: Object.fromEntries(Object.entries(module).map(([k, v]) => [prefix + k, v])).',
      solution: `function combine(...modules) {
  return Object.assign({}, ...modules);
}

function namespace(module, prefix) {
  return Object.fromEntries(
    Object.entries(module).map(([key, value]) => [prefix + key, value])
  );
}`,
      tests: `
        test('combine merges exports', () => assertEqual(combine({ a: 1 }, { b: 2 }), { a: 1, b: 2 }));
        test('later modules win', () => assertEqual(combine({ a: 1 }, { a: 2 }), { a: 2 }));
        test('combine does not change the inputs', () => { const m = { a: 1 }; combine(m, { b: 2 }); assertEqual(m, { a: 1 }); });
        test('namespace renames the keys', () => assertEqual(namespace({ get: 1, set: 2 }, 'user_'), { user_get: 1, user_set: 2 }));
        test('they work together', () => assertEqual(Object.keys(combine(namespace({ x: 1 }, 'a_'), namespace({ x: 2 }, 'b_'))), ['a_x', 'b_x']));
      `
    }
  ],
  mistakes: [
    'Forgetting the <code>.js</code> ending in a browser import: <code>import x from "./math"</code> fails, use <code>"./math.js"</code>.',
    'Opening a page that uses modules by double-clicking the file. Browsers block module loading from <code>file://</code>, so use a small local server (for example the "Live Server" extension).',
    'Mixing <code>import</code> with <code>require</code> in the same file.',
    'Circular imports (A needs B and B needs A), which gives half-loaded modules.'
  ],
  recap: [
    'A <b>module</b> is a file with private scope. <code>export</code> shares things, <code>import</code> uses them.',
    'Named exports use <code>{ }</code>, a file can have one default export, and <code>as</code> renames.',
    '<code>import()</code> loads on demand. Modules run once and are shared. The <b>module pattern</b> (function + closure) gives the same privacy without files.',
    'Keep each module focused, small in its exports, and free of circular imports.'
  ],
  quiz: [
    {
      q: 'Which line imports a <b>named</b> export called <code>add</code>?',
      options: ['import add from "./m.js"', 'import { add } from "./m.js"', 'import * add from "./m.js"', 'require add "./m.js"'],
      answer: 1,
      explain: 'Named exports are imported inside curly brackets. Without the brackets you get the default export.'
    },
    {
      q: 'What does <code>import("./chart.js")</code> (with brackets) return?',
      options: ['The module directly', 'A promise for the module', 'undefined', 'A copy of the file text'],
      answer: 1,
      explain: 'Dynamic import is async. Use await or .then to get the module.'
    },
    {
      q: 'If two files import the same module, how many times does the module code run?',
      options: ['Once per importer', 'Once in total', 'Twice only', 'Never'],
      answer: 1,
      explain: 'A module runs once. All importers share the same instance.'
    },
    {
      q: 'How do you add a <code>type="module"</code> file to a web page?',
      options: ['&lt;script type="module" src="main.js"&gt;', '&lt;import src="main.js"&gt;', '&lt;module src="main.js"&gt;', 'It is automatic'],
      answer: 0,
      explain: 'Add type="module" to the script tag to enable import and export.'
    }
  ],
  project: {
    id: 'modules-project',
    title: 'Project: Plugin app with a service container',
    instructions: `<p>Build the heart of an app made of independent modules, like the way big apps load plugins.</p>
      <p>Write <code>createApp()</code> returning an object with:</p>
      <ul>
        <li><code>register(name, factory, deps = [])</code>: store a module. <code>deps</code> lists names of other modules it needs. When the module is created, <code>factory</code> is called with an <b>object of its dependencies</b> (<code>{ depName: exportsOfDep }</code>) and returns the module's exports.</li>
        <li><code>get(name)</code>: create the module (once!) and return its exports. Dependencies are created first, and shared. Throw <code>Error("Unknown module: NAME")</code> for a name that was never registered, and <code>Error("Circular dependency: A -> B -> A")</code> if modules need each other in a loop (list the path of names joined with <code>" -> "</code>).</li>
        <li><code>order()</code>: returns the names of the modules <b>in the order they were created</b> so far.</li>
      </ul>`,
    starter: `function createApp() {

}`,
    hint: 'Keep three things: registry (Map of name to { factory, deps }), instances (Map), and an array "creating" for the path of modules being built right now. In get(name): if the name is already in "creating", throw the circular error; build deps first with get(dep), then call the factory.',
    solution: `function createApp() {
  const registry = new Map();
  const instances = new Map();
  const created = [];
  const creating = [];

  function get(name) {
    if (instances.has(name)) return instances.get(name);
    if (!registry.has(name)) {
      throw new Error("Unknown module: " + name);
    }
    if (creating.includes(name)) {
      throw new Error("Circular dependency: " + [...creating, name].join(" -> "));
    }
    creating.push(name);
    try {
      const { factory, deps } = registry.get(name);
      const resolved = {};
      for (const dep of deps) {
        resolved[dep] = get(dep);
      }
      const exports = factory(resolved);
      instances.set(name, exports);
      created.push(name);
      return exports;
    } finally {
      creating.pop();
    }
  }

  return {
    register(name, factory, deps = []) {
      registry.set(name, { factory, deps });
    },
    get,
    order() {
      return [...created];
    }
  };
}`,
    tests: `
      test('creates a module without dependencies', () => { const app = createApp(); app.register('a', () => ({ v: 1 })); assertEqual(app.get('a'), { v: 1 }); });
      test('passes dependencies to the factory', () => {
        const app = createApp();
        app.register('math', () => ({ double: (n) => n * 2 }));
        app.register('calc', ({ math }) => ({ run: () => math.double(21) }), ['math']);
        assertEqual(app.get('calc').run(), 42);
      });
      test('modules are created once and shared', () => {
        const app = createApp(); let runs = 0;
        app.register('shared', () => { runs++; return {}; });
        app.register('a', ({ shared }) => ({ shared }), ['shared']);
        app.register('b', ({ shared }) => ({ shared }), ['shared']);
        assert(app.get('a').shared === app.get('b').shared, 'Both modules should get the same shared object.');
        assertEqual(runs, 1);
      });
      test('dependencies are created first', () => {
        const app = createApp();
        app.register('db', () => ({}));
        app.register('repo', () => ({}), ['db']);
        app.register('service', () => ({}), ['repo']);
        app.get('service');
        assertEqual(app.order(), ['db', 'repo', 'service']);
      });
      test('order() only lists what was created', () => { const app = createApp(); app.register('a', () => ({})); app.register('b', () => ({})); app.get('b'); assertEqual(app.order(), ['b']); });
      test('unknown module', () => assertThrows(() => createApp().get('ghost'), 'Unknown module: ghost'));
      test('unknown dependency', () => { const app = createApp(); app.register('a', () => ({}), ['missing']); assertThrows(() => app.get('a'), 'Unknown module: missing'); });
      test('circular dependency', () => {
        const app = createApp();
        app.register('a', () => ({}), ['b']);
        app.register('b', () => ({}), ['a']);
        assertThrows(() => app.get('a'), 'Circular dependency: a -> b -> a');
      });
      test('app can still be used after an error', () => {
        const app = createApp();
        app.register('a', () => ({}), ['b']);
        app.register('b', () => ({}), ['a']);
        app.register('ok', () => ({ fine: true }));
        try { app.get('a'); } catch (e) {}
        assertEqual(app.get('ok'), { fine: true });
      });
    `,
    stretch: [
      'Support <b>async</b> factories: <code>await app.getAsync(name)</code>.',
      'Add <code>app.reset()</code> that forgets all created instances.'
    ]
  }
});
