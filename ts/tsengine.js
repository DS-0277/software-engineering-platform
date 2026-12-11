/*
 * tsengine.js: type-checks the learner's TypeScript and turns it into JavaScript.
 *
 * __tsEngine(ts, libs) is one self-contained function, like __sandboxRun in
 * ../runner.js. In the browser it is copied into a Web Worker together with the
 * TypeScript compiler (see tsrunner.js); tests/verify-typescript.js uses the very
 * same function in Node. It returns { compile, transpile }:
 *
 *   compile({ code, tests, files }) ->
 *     { error, checks, js, testsJs }
 *       error   : the learner's type errors as friendly text (null when none)
 *       checks  : results of the type-level checks in the tests ([{ name, pass, message }])
 *       js      : the learner's code as JavaScript (with a tiny module system when
 *                 it imports one of `files`)
 *       testsJs : the tests as JavaScript
 *   __tsFinish(compiled, runResult) (below) -> the result app.js shows ({ logs, results, error, ranTests })
 *
 * Tests are TypeScript too. They are checked together with the learner's code,
 * so they can test types as well as values:
 *     // @check: add takes two numbers and returns a number
 *     typeIs<Equal<typeof add, (a: number, b: number) => number>>();
 *     // @ts-expect-error  (this line MUST be a type error)
 *     add("1", 2);
 * Every "// @check: name" comment starts a type check; it passes when no type
 * error happens between it and the next "// @check:" (or a "// @end" line).
 */
