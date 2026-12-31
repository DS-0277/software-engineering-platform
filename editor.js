/*
 * editor.js — a small code editor: line numbers, colors, Tab key, auto-indent.
 * No libraries needed, so it works offline.
 */
(function () {
  var KEYWORDS = new Set(('const let var function return if else for while do break continue switch case default ' +
    'new class extends super this static get set of in typeof instanceof delete try catch finally throw async await ' +
    'import export yield void').split(' '));
  var LITERALS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity']);
  var BUILTINS = new Set(['console', 'Math', 'Object', 'Array', 'JSON', 'String', 'Number', 'Boolean', 'Date', 'Map', 'Set',
    'Promise', 'Error', 'parseInt', 'parseFloat', 'isNaN']);

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // TypeScript adds these words to JavaScript's
  var TS_KEYWORDS = new Set(('type interface enum implements readonly keyof infer as satisfies declare namespace abstract ' +
    'private public protected override is asserts unique using accessor').split(' '));
  var TS_TYPES = new Set('string number boolean bigint symbol any unknown never object void'.split(' '));

  function highlight(src, ts) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\[\s\S])*`?)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      var t = m[0], cls = '';
      if (m[1]) cls = 'tk-c';
      else if (m[2]) cls = 'tk-s';
      else if (m[3]) cls = 'tk-n';
      else if (KEYWORDS.has(t) || (ts && TS_KEYWORDS.has(t))) cls = 'tk-k';
      else if (LITERALS.has(t)) cls = 'tk-l';
      else if (ts && TS_TYPES.has(t)) cls = 'tk-t';
      else if (BUILTINS.has(t)) cls = 'tk-b';
      else if (/^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 6))) cls = 'tk-f';
      else if (/^[A-Z]/.test(t)) cls = 'tk-t';
      out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function highlightHtml(src) {
    var re = /(<!--[\s\S]*?(?:-->|$))|(<\/?)([A-Za-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)(\/?>?)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) {
        out += '<span class="tk-c">' + esc(m[1]) + '</span>';
      } else {
        var attrs = m[4].replace(/([\w:-]+)(=)?("[^"]*"|'[^']*')?/g, function (all, name, eq, val) {
          if (!name) return esc(all);
          return '<span class="tk-b">' + esc(name) + '</span>' + (eq ? esc(eq) : '') + (val ? '<span class="tk-s">' + esc(val) + '</span>' : '');
        });
        out += esc(m[2]) + '<span class="tk-k">' + esc(m[3]) + '</span>' + attrs.replace(/&(?!amp;|lt;|gt;)/g, '&amp;') + esc(m[5]);
      }
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }
  var PY_KEYWORDS = new Set(('and as assert async await break class continue def del elif else except finally for from ' +
    'global if import in is lambda nonlocal not or pass raise return try while with yield match case').split(' '));
  var PY_LITERALS = new Set(['True', 'False', 'None']);
  var PY_BUILTINS = new Set(('print input len range int float str bool list dict set tuple type isinstance sum min max ' +
    'abs round sorted reversed enumerate zip map filter any all open super object iter next repr id hash ' +
    'getattr setattr hasattr callable divmod pow chr ord format frozenset bytes self cls').split(' '));

  function highlightPython(src) {
    var re = /(#[^\n]*)|((?:\b[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(@[A-Za-z_][\w.]*)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][-+]?\d+)?j?\b)|([A-Za-z_][\w]*)/g;
    var out = '', last = 0, m, prevWord = '';
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      var t = m[0], cls = '';
      if (m[1]) cls = 'tk-c';
      else if (m[2]) cls = 'tk-s';
      else if (m[3]) cls = 'tk-f';
      else if (m[4]) cls = 'tk-n';
      else if (PY_KEYWORDS.has(t)) cls = 'tk-k';
      else if (PY_LITERALS.has(t)) cls = 'tk-l';
      else if (prevWord === 'def' || prevWord === 'class') cls = prevWord === 'class' ? 'tk-t' : 'tk-f';
      else if (PY_BUILTINS.has(t)) cls = 'tk-b';
      else if (/^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 6))) cls = 'tk-f';
      else if (/^[A-Z]/.test(t)) cls = 'tk-t';
      prevWord = m[5] ? t : '';
      out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  // SQL (the SQL course): keywords in any letter case
  var SQL_KEYWORDS = new Set(('select from where and or not in is null like ilike glob between as on join inner left right full outer cross ' +
    'natural using group by having order asc desc limit offset fetch first next rows row only distinct all union intersect except with ' +
    'recursive insert into values update set delete create table view index unique primary key foreign references drop alter add column ' +
    'rename to if exists default check constraint case when then else end begin commit rollback savepoint release transaction ' +
    'trigger before after instead of for each execute function procedure returns return returning language declare conflict do nothing ' +
    'replace over partition window range unbounded preceding following current filter collate cascade restrict no action temp temporary ' +
    'explain query plan analyze generated always stored virtual identity serial lateral any some exists escape nulls interval cast ' +
    'grant revoke to vacuum pragma strict without rowid materialized abort ignore fail').split(' '));
  var SQL_LITERALS = new Set(['true', 'false', 'null', 'current_date', 'current_timestamp', 'current_time']);
  var SQL_TYPES = new Set(('integer int bigint smallint text varchar char numeric decimal real double precision float boolean bool date ' +
    'time timestamp timestamptz blob json jsonb uuid').split(' '));
  function highlightSql(src) {
    var re = /(--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:[^']|'')*'?)|("(?:[^"]|"")*"?)|(\$[A-Za-z_]*\$)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      var t = m[0], lw = t.toLowerCase(), cls = '';
      if (m[1]) cls = 'tk-c';
      else if (m[2]) cls = 'tk-s';
      else if (m[3]) cls = '';
      else if (m[4]) cls = 'tk-k';
      else if (m[5]) cls = 'tk-n';
      else if (SQL_LITERALS.has(lw)) cls = 'tk-l';
      else if (SQL_TYPES.has(lw)) cls = 'tk-t';
      else if (/^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 4))) cls = 'tk-f';
      else if (SQL_KEYWORDS.has(lw)) cls = 'tk-k';
      out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  // Kotlin (the Kotlin course). ${...} inside a string is coloured as code.
  var KT_KEYWORDS = new Set(('as break class continue do else for fun if in interface is object package return super this throw try typealias ' +
    'val var when while by catch constructor finally get import init set where abstract actual annotation companion crossinline data enum ' +
    'expect external final infix inline inner internal lateinit noinline open operator out override private protected public reified sealed ' +
    'suspend tailrec vararg value context').split(' '));
  var KT_SOFT = new Set('by get set where data value inner open out actual expect external final infix internal operator context init catch finally constructor annotation enum import'.split(' '));
  var KT_LITERALS = new Set(['true', 'false', 'null', 'it']);
  function highlightKotlin(src) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(\$*"""[\s\S]*?(?:"""+|$)|\$*"(?:[^"\\\n$]|\\.|\$\{[^{}\n]*(?:\{[^{}\n]*\}[^{}\n]*)*\}|\$)*"?|'(?:[^'\\\n]|\\.)+'?)|(@(?:[a-z]+:)?[A-Za-z_][\w.]*)|(\b0[xb][\da-fA-F_]+[uUL]*\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][-+]?\d+)?[uULfF]*\b)|(`[^`\n]+`|[A-Za-z_]\w*)/g;
    var out = '', last = 0, m, prev = '';
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      last = re.lastIndex;
      var t = m[0], cls = '';
      var after = src.slice(last, last + 24);
      if (m[2] && t.charAt(0) !== '$') {
        out += t.replace(/\$\{([^{}\n]*(?:\{[^{}\n]*\}[^{}\n]*)*)\}|\$[A-Za-z_]\w*|[^$]+|\$/g, function (part, code) {
          if (code !== undefined) return '<span class="tk-l">${</span>' + highlightKotlin(code) + '<span class="tk-l">}</span>';
          return '<span class="' + (/^\$\w/.test(part) ? 'tk-l' : 'tk-s') + '">' + esc(part) + '</span>';
        });
        prev = '';
        continue;
      }
      if (m[1]) cls = 'tk-c';
      else if (m[2]) cls = 'tk-s';
      else if (m[3]) cls = 'tk-b';
      else if (m[4]) cls = 'tk-n';
      else if (KT_LITERALS.has(t)) cls = 'tk-l';
      else if (KT_KEYWORDS.has(t) && src.charAt(m.index - 1) !== '.' &&
        !(KT_SOFT.has(t) && (/^\s*[.,:=)\]]|^\s*$/.test(after) || /^(val|var|fun)$/.test(prev)))) cls = 'tk-k';
      else if (/^(class|interface|object|typealias)$/.test(prev)) cls = 'tk-t';
      else if (prev === 'fun' || (/^\s*[({]/.test(after) && /^[a-z_`]/.test(t))) cls = 'tk-f';
      else if (/^[A-Z]/.test(t)) cls = 'tk-t';
      prev = m[5] ? t : '';
      out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
    }
    return out + esc(src.slice(last));
  }

  // Dart (the Dart course). $name and ${...} inside a string are coloured as code.
  var DT_KEYWORDS = new Set(('abstract as assert async await base break case catch class const continue covariant default deferred do dynamic else enum export extends ' +
    'extension external factory final finally for get if implements import in interface is late library mixin new on operator part required rethrow return sealed set ' +
    'static super switch sync this throw try typedef var void when while with yield').split(' '));
  var DT_SOFT = new Set('abstract async await base covariant deferred dynamic export extension external factory get implements import interface late library mixin on operator part required sealed set static sync typedef when yield type show hide of'.split(' '));
  var DT_LITERALS = new Set(['true', 'false', 'null']);
  function highlightDart(src) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(r'[^'\n]*'?|r"[^"\n]*"?|'''[\s\S]*?(?:'''|$)|"""[\s\S]*?(?:"""|$)|'(?:[^'\\\n$]|\\.|\$\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|\$)*'?|"(?:[^"\\\n$]|\\.|\$\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|\$)*"?)|(@[A-Za-z_][\w.]*)|(\b0[xX][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][-+]?\d+)?\b)|([A-Za-z_]\w*)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      last = re.lastIndex;
      var t = m[0], cls = '', after = src.slice(last, last + 24);
      if (m[2]) {
        out += /^r['"]/.test(t) ? '<span class="tk-s">' + esc(t) + '</span>' : t.replace(/\$\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}|\$[A-Za-z_]\w*|\\[\s\S]|[^$\\]+|\$/g, function (part, code) {
          if (code !== undefined) return '<span class="tk-l">${</span>' + highlightDart(code) + '<span class="tk-l">}</span>';
          return '<span class="' + (/^\$\w/.test(part) ? 'tk-l' : 'tk-s') + '">' + esc(part) + '</span>';
        });
        continue;
      }
      if (m[1]) cls = 'tk-c';
      else if (m[3]) cls = 'tk-b';
      else if (m[4]) cls = 'tk-n';
      else if (DT_LITERALS.has(t)) cls = 'tk-l';
      else if (DT_KEYWORDS.has(t) && !/^\??\.$/.test(src.slice(Math.max(0, m.index - 1), m.index)) && !(DT_SOFT.has(t) && /^\s*[.,:=);\]?]/.test(after) && !/^(async|sync|await)$/.test(t))) cls = 'tk-k';
      else if (/^[A-Z]/.test(t) || /^(int|double|num|bool)$/.test(t)) cls = 'tk-t';
      else if (/^\s*(?:<[^>()]*>)?\(/.test(after)) cls = 'tk-f';
      out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
    }
    return out + esc(src.slice(last));
  }

  // Swift (the Swift course). \(...) inside a string is coloured as code.
  var SW_KEYWORDS = new Set(('actor any as associatedtype async await borrowing break case catch class consume consuming continue convenience copy default defer deinit didSet discard do dynamic each else enum extension ' +
    'fallthrough fileprivate final for func get guard if import in indirect infix init inout internal is isolated lazy let macro mutating nonisolated nonmutating open operator optional override package postfix precedencegroup prefix ' +
    'private protocol public repeat required rethrows return self Self sending set some static struct subscript super switch throw throws try typealias unowned var weak where while willSet').split(' '));
  var SW_SOFT = new Set('actor any async borrowing consume consuming convenience copy didSet discard dynamic each final get indirect infix isolated lazy macro mutating nonmutating open optional package postfix prefix required sending set some unowned weak willSet'.split(' '));
  var SW_LITERALS = new Set(['true', 'false', 'nil']);
  function highlightSwift(src) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(#+"(?:[^"\n]|"(?!#))*(?:"#+)?|"""[\s\S]*?(?:"""|$)|"(?:[^"\\\n]|\\\((?:[^()\n]|\((?:[^()\n]|\([^()\n]*\))*\))*\)|\\.)*"?)|([@#][A-Za-z_][\w.]*|\$\d+|\$[a-z]\w*)|(\b0[xb][\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][-+]?\d+)?\b)|(`\w+`|[A-Za-z_]\w*)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      last = re.lastIndex;
      var t = m[0], cls = '', after = src.slice(last, last + 24), before = src.charAt(m.index - 1);
      if (m[2]) {
        out += /^#/.test(t) ? '<span class="tk-s">' + esc(t) + '</span>' : t.replace(/\\\(((?:[^()\n]|\((?:[^()\n]|\([^()\n]*\))*\))*)\)|\\[\s\S]|[^\\]+|\\/g, function (part, code) {
          if (code !== undefined) return '<span class="tk-l">\\(</span>' + highlightSwift(code) + '<span class="tk-l">)</span>';
          return '<span class="tk-s">' + esc(part) + '</span>';
        });
        continue;
      }
      if (m[1]) cls = 'tk-c';
      else if (m[3]) cls = 'tk-b';
      else if (m[4]) cls = 'tk-n';
      else if (SW_LITERALS.has(t)) cls = 'tk-l';
      else if (SW_KEYWORDS.has(t) && (before !== '.' || t === 'self') && !/^\s*:(?!:)/.test(t === 'default' || t === 'self' ? '' : after) && !(SW_SOFT.has(t) && /^\s*[.,=(+)]/.test(after) && !/^(unowned|any|some)$/.test(t))) cls = 'tk-k';
      else if (/^[A-Z]/.test(t)) cls = 'tk-t';
      else if (/^\s*(?:<[^>()]*>)?\(/.test(after) || (/^\s*\{/.test(after) && before === '.')) cls = 'tk-f';
      out += cls ? '<span class="' + cls + '">' + esc(t) + '</span>' : esc(t);
    }
    return out + esc(src.slice(last));
  }

  // Shell commands and YAML: only comments, quoted text and `key:` are coloured. Plain text stays plain.
  function highlightConfig(src, lang) {
    if (lang === 'text') return esc(src);
    var re = /((?:^|[ \t])#[^\n]*)|('[^'\n]*'|"[^"\n]*")|(^[ \t]*(?:- )?[\w.-]+(?=:(?:\s|$)))/gm, out = '', last = 0, m;
    while ((m = re.exec(src))) {
      if (m[3] && lang !== 'yaml') continue;
      out += esc(src.slice(last, m.index)) + '<span class="' + (m[1] ? 'tk-c' : m[2] ? 'tk-s' : 'tk-k') + '">' + esc(m[0]) + '</span>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  // the DevOps course: Dockerfile, HCL (OpenTofu), JSON, Nginx, unit files, PromQL, and console transcripts
  var OPS_RE = {
    dockerfile: /(^[ \t]*#[^\n]*)|("(?:[^"\\\n]|\\.)*")|(^[ \t]*(?:FROM|RUN|COPY|ADD|CMD|ENTRYPOINT|WORKDIR|USER|ENV|ARG|EXPOSE|HEALTHCHECK|LABEL|VOLUME|STOPSIGNAL|SHELL|ONBUILD)\b|\bAS\b)|(--[\w-]+)/gm,
    hcl: /((?:#|\/\/)[^\n]*)|("(?:[^"\\\n]|\\.)*")|(^[ \t]*[\w-]+(?=[ \t]*=(?!=))|^[ \t]*[\w]+(?=[ \t"\w-]*\{))|(\b(?:true|false|null|\d+)\b)/gm,
    css: /(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(--[\w-]+|[\w-]+(?=\s*:[^;{}]*[;}]))|(#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|rem|em|%|ch|vw|vh|fr|ms|s|deg|cqi)?\b|@[\w-]+)/gm,
    json: /(\u0000)|("(?:[^"\\\n]|\\.)*"(?!\s*:))|("(?:[^"\\\n]|\\.)*"(?=\s*:))|(\b(?:true|false|null|\d+(?:\.\d+)?)\b)/gm,
    nginx: /(#[^\n]*)|('[^'\n]*'|"[^"\n]*")|(^[ \t]*[a-z_]+(?=[ ;{])|(?<=[{;] )[a-z_]+(?= ))|(\$\w+)/gm,
    ini: /(^[ \t]*[#;][^\n]*)|("[^"\n]*")|(^[ \t]*[\w.-]+(?==)|^\[[^\]]+\])|(\u0000)/gm,
    promql: /(#[^\n]*)|("[^"\n]*")|(\b(?:sum|rate|irate|increase|avg|max|min|count|histogram_quantile|by|without|topk|absent|offset|and|or|unless|on|ignoring|group_left|predict_linear|avg_over_time|max_over_time|bool)\b)|(\[[^\]]+\]|\b\d+(?:\.\d+)?\b)/gm,
    // the Data Analytics course: spreadsheet formulas, DAX, Power Query's M and Tableau calculations
    formula: /(\u0000)|("(?:[^"\n]|"")*")|(\b[A-Z][A-Z0-9.]*(?=\())|(\b\d+(?:\.\d+)?%?(?![\w:]))/gm,
    dax: /((?:\/\/|--)[^\n]*)|("(?:[^"\n]|"")*")|(\b[A-Z][A-Z0-9.]+(?=\s*\()|\b(?:VAR|RETURN|DEFINE|MEASURE|EVALUATE|IN|ASC|DESC)\b)|(\[[^\]\n]+\]|\b\d+(?:\.\d+)?\b)/gm,
    m: /(\/\/[^\n]*)|("(?:[^"\n]|"")*")|(\b(?:let|in|each|if|then|else|try|otherwise|type|nullable|and|or|not|as|is|meta|error|null|true|false)\b)|(\b[A-Z]\w*\.[A-Z][\w.]*|#(?:date|datetime|duration|table)\b|\[[^\]\n]+\]|\b\d+(?:\.\d+)?\b)/gm,
    tableau: /(\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*')|(\b[A-Z][A-Z0-9_]+(?=\s*\()|\b(?:IF|THEN|ELSEIF|ELSE|END|CASE|WHEN|FIXED|INCLUDE|EXCLUDE|AND|OR|NOT|IN|NULL|TRUE|FALSE)\b)|(\[[^\]\n]+\]|\b\d+(?:\.\d+)?\b)/gm,
    console: /(^#[^\n]*)|(\u0000)|(^\$ [^\n]*)|(\u0001)/gm
  };
  function highlightOps(src, lang) {
    var re = new RegExp(OPS_RE[lang].source, 'gm'), out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index)) + '<span class="' + (m[1] ? 'tk-c' : m[2] ? 'tk-s' : m[3] ? 'tk-k' : 'tk-n') + '">' + esc(m[0]) + '</span>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  function defaultLang() { return (window.COURSE && window.COURSE.lang) || 'js'; }   // a course in two languages changes it
  function highlightAny(src, lang) {
    lang = lang || defaultLang();
    return lang === 'html' ? highlightHtml(src) : lang === 'python' ? highlightPython(src) : lang === 'sql' ? highlightSql(src) : lang === 'kotlin' ? highlightKotlin(src) : lang === 'dart' ? highlightDart(src) : lang === 'swift' ? highlightSwift(src) : /^(text|bash|yaml)$/.test(lang) ? highlightConfig(src, lang) : /^(dockerfile|hcl|json|nginx|ini|promql|console|formula|dax|m|tableau|css)$/.test(lang) ? highlightOps(src, lang) : highlight(src, lang === 'ts');
  }

  var LINE_H = 22, PAD_Y = 12;
  var PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  var CLOSERS = { ')': 1, ']': 1, '}': 1, '"': 1, "'": 1, '`': 1 };

  function createEditor(parent, opts) {
    opts = opts || {};
    var minLines = opts.minLines || 3;
    var maxLines = opts.maxLines || 18;
    var lang = opts.lang || defaultLang();
    var py = lang === 'python';
    var TAB = py || lang === 'kotlin' || lang === 'swift' || lang === 'nginx' ? '    ' : '  ';

    var root = document.createElement('div');
    root.className = 'editor';
    root.innerHTML =
      '<div class="ed-gutter" aria-hidden="true"><div class="ed-nums"></div></div>' +
      '<div class="ed-body">' +
      '<pre class="ed-hl" aria-hidden="true"></pre>' +
      '<textarea class="ed-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>' +
      '</div>';
    parent.appendChild(root);

    var gutter = root.querySelector('.ed-gutter');
    var nums = root.querySelector('.ed-nums');
    var hl = root.querySelector('.ed-hl');
    var ta = root.querySelector('.ed-ta');
    ta.setAttribute('aria-label', opts.label || 'Code editor');
    if (opts.readOnly) ta.readOnly = true;

    function refresh() {
      var value = ta.value;
      var count = value.split('\n').length;
      hl.innerHTML = highlightAny(value, lang) + ' ';
      var n = '';
      for (var i = 1; i <= count; i++) n += i + (i < count ? '\n' : '');
      nums.textContent = n;
      var lines = Math.max(minLines, Math.min(maxLines, count));
      root.style.height = lines * LINE_H + PAD_Y * 2 + 'px';
      syncScroll();
    }
    function syncScroll() {
      hl.scrollTop = ta.scrollTop;
      hl.scrollLeft = ta.scrollLeft;
      gutter.scrollTop = ta.scrollTop;
    }

    function insert(text) {
      ta.focus();
      var ok = false;
      try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
      if (!ok) {
        ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }

    function lineStart(pos) { return ta.value.lastIndexOf('\n', pos - 1) + 1; }

    function indentSelection(outdent) {
      var v = ta.value, s = ta.selectionStart, e = ta.selectionEnd;
      var from = lineStart(s);
      var endPos = e > s && v[e - 1] === '\n' ? e - 1 : e;
      var to = v.indexOf('\n', endPos);
      if (to === -1) to = v.length;
      var block = v.slice(from, to).split('\n');
      var changedFirst = 0, changedTotal = 0;
      block = block.map(function (line, i) {
        var next;
        if (outdent) {
          var m = (TAB.length === 4 ? /^( {1,4}|\t)/ : /^( {1,2}|\t)/).exec(line);
          next = m ? line.slice(m[0].length) : line;
        } else {
          next = TAB + line;
        }
        var diff = next.length - line.length;
        if (i === 0) changedFirst = diff;
        changedTotal += diff;
        return next;
      });
      ta.setSelectionRange(from, to);
      insert(block.join('\n'));
      ta.setSelectionRange(Math.max(from, s + changedFirst), e + changedTotal);
    }

    ta.addEventListener('keydown', function (ev) {
      if (opts.readOnly) return;
      var v = ta.value, s = ta.selectionStart, e = ta.selectionEnd;

      if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') {
        ev.preventDefault();
        if (opts.onRun) opts.onRun();
        return;
      }
      if (ev.key === 'Tab') {
        ev.preventDefault();
        if (ev.shiftKey || (s !== e && v.slice(s, e).indexOf('\n') !== -1)) indentSelection(ev.shiftKey);
        else insert(TAB);
        return;
      }
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

      if (ev.key === 'Enter') {
        var ls = lineStart(s);
        var indent = /^[ \t]*/.exec(v.slice(ls, s))[0];
        var before = v[s - 1], after = v[e];
        ev.preventDefault();
        if (py) {
          var lineText = v.slice(ls, s).replace(/#.*$/, '').replace(/\s+$/, '');
          if (/:$/.test(lineText)) insert('\n' + indent + TAB);
          else if (/^\s*(return|pass|break|continue|raise)\b/.test(lineText) && indent.length >= 4) insert('\n' + indent.slice(4));
          else if ((before === '[' || before === '(' || before === '{') && PAIRS[before] === after) {
            insert('\n' + indent + TAB + '\n' + indent);
            var p2 = s + 1 + indent.length + TAB.length;
            ta.setSelectionRange(p2, p2);
          } else insert('\n' + indent);
          return;
        }
        if ((before === '{' || before === '[' || before === '(') && PAIRS[before] === after) {
          insert('\n' + indent + '  \n' + indent);
          var pos = s + 1 + indent.length + 2;
          ta.setSelectionRange(pos, pos);
        } else if (before === '{' || before === '[' || before === '(') {
          insert('\n' + indent + '  ');
        } else {
          insert('\n' + indent);
        }
        return;
      }
      if (ev.key === 'Backspace' && s === e && PAIRS[v[s - 1]] && PAIRS[v[s - 1]] === v[s]) {
        ev.preventDefault();
        ta.setSelectionRange(s - 1, s + 1);
        insert('');
        return;
      }
      if (CLOSERS[ev.key] && s === e && v[s] === ev.key) {
        ev.preventDefault();
        ta.setSelectionRange(s + 1, s + 1);
        return;
      }
      if (PAIRS[ev.key]) {
        var prev = v[s - 1] || '', next = v[e] || '';
        var quote = ev.key === '"' || ev.key === "'" || ev.key === '`';
        if (py && ev.key === '`') return;
        var nextIsOk = next === '' || /[\s)\]};,.]/.test(next);
        if (s !== e) {
          ev.preventDefault();
          insert(ev.key + v.slice(s, e) + PAIRS[ev.key]);
          ta.setSelectionRange(s + 1, e + 1);
        } else if (nextIsOk && !(quote && /[\w$]/.test(prev) && !(py && /^[rRbBfFuU]$/.test(prev)))) {
          ev.preventDefault();
          insert(ev.key + PAIRS[ev.key]);
          ta.setSelectionRange(s + 1, s + 1);
        }
      }
    });

    ta.addEventListener('input', function () {
      refresh();
      if (opts.onChange) opts.onChange(ta.value);
    });
    ta.addEventListener('scroll', syncScroll);

    ta.value = opts.value || '';
    refresh();

    return {
      el: root,
      getValue: function () { return ta.value; },
      setValue: function (v) {
        ta.value = v;
        refresh();
        if (opts.onChange) opts.onChange(v);
      },
      focus: function () { ta.focus(); }
    };
  }

  window.createEditor = createEditor;
  window.highlightCode = highlightAny;
})();
