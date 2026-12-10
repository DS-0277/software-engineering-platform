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

  function highlight(src) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\[\s\S])*`?)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;
    var out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      var t = m[0], cls = '';
      if (m[1]) cls = 'tk-c';
      else if (m[2]) cls = 'tk-s';
      else if (m[3]) cls = 'tk-n';
      else if (KEYWORDS.has(t)) cls = 'tk-k';
      else if (LITERALS.has(t)) cls = 'tk-l';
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
  function highlightAny(src, lang) { return lang === 'html' ? highlightHtml(src) : highlight(src); }

  var LINE_H = 22, PAD_Y = 12;
  var PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  var CLOSERS = { ')': 1, ']': 1, '}': 1, '"': 1, "'": 1, '`': 1 };

  function createEditor(parent, opts) {
    opts = opts || {};
    var minLines = opts.minLines || 3;
    var maxLines = opts.maxLines || 18;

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
      hl.innerHTML = highlightAny(value, opts.lang) + ' ';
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
          var m = /^( {1,2}|\t)/.exec(line);
          next = m ? line.slice(m[0].length) : line;
        } else {
          next = '  ' + line;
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
        else insert('  ');
        return;
      }
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

      if (ev.key === 'Enter') {
        var ls = lineStart(s);
        var indent = /^[ \t]*/.exec(v.slice(ls, s))[0];
        var before = v[s - 1], after = v[e];
        ev.preventDefault();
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
        var nextIsOk = next === '' || /[\s)\]};,.]/.test(next);
        if (s !== e) {
          ev.preventDefault();
          insert(ev.key + v.slice(s, e) + PAIRS[ev.key]);
          ta.setSelectionRange(s + 1, e + 1);
        } else if (nextIsOk && !(quote && /[\w$]/.test(prev))) {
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