function __tsEngine(ts, libs) {
  'use strict';

  // keep in step with ROOTS in tools/build-typescript.js
  var LIBS = ['lib.es2024.d.ts', 'lib.esnext.disposable.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts', 'lib.dom.asynciterable.d.ts'];
  var OPTIONS = {
    strict: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    moduleDetection: ts.ModuleDetectionKind.Force,   // every file is its own module: no clashes with names like "name" or "status"
    isolatedModules: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    lib: LIBS,
    types: [],
    noFallthroughCasesInSwitch: true,
    noImplicitOverride: true,
    useDefineForClassFields: true,
    skipLibCheck: true
  };

  // the helpers that tests can use (they exist at run time in ../runner.js)
  var HELPERS_DTS = [
    'declare function test(name: string, fn: () => unknown): void;',
    'declare function assert(condition: unknown, message?: string): void;',
    'declare function assertEqual(actual: unknown, expected: unknown, message?: string): void;',
    'declare function assertThrows(fn: () => unknown, expected?: string | RegExp, message?: string): Error;',
    'declare function assertRejects(promiseOrFn: Promise<unknown> | (() => Promise<unknown>), expected?: string | RegExp, message?: string): Promise<Error>;',
    'declare function output(): string[];',
    'declare const source: string;',
    'declare function sleep(ms: number): Promise<void>;',
    '/** true when X and Y are exactly the same type */',
    'type Equal<X, Y> = (<T>() => T extends X ? 1 : 2) extends (<T>() => T extends Y ? 1 : 2) ? true : false;',
    '/** a type error unless T is true: typeIs<Equal<A, B>>() */',
    'declare function typeIs<T extends true>(): void;',
    '/** a type error unless value fits type T */',
    'declare function expectType<T>(value: T): void;'
  ].join('\n');
  var HELPERS_JS = 'var typeIs = function () {}, expectType = function () {};\n';

  // lib files are parsed once and shared by every check
  var libCache = {};
  function libFile(name) {
    if (!libCache[name]) libCache[name] = ts.createSourceFile(name, libs[name], ts.ScriptTarget.ES2022, true);
    return libCache[name];
  }

  function norm(name) {
    return String(name).replace(/^\.?\/+/, '');
  }

  // A first line like   // @tsconfig: { "noUncheckedIndexedAccess": true }
  // switches compiler flags for that one program (only true/false flags in FLAGS).
  var FLAGS = ['strict', 'noImplicitAny', 'strictNullChecks', 'strictFunctionTypes', 'strictPropertyInitialization',
    'noImplicitReturns', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes', 'noImplicitOverride',
    'noPropertyAccessFromIndexSignature', 'useUnknownInCatchVariables', 'noFallthroughCasesInSwitch',
    'noUnusedLocals', 'noUnusedParameters', 'allowUnreachableCode', 'noImplicitThis', 'alwaysStrict', 'erasableSyntaxOnly'];
  function optionsFor(fileTexts) {
    var main = fileTexts['main.ts'] || '';
    var m = /^\s*\/\/\s*@tsconfig:\s*(\{.*\})\s*$/m.exec(main.split('\n').slice(0, 3).join('\n'));
    if (!m) return OPTIONS;
    var extra;
    try { extra = JSON.parse(m[1]); } catch (e) { return OPTIONS; }
    var opts = {};
    Object.keys(OPTIONS).forEach(function (k) { opts[k] = OPTIONS[k]; });
    Object.keys(extra).forEach(function (k) {
      if (FLAGS.indexOf(k) !== -1 && typeof extra[k] === 'boolean') {
        opts[k] = extra[k];
        // turning strict off must also turn off the flags strict normally switches on
        if (k === 'strict' && !extra[k]) ['noImplicitAny', 'strictNullChecks', 'strictFunctionTypes', 'strictPropertyInitialization', 'useUnknownInCatchVariables', 'noImplicitThis', 'strictBindCallApply'].forEach(function (f) { if (!(f in extra)) opts[f] = false; });
      }
    });
    return opts;
  }

  function check(fileTexts) {
    var host = {
      getSourceFile: function (name, langOptions) {
        var n = norm(name);
        if (libs[n] != null) return libFile(n);
        if (fileTexts[n] != null) return ts.createSourceFile(n, fileTexts[n], langOptions || ts.ScriptTarget.ES2022, true);
        return undefined;
      },
      getDefaultLibFileName: function () { return LIBS[0]; },
      getDefaultLibLocation: function () { return ''; },
      writeFile: function () {},
      getCurrentDirectory: function () { return ''; },
      getDirectories: function () { return []; },
      getCanonicalFileName: function (f) { return f; },
      useCaseSensitiveFileNames: function () { return true; },
      getNewLine: function () { return '\n'; },
      fileExists: function (name) { var n = norm(name); return fileTexts[n] != null || libs[n] != null; },
      readFile: function (name) { var n = norm(name); return fileTexts[n] != null ? fileTexts[n] : libs[n]; },
      directoryExists: function () { return true; }
    };
    var program = ts.createProgram({ rootNames: Object.keys(fileTexts), options: optionsFor(fileTexts), host: host });
    var out = [];
    Object.keys(fileTexts).forEach(function (n) {
      if (/\.d\.ts$/.test(n)) return;
      var sf = program.getSourceFile(n);
      var diags = program.getSyntacticDiagnostics(sf);
      if (!diags.length) diags = program.getSemanticDiagnostics(sf);
      diags.forEach(function (d) { out.push(d); });
    });
    check.lastProgram = program;
    return out;
  }

  /* ---------- friendly type errors ---------- */
  var TIPS = {
    2322: 'The value does not fit the type it is given.',
    2345: 'The argument you passed does not fit the type of that parameter.',
    2304: 'This name does not exist here. Check the spelling (capital letters matter!) and that you created it.',
    2339: 'That property does not exist on this type. Check the spelling, or add it to the type.',
    2551: 'That property does not exist on this type. Check the spelling.',
    7006: 'Give this parameter a type, for example (x: number).',
    7005: 'Give this a type: TypeScript cannot work one out.',
    7031: 'Give this a type: TypeScript cannot work one out.',
    18047: 'This might be null. Check for null first (if (x !== null) ...) or use ?.',
    18048: 'This might be undefined. Check it first, or use ?. or ??.',
    2531: 'This might be null. Check for null first (if (x !== null) ...) or use ?.',
    2532: 'This might be undefined. Check it first, or use ?. or ??.',
    2554: 'This function is called with the wrong number of arguments.',
    2367: 'These two values can never be equal, so this comparison is always false. Check the types.',
    2741: 'An object is missing a property that its type needs.',
    2353: 'This object has a property that its type does not allow. Check the spelling.',
    2366: 'Not every path through this function returns a value. Add a return at the end, or handle every case.',
    2355: 'This function says it returns a value, but it never does.',
    2588: 'You tried to change a const. Use let when a value needs to change.',
    2540: 'This property is readonly, so it cannot be changed.',
    2349: 'This value is not a function, so it cannot be called.',
    2448: 'You used a variable above the line that creates it.',
    2454: 'This variable is used before it gets a value.',
    1005: 'Look for a missing bracket ( ) { } [ ], a missing quote, a missing comma, or a typo.',
    1128: 'Look for a missing or extra bracket { }.',
    1109: 'Something is missing here, for example a value after an operator.',
    2564: 'This property has no starting value. Set it in the constructor, or give it a default.',
    2416: 'This does not match the type it should have from the parent class or interface.',
    2420: 'This class says it implements an interface, but something is missing or has the wrong type.',
    2578: 'This "@ts-expect-error" line has no error any more.'
  };
  function flatten(d) { return ts.flattenDiagnosticMessageText(d.messageText, '\n'); }
  function where(d) {
    if (!d.file || d.start == null) return null;
    var lc = d.file.getLineAndCharacterOfPosition(d.start);
    return { line: lc.line, col: lc.character, text: d.file.text.split('\n')[lc.line] || '' };
  }
  function describe(d, lineOffset, fileLabel) {
    var w = where(d);
    var msg = flatten(d);
    var head = w ? 'Line ' + (w.line + 1 - (lineOffset || 0)) + (fileLabel ? ' of ' + fileLabel : '') + ': ' : '';
    var text = head + msg;
    if (w && w.text.trim()) {
      var shown = w.text.replace(/\t/g, '  ');
      var lead = shown.length - shown.replace(/^\s+/, '').length;
      text += '\n    ' + shown.trim() + '\n    ' + new Array(Math.max(0, w.col - lead) + 1).join(' ') + '^';
    }
    if (TIPS[d.code]) text += '\n    Tip: ' + TIPS[d.code];
    return text;
  }

  /* ---------- TypeScript -> JavaScript ---------- */
  var MODULE_RE = /^\s*(import|export)\b/m;
  function toJs(text, asCommonJs) {
    var res = ts.transpileModule(text, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: asCommonJs ? ts.ModuleKind.CommonJS : ts.ModuleKind.ESNext,
        useDefineForClassFields: true,
        preserveConstEnums: true,
        removeComments: false,
        esModuleInterop: true
      },
      reportDiagnostics: false
    });
    var js = res.outputText.replace(/\n\/\/# sourceMappingURL=.*$/, '');
    if (!asCommonJs) js = js.replace(/^export \{\};\s*$/m, '');
    return js;
  }
  function bundle(code, files) {
    var names = Object.keys(files || {}).filter(function (n) { return /\.(ts|tsx|js)$/.test(n) && !/\.d\.ts$/.test(n); });
    if (!names.length && !MODULE_RE.test(code)) return toJs(code, false);
    var mods = names.map(function (n) {
      var key = norm(n).replace(/\.(ts|tsx|js)$/, '');
      return JSON.stringify(key) + ': function (exports, require, module) {\n' + toJs(files[n], true) + '\n}';
    });
    var loader =
      'var __mods = {' + mods.join(',\n') + '};\n' +
      'var __cache = {};\n' +
      'function require(name) {\n' +
      '  var key = String(name).replace(/^\\.\\//, "").replace(/\\.(ts|tsx|js)$/, "");\n' +
      '  if (__cache[key]) return __cache[key].exports;\n' +
      '  if (!__mods[key]) throw new Error("Cannot find module \'" + name + "\'");\n' +
      '  var module = { exports: {} };\n' +
      '  __cache[key] = module;\n' +
      '  __mods[key](module.exports, require, module);\n' +
      '  return module.exports;\n' +
      '}\n' +
      'var exports = {}, module = { exports: exports };\n' +
      '__cache["main"] = module;   // other files may import "./main" (the code in the editor)\n';
    return loader + toJs(code, true).replace(/^"use strict";\s*/, '');
  }

  /* ---------- the type checks inside tests ---------- */
  function checkBlocks(testsText) {
    var lines = testsText.split('\n'), blocks = [], cur = null;
    lines.forEach(function (ln, i) {
      var m = /^\s*\/\/\s*@check:\s*(.+?)\s*$/.exec(ln);
      if (m) { cur = { name: m[1], from: i, to: lines.length - 1 }; blocks.push(cur); if (blocks.length > 1) blocks[blocks.length - 2].to = i - 1; return; }
      if (/^\s*\/\/\s*@end\b/.test(ln) && cur) { cur.to = i; cur = null; }
    });
    return blocks;
  }

  function compile(payload) {
    var code = String(payload.code || '');
    var tests = String(payload.tests || '');
    var files = payload.files || {};
    var texts = {};
    Object.keys(files).forEach(function (n) { if (/\.(ts|tsx|d\.ts)$/.test(n)) texts[norm(n)] = String(files[n]); });
    var sep = '\n;\n';
    texts['main.ts'] = tests ? code + sep + tests : code;
    if (tests) texts['course-helpers.d.ts'] = HELPERS_DTS;

    var codeLines = code.split('\n').length;          // lines before the tests start
    var testStart = codeLines + 1;                     // first test line (0-based) in main.ts
    var diags;
    try {
      diags = check(texts);
    } catch (e) {
      return { error: 'TypeScript could not check this code: ' + (e && e.message || e), checks: [], js: '', testsJs: '' };
    }

    var learner = [], inTests = [];
    diags.forEach(function (d) {
      var w = where(d);
      var file = d.file ? d.file.fileName : 'main.ts';
      if (file === 'main.ts' && tests && w && w.line >= testStart) inTests.push({ d: d, line: w.line - testStart });
      else learner.push({ d: d, file: file });
    });

    if (learner.length) {
      var n = learner.length;
      var shown = learner.slice(0, 4).map(function (x) { return describe(x.d, 0, x.file === 'main.ts' ? '' : x.file); });
      var title = 'TypeScript found ' + n + ' type error' + (n === 1 ? '' : 's') + ', so the code did not run:';
      return { error: title + '\n\n' + shown.join('\n\n') + (n > 4 ? '\n\n(and ' + (n - 4) + ' more)' : ''), checks: [], js: '', testsJs: '' };
    }

    var checks = [];
    if (tests) {
      var blocks = checkBlocks(tests);
      var loose = [];
      inTests.forEach(function (x) {
        var b = null;
        blocks.forEach(function (bl) { if (x.line >= bl.from && x.line <= bl.to) b = bl; });
        if (b) (b.errors = b.errors || []).push(x.d); else loose.push(x.d);
      });
      blocks.forEach(function (b) {
        if (!b.errors) { checks.push({ name: b.name, pass: true }); return; }
        var d = b.errors[0];
        var msg = d.code === 2578
          ? 'Your types allow something they should reject (a line marked "@ts-expect-error" type-checked without an error).'
          : /does not satisfy the constraint 'true'/.test(flatten(d))
            ? 'The type is not the one this check expects. Compare your types with the instructions.'
            : 'Type error: ' + flatten(d).split('\n')[0];
        checks.push({ name: b.name, pass: false, message: msg });
      });
      if (loose.length) checks.push({ name: 'The checks type-check against your code', pass: false, message: 'Type error: ' + flatten(loose[0]).split('\n')[0] });
    }

    var js, testsJs = '';
    try {
      js = bundle(code, files);
      if (tests) testsJs = 'source = ' + JSON.stringify(code) + ';   // checks read the TypeScript, not the JavaScript\n' + HELPERS_JS + (MODULE_RE.test(tests) ? toJs(tests, true).replace(/^"use strict";\s*/, '').replace(/^Object\.defineProperty\(exports, "__esModule".*$/m, '') : toJs(tests, false));
    } catch (e) {
      return { error: 'TypeScript could not turn this into JavaScript: ' + (e && e.message || e), checks: checks, js: '', testsJs: '' };
    }
    return { error: null, checks: checks, js: js, testsJs: testsJs };
  }

  /* ---------- "what TypeScript sees": the type of every top-level name ---------- */
  // inspect(code) -> { error, items: [{ kind, name, type, line }] }
  function inspect(code) {
    var diags = check({ 'main.ts': String(code) });
    var program = check.lastProgram, checker = program.getTypeChecker();
    var sf = program.getSourceFile('main.ts');
    var F = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias | ts.TypeFormatFlags.UseFullyQualifiedType * 0;
    var items = [];
    function line(node) { return sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1; }
    function add(kind, nameNode, type) {
      items.push({ kind: kind, name: nameNode.getText(sf), type: checker.typeToString(type, undefined, F), line: line(nameNode) });
    }
    sf.statements.forEach(function (st) {
      if (ts.isVariableStatement(st)) {
        st.declarationList.declarations.forEach(function (d) {
          if (ts.isIdentifier(d.name)) add(st.declarationList.flags & ts.NodeFlags.Const ? 'const' : 'let', d.name, checker.getTypeAtLocation(d.name));
        });
      } else if (ts.isFunctionDeclaration(st) && st.name) {
        add('function', st.name, checker.getTypeAtLocation(st.name));
      } else if (ts.isTypeAliasDeclaration(st)) {
        add('type', st.name, checker.getTypeFromTypeNode(st.type));
      } else if (ts.isInterfaceDeclaration(st)) {
        var t = checker.getDeclaredTypeOfSymbol(checker.getSymbolAtLocation(st.name));
        var props = checker.getPropertiesOfType(t).map(function (p) {
          var opt = p.flags & ts.SymbolFlags.Optional ? '?' : '';
          return p.getName() + opt + ': ' + checker.typeToString(checker.getTypeOfSymbolAtLocation(p, st), undefined, F);
        });
        items.push({ kind: 'interface', name: st.name.text, type: props.length ? '{ ' + props.join('; ') + '; }' : '{}', line: line(st.name) });
      } else if (ts.isClassDeclaration(st) && st.name) {
        add('class', st.name, checker.getTypeAtLocation(st.name));
      } else if (ts.isEnumDeclaration(st)) {
        add('enum', st.name, checker.getTypeAtLocation(st.name));
      }
    });
    var errors = diags.map(function (d) { return describe(d, 0, ''); });
    return { error: errors.length ? errors.join('\n\n') : null, items: items };
  }

  function transpile(code) {
    try { return { js: bundle(code, {}), error: null }; } catch (e) { return { js: '', error: String(e && e.message || e) }; }
  }

  return { compile: compile, inspect: inspect, transpile: transpile, version: ts.version };
}

/* Puts the type checks and the run together into the result app.js shows. */
function __tsFinish(compiled, res) {
  if (compiled.error) return { logs: [], results: [], error: compiled.error, ranTests: false };
  res = res || { logs: [], results: [], error: null, ranTests: false };
  var checks = compiled.checks || [];
  return {
    logs: res.logs || [], results: checks.concat(res.results || []), error: res.error,
    ranTests: !!res.ranTests || checks.length > 0, timedOut: res.timedOut
  };
}
