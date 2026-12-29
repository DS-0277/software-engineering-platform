/*
 * app.js — the dashboard: chapters, lessons, exercises, projects, quizzes, saved progress.
 * Lesson content lives in the lessons/ folder (see README.md).
 */
(function () {
  'use strict';

  var LESSONS = window.LESSONS;
  var FINAL = window.FINAL_QUIZ;
  var main = document.getElementById('main');
  var sidebar = document.getElementById('sidebar');
  // window.COURSE (set in the course's index.html) says which course this is (readCourse adds it).
  // The JavaScript course sets nothing and gets these defaults.
  var COURSE = {
    lang: 'js',
    langLabel: 'JavaScript',
    logo: 'JS',
    name: 'JavaScript',
    subtitle: 'Complete course',
    title: 'JavaScript Complete Course',
    heroTitle: 'Learn JavaScript, from zero to advanced',
    storeKey: 'jsfundamentals.progress.v1',
    libraryHref: 'library/index.html',
    printHint: 'Use console.log(...) to see values.',
    playgroundLead: 'Try anything here. Experiments are the fastest way to learn.',
    playgroundStart: '// Welcome to the Playground!\n// Write any JavaScript you like, then press Run.\n// Tip: top-level await, setTimeout and fetch all work here.\n\nconst fruits = ["apple", "banana", "cherry"];\n\nfor (const fruit of fruits) {\n  console.log("I like " + fruit);\n}\n'
  };
  // a course that can be followed in two languages (languages.js); null everywhere else
  var LANGS = window.LANGUAGES || null;
  if (LANGS) LANGS.start();
  var IS_PY, ENGINE, CODE_LABEL;
  function readCourse() {
    Object.assign(COURSE, window.COURSE || {});
    IS_PY = COURSE.lang === 'python';
    // the language engine that needs a few seconds to start (Python, the TypeScript compiler); none for JavaScript
    ENGINE = LANGS ? LANGS.engine() : window.LANG_ENGINE || (IS_PY ? window.PY : null);
    CODE_LABEL = COURSE.codeLabel || 'JavaScript';
  }
  readCourse();
  var STORE_KEY = COURSE.storeKey;
  var TAB_NAME = { learn: 'Learn', practice: 'Practice', quiz: 'Quiz', project: 'Project' };

  /* ---------------------------------------------------------------- state */
  function freshState() { return { exercises: {}, quizzes: {}, drafts: {} }; }
  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORE_KEY));
      if (saved && typeof saved === 'object') {
        var s = freshState();
        s.exercises = saved.exercises || {};
        s.quizzes = saved.quizzes || {};
        s.drafts = saved.drafts || {};
        return s;
      }
    } catch (e) { /* no saved data */ }
    return freshState();
  }
  var state = loadState();
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage not available */ }
  }

  /* -------------------------------------------------------------- helpers */
  function h(tag, props, kids) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), v);
        else if (v !== false && v != null) node.setAttribute(k, v);
      });
    }
    (kids || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }
  // Link back to the 3D Code Library. If you borrowed this course's book there,
  // it becomes "Return Book": you go back to your seat and carry it to its shelf.
  function libraryLink() {
    var holding = null;
    try { holding = JSON.parse(localStorage.getItem('codelibrary.holding') || 'null'); } catch (e) { holding = null; }
    var href = holding ? COURSE.libraryHref + '?return=1' : COURSE.libraryHref;
    return h('a', {
      class: 'back-library' + (holding ? ' return-book' : ''), href: href,
      text: holding ? '↩ Return Book' : '← Code Library',
      title: holding ? 'Leave your seat and take this book back to its shelf in the Code Library' : 'Back to the Code Library',
      onclick: function (ev) {
        ev.preventDefault();
        document.body.classList.add('leaving');
        setTimeout(function () { window.location.href = href; }, 420);
      }
    });
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function passMark(total) { return Math.ceil(total * 0.7); }
  function quizPassed(id, total) {
    var q = state.quizzes[id];
    return !!q && q.best >= passMark(total);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () { legacyCopy(text); });
    } else {
      legacyCopy(text);
    }
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  /* ---------------------------------------------------- chapters & order */
  var byId = {};
  LESSONS.forEach(function (l) { byId[l.id] = l; });
  var CHAPTERS = (window.CHAPTERS || []).map(function (c) {
    return { id: c.id, title: c.title, summary: c.summary || '', lessons: c.lessons.map(function (id) { return byId[id]; }).filter(Boolean) };
  });
  (function addUnlisted() {
    var listed = {};
    CHAPTERS.forEach(function (c) { c.lessons.forEach(function (l) { listed[l.id] = true; }); });
    var extra = LESSONS.filter(function (l) { return !listed[l.id]; });
    if (extra.length) CHAPTERS.push({ id: 'more', title: 'More lessons', summary: '', lessons: extra });
  })();
  var ORDER = [];
  CHAPTERS.forEach(function (c, ci) {
    c.number = ci + 1;
    c.lessons.forEach(function (l, li) {
      l._chapter = c;
      l._label = (ci + 1) + '.' + (li + 1);
      ORDER.push(l);
    });
  });
  function findLesson(id) { return byId[id] || null; }

  /* -------------------------------------------------------------- progress */
  function tabsFor(l) {
    var t = ['learn'];
    if (l.exercises && l.exercises.length) t.push('practice');
    if (l.quiz && l.quiz.length) t.push('quiz');
    if (l.project) t.push('project');
    return t;
  }
  function lessonStats(l) {
    var exercises = l.exercises || [];
    var exDone = exercises.filter(function (e) { return state.exercises[e.id]; }).length;
    var hasQuiz = !!(l.quiz && l.quiz.length);
    var qDone = hasQuiz && quizPassed(l.id, l.quiz.length);
    var hasProject = !!l.project;
    var pDone = hasProject && !!state.exercises[l.project.id];
    var items = exercises.length + (hasQuiz ? 1 : 0) + (hasProject ? 1 : 0);
    var itemsDone = exDone + (qDone ? 1 : 0) + (pDone ? 1 : 0);
    return {
      exDone: exDone, exTotal: exercises.length, hasQuiz: hasQuiz, quizDone: qDone,
      hasProject: hasProject, projectDone: pDone, items: items, itemsDone: itemsDone,
      done: items > 0 && itemsDone === items
    };
  }
  function chapterStats(c) {
    var lessonsDone = 0, items = 0, itemsDone = 0;
    c.lessons.forEach(function (l) {
      var s = lessonStats(l);
      if (s.done) lessonsDone++;
      items += s.items;
      itemsDone += s.itemsDone;
    });
    return { lessonsDone: lessonsDone, lessons: c.lessons.length, items: items, itemsDone: itemsDone, pct: items ? Math.round((itemsDone / items) * 100) : 0 };
  }
  function finalDone() { return quizPassed('final', FINAL.questions.length); }
  function overall() {
    var total = 1, done = finalDone() ? 1 : 0;
    ORDER.forEach(function (l) {
      var s = lessonStats(l);
      total += s.items;
      done += s.itemsDone;
    });
    return { total: total, done: done, pct: Math.round((done / total) * 100) };
  }
  function nextStep() {
    for (var i = 0; i < ORDER.length; i++) {
      var l = ORDER[i], s = lessonStats(l);
      if (s.done) continue;
      var base = '#/lesson/' + l.id + '/';
      if (s.itemsDone === 0) return { href: base + 'learn', lesson: l };
      if (s.exDone < s.exTotal) return { href: base + 'practice', lesson: l };
      if (s.hasQuiz && !s.quizDone) return { href: base + 'quiz', lesson: l };
      return { href: base + 'project', lesson: l };
    }
    if (!finalDone()) return { href: '#/final', lesson: null };
    return null;
  }
  // what comes after a given tab of a lesson
  function afterLink(lesson, tab) {
    var seq = tabsFor(lesson), i = seq.indexOf(tab);
    if (i >= 0 && i < seq.length - 1) {
      var t = seq[i + 1];
      return { href: '#/lesson/' + lesson.id + '/' + t, label: 'Go to the ' + TAB_NAME[t].toLowerCase() + ' →' };
    }
    var nx = ORDER[ORDER.indexOf(lesson) + 1];
    if (nx) return { href: '#/lesson/' + nx.id + '/learn', label: 'Next lesson: ' + nx.title + ' →' };
    return { href: '#/final', label: 'Take the final exam →' };
  }

  /* ---------------------------------------------------------------- routes */
  function parseRoute() {
    var parts = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    if (parts[0] === 'lesson') return { page: 'lesson', id: parts[1], tab: parts[2] || 'learn' };
    if (parts[0] === 'final') return { page: 'final' };
    if (parts[0] === 'playground') return { page: 'playground' };
    return { page: 'home' };
  }
  var refreshTabs = null;
  function refreshChrome() {
    renderSidebar(parseRoute());
    if (refreshTabs) refreshTabs();
  }

  /* --------------------------------------------------------------- sidebar */
  var uiOpen = {};
  var filterText = '';

  function navLink(href, label, title, extra, active, done) {
    return h('a', { href: href, class: (active ? 'active ' : '') + (done ? 'done' : ''), 'data-title': title.toLowerCase() }, [
      h('span', { class: 'num', text: label }),
      h('span', { class: 'grow', text: title }),
      extra ? h('span', { class: 'small', text: extra }) : null
    ]);
  }
  function applyFilter() {
    var q = filterText.trim().toLowerCase();
    var any = false;
    sidebar.querySelectorAll('details.chap').forEach(function (det) {
      var shown = 0;
      det.querySelectorAll('a').forEach(function (a) {
        var ok = !q || a.getAttribute('data-title').indexOf(q) !== -1;
        a.hidden = !ok;
        if (ok) shown++;
      });
      det.hidden = q && !shown;
      if (q && shown) det.open = true;
      if (shown) any = true;
    });
    var none = sidebar.querySelector('.no-match');
    if (none) none.hidden = !(q && !any);
  }
  function renderSidebar(route) {
    var o = overall();
    var scrollTop = sidebar.scrollTop;
    sidebar.innerHTML = '';
    sidebar.appendChild(h('a', { class: 'brand', href: '#/' }, [
      h('div', { class: 'logo' + (COURSE.logoClass ? ' ' + COURSE.logoClass : IS_PY ? ' py' : ''), text: COURSE.logo }),
      h('div', null, [h('b', { text: COURSE.name }), h('span', { text: COURSE.subtitle })])
    ]));
    sidebar.appendChild(libraryLink());
    sidebar.appendChild(h('div', { class: 'side-progress' }, [
      h('div', { text: o.pct + '% complete (' + o.done + ' of ' + o.total + ' steps)' }),
      h('div', { class: 'bar' }, [h('i', { style: 'width:' + o.pct + '%' })])
    ]));
    if (LANGS) sidebar.appendChild(h('div', { class: 'side-lang' }, [h('span', { text: 'Code in' }), languageSwitch('Language of the code in this course')]));
    var search = h('input', { class: 'side-search', type: 'search', placeholder: 'Find a lesson…', 'aria-label': 'Find a lesson' });
    search.value = filterText;
    search.addEventListener('input', function () { filterText = search.value; applyFilter(); });
    sidebar.appendChild(search);

    var nav = h('nav', { class: 'nav' });
    nav.appendChild(navLink('#/', '⌂', 'Dashboard', '', route.page === 'home', false));
    nav.appendChild(h('div', { class: 'nav-label', text: 'Table of contents' }));
    CHAPTERS.forEach(function (c) {
      var cs = chapterStats(c);
      var current = route.page === 'lesson' && findLesson(route.id) && findLesson(route.id)._chapter === c;
      var open = uiOpen[c.id] !== undefined ? uiOpen[c.id] : (current || (route.page !== 'lesson' && c === CHAPTERS[0] && o.done === 0));
      var det = h('details', { class: 'chap' });
      det.open = !!open;
      det.addEventListener('toggle', function () { uiOpen[c.id] = det.open; });
      det.appendChild(h('summary', null, [
        h('span', { class: 'chap-title', text: c.number + '. ' + c.title }),
        h('span', { class: 'small', text: cs.lessonsDone + '/' + cs.lessons })
      ]));
      c.lessons.forEach(function (l) {
        var s = lessonStats(l);
        det.appendChild(navLink('#/lesson/' + l.id + '/learn', s.done ? '✓' : l._label, l.title, '',
          route.page === 'lesson' && route.id === l.id, s.done));
      });
      nav.appendChild(det);
    });
    nav.appendChild(h('div', { class: 'no-match', hidden: true, text: 'No lesson matches that.' }));
    nav.appendChild(h('div', { class: 'nav-label', text: 'More' }));
    nav.appendChild(navLink('#/final', finalDone() ? '✓' : '★', 'Final exam', '', route.page === 'final', finalDone()));
    nav.appendChild(navLink('#/playground', COURSE.playgroundIcon || '</>', COURSE.playgroundLabel || 'Playground', '', route.page === 'playground', false));
    sidebar.appendChild(nav);
    if (ENGINE && ENGINE.sidebarExtra) sidebar.appendChild(ENGINE.sidebarExtra());

    sidebar.appendChild(h('button', {
      class: 'reset-btn', type: 'button', text: 'Reset my progress',
      onclick: function () {
        if (confirm('Erase all your progress and saved code? This cannot be undone.')) {
          state = freshState();
          save();
          render();
        }
      }
    }));
    if (filterText) applyFilter();
    sidebar.scrollTop = scrollTop;
  }

  /* ---------------------------------------------------------- output panel */
  function renderOutput(out, res) {
    out.innerHTML = '';
    out.appendChild(h('div', { class: 'head', text: 'Output' }));
    if (!res.logs.length && !res.error) {
      out.appendChild(h('div', { class: 'empty', text: 'Your code ran, but nothing was printed. ' + COURSE.printHint }));
    }
    res.logs.forEach(function (l) {
      if (l.type === 'table') { out.appendChild(resultTable(l)); return; }
      var drawn = COURSE.renderLog && COURSE.renderLog(l);   // a course can draw some lines itself (the runs of an agent)
      if (drawn) { out.appendChild(drawn); return; }
      out.appendChild(h('div', { class: 'out-line' + (l.type === 'log' ? '' : ' ' + l.type), text: l.text === '' ? ' ' : l.text }));
    });
    if (res.error) out.appendChild(h('div', { class: 'out-error', text: res.error }));
  }
  COURSE.drawOutput = renderOutput;   // for a course's own playground
  // a result grid (the SQL course): { columns, rows, total }
  function resultTable(t) {
    var wrap = h('div', { class: 'result-grid' });
    var table = h('table');
    table.appendChild(h('thead', null, [h('tr', null, t.columns.map(function (c) { return h('th', { text: c }); }))]));
    var body = h('tbody');
    t.rows.forEach(function (r) {
      body.appendChild(h('tr', null, r.map(function (v) {
        if (v === null || v === undefined) return h('td', { class: 'null', text: 'NULL' });
        // long binary-float tails (25.990000000000002) are shown rounded to 12 significant digits
        var txt = typeof v === 'number' && !Number.isInteger(v) ? String(Number(v.toPrecision(12))) : String(v);
        return h('td', { class: typeof v === 'number' ? 'num' : null, text: txt });
      })));
    });
    table.appendChild(body);
    wrap.appendChild(table);
    var n = t.total != null ? t.total : t.rows.length;
    wrap.appendChild(h('div', { class: 'result-count', text: (n === 1 ? '1 row' : n + ' rows') + (n > t.rows.length ? ' (showing the first ' + t.rows.length + ')' : '') }));
    return wrap;
  }
  // extra toolbar buttons from the language engine (the SQL course's "Tables" panel)
  function engineExtras(ex, ctx) {
    return ENGINE && ENGINE.toolbarExtras ? ENGINE.toolbarExtras(ex, ctx) : { items: [], panel: null };
  }
  function emptyOutput(out, message) {
    out.innerHTML = '';
    out.appendChild(h('div', { class: 'head', text: 'Output' }));
    out.appendChild(h('div', { class: 'empty', text: message }));
  }

  /* ---------------------------------------------- browser preview (iframe) */
  var pvCounter = 0;
  function previewDoc(id, html, js, tests) {
    var boot = '(function(){var id=' + JSON.stringify(id) + ';var TESTS=' + (tests ? JSON.stringify(tests).replace(/<\//g, '<\\/') : 'null') + ';' +
      'function show(a){try{if(typeof a==="string")return a;if(typeof a==="object"&&a!==null)return JSON.stringify(a);return String(a);}catch(e){return String(a);}}' +
      'function send(type,args){try{parent.postMessage({jsfun:id,type:type,text:Array.prototype.map.call(args,show).join(" ")},"*");}catch(e){}}' +
      '["log","info","warn","error"].forEach(function(k){console[k]=function(){send(k==="info"?"log":k,arguments);};});' +
      'window.onerror=function(m){send("error",[m]);};' +
      'window.addEventListener("unhandledrejection",function(e){send("error",["Unhandled promise rejection: "+(e.reason&&e.reason.message||e.reason)]);});' +
      'try{localStorage.getItem("x");}catch(e){var mk=function(){var s={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(s,k)?s[k]:null;},setItem:function(k,v){s[k]=String(v);},removeItem:function(k){delete s[k];},clear:function(){s={};},key:function(i){return Object.keys(s)[i]||null;},get length(){return Object.keys(s).length;}};};Object.defineProperty(window,"localStorage",{value:mk(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:mk(),configurable:true});}' +
      'var results=[];function ae(m){var e=new Error(m);e.__assert=true;return e;}' +
      'function assert(c,m){if(!c)throw ae(m||"This check did not pass.");}' +
      'function assertEqual(a,b,m){if(JSON.stringify(a)!==JSON.stringify(b))throw ae((m?m+" ":"")+"Expected "+JSON.stringify(b)+" but got "+JSON.stringify(a)+".");}' +
      'function test(n,f){try{f();results.push({name:n,pass:true});}catch(e){results.push({name:n,pass:false,message:e&&e.__assert?e.message:((e&&e.name?e.name+": ":"")+(e&&e.message||e))});}}' +
      'window.addEventListener("load",function(){setTimeout(function(){' +
      'if(!TESTS){send("done",[]);return;}' +
      'try{new Function("test","assert","assertEqual","doc",TESTS)(test,assert,assertEqual,document);}catch(e){send("error",["Check error: "+e.message]);}' +
      'parent.postMessage({jsfun:id,type:"results",results:results},"*");' +
      '},0);});})();';
    var css = 'body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:12px;line-height:1.45;color:#1d2233}' +
      'button{font:inherit;padding:6px 12px;cursor:pointer}input,select,textarea{font:inherit;padding:5px 8px}';
    var safeJs = String(js).replace(/<\/script/gi, '<\\/script');
    return '<!doctype html><html><head><meta charset="utf-8"><style>' + css + '</style></head><body>' + html +
      '<script>' + boot + '</scr' + 'ipt><script>' + safeJs + '\n</scr' + 'ipt></body></html>';
  }
  function runPreview(host, html, js, tests) {
    // TypeScript: type-check the code and turn it into JavaScript first
    if (ENGINE && ENGINE.toJs) {
      return ENGINE.toJs(js).then(function (c) {
        if (c.error) { host.innerHTML = ''; return { logs: [], results: [], error: c.error, ranTests: false }; }
        return showPreview(host, html, c.js, tests);
      });
    }
    return showPreview(host, html, js, tests);
  }
  function showPreview(host, html, js, tests) {
    return new Promise(function (resolve) {
      var id = 'pv' + (++pvCounter);
      var logs = [], error = null, results = [], timer = null, done = false;
      host.innerHTML = '';
      var frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts allow-forms');   // allow-forms: so form submit events fire (React and Vue form exercises)
      frame.className = 'pv-frame';
      frame.title = 'Live preview';
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        window.removeEventListener('message', onMsg);
        resolve({ logs: logs, results: results, error: error, ranTests: !!tests });
      }
      function onMsg(e) {
        var d = e.data;
        if (!d || d.jsfun !== id) return;
        if (d.type === 'results') { results = d.results; finish(); }
        else if (d.type === 'done') finish();
        else if (d.type === 'error') { logs.push({ type: 'error', text: d.text }); error = error || d.text; }
        else logs.push({ type: d.type, text: d.text });
      }
      window.addEventListener('message', onMsg);
      timer = setTimeout(function () {
        error = error || 'The preview did not finish. Is there a loop that never ends?';
        finish();
      }, 4000);
      host.appendChild(frame);
      frame.srcdoc = previewDoc(id, html, js, tests);
    });
  }

  /* ------------------------------------- Python: typed input and run helper */
  // In the Python course, code that calls input() gets an "Input" box under
  // its editor. Each line typed there is one answer to one input() call.
  function inputBox(initial) {
    var ta = h('textarea', { class: 'input-box', rows: '2', spellcheck: 'false', 'aria-label': 'Typed input', placeholder: 'One answer per line, in order' });
    ta.value = initial || '';
    var wrap = h('div', { class: 'input-wrap' }, [h('div', { class: 'pv-label', text: (ENGINE && ENGINE.inputLabel) || 'Input (what you would type, one line per input() call)' }), ta]);
    wrap.hidden = true;
    return {
      el: wrap,
      sync: function (code) { wrap.hidden = !(IS_PY ? /\binput\s*\(/ : ENGINE && ENGINE.readsInput || /$^/).test(code); },
      lines: function () { return wrap.hidden || !ta.value ? [] : ta.value.replace(/\n$/, '').split('\n'); },
      set: function (v) { ta.value = v; }
    };
  }
  function runAny(code, tests, opts, out) {
    if (ENGINE && !ENGINE.isReady() && out) {
      emptyOutput(out, ENGINE.startingText || 'Starting Python… the first run takes a few seconds.');
    }
    return runCode(code, tests, opts);
  }

  /* ------------------------------------------------- examples (learn tab) */
  function staticCode(code, lang) {
    var wrap = h('div', { class: 'static-code' });
    var pre = h('pre');
    pre.innerHTML = window.highlightCode(code, lang);
    var btn = h('button', { class: 'btn small', type: 'button', text: 'Copy' });
    btn.addEventListener('click', function () {
      copyText(code);
      btn.textContent = 'Copied!';
      setTimeout(function () { btn.textContent = 'Copy'; }, 1200);
    });
    wrap.appendChild(pre);
    wrap.appendChild(btn);
    return wrap;
  }

  // one idea in two languages (ex.js holds the JavaScript version): a switch above the editor
  function renderTwoLanguages(ex) {
    var box = h('div', { class: 'two-langs' }), views = {}, bar = h('div', { class: 'lang-switch', role: 'group', 'aria-label': 'Language of this example' });
    var kinds = [[COURSE.langLabel, Object.assign({}, ex, { js: undefined })], ['JavaScript', { code: ex.js, lang: 'js', caption: ex.jsCaption || 'The same in JavaScript. You can edit this too:', engine: window.runJs }]];
    function show(i) {
      if (!views[i]) { views[i] = renderExample(kinds[i][1]); box.appendChild(views[i]); }
      kinds.forEach(function (k, n) { if (views[n]) views[n].hidden = n !== i; bar.children[n].setAttribute('aria-pressed', String(n === i)); });
    }
    kinds.forEach(function (k, i) { bar.appendChild(h('button', { type: 'button', text: k[0], onclick: function () { show(i); } })); });
    box.appendChild(bar);
    show(0);
    return box;
  }

  /* ---------------------------------------- a whole course in two languages */
  // the switch above every piece of code; it changes the language of the whole course
  function languageSwitch(label) {
    var bar = h('div', { class: 'lang-switch', role: 'group', 'aria-label': label });
    COURSE.languages.forEach(function (l) {
      bar.appendChild(h('button', { type: 'button', text: l.label, 'aria-pressed': String(l.id === LANGS.current()), onclick: function () { switchLanguage(l.id, bar); } }));
    });
    return bar;
  }
  function switchLanguage(id, bar) {
    if (id === LANGS.current()) return;
    var route = parseRoute(), inSidebar = sidebar.contains(bar);
    // keep the reader's place: the switch that was pressed, or the first card in view, stays where it is
    function marks() { return Array.prototype.slice.call(main.querySelectorAll(inSidebar ? '.card' : '.lang-switch')); }
    var before = marks();
    var mark = inSidebar ? before.filter(function (m) { return m.getBoundingClientRect().bottom > 0; })[0] : bar;
    var index = before.indexOf(mark), top = mark ? mark.getBoundingClientRect().top : 0;
    LANGS.choose(id);
    readCourse();
    if (ENGINE) ENGINE.preload();
    if (route.page === 'final' || (route.page === 'lesson' && route.tab === 'quiz')) renderSidebar(route);   // a quiz keeps its answers; its next question comes in the new language
    else {
      render(true);
      var after = marks()[index];
      if (after) window.scrollBy({ top: after.getBoundingClientRect().top - top, behavior: 'instant' });
    }
    var pressed = (inSidebar ? sidebar.querySelector('.lang-switch') : marks()[index]).querySelector('[aria-pressed=true]');
    pressed.focus({ preventScroll: true });
  }

  function renderExample(ex) {
    if (ex.kind && window.EXAMPLE_KINDS && window.EXAMPLE_KINDS[ex.kind]) return window.EXAMPLE_KINDS[ex.kind](ex);
    if (ex.js && window.runJs) return renderTwoLanguages(ex);
    var wrap = h('div', { class: 'example' });
    if (ex.preview) return renderPreviewExample(ex, wrap);
    if (ex.noRun) {
      wrap.appendChild(h('div', { class: 'try-label', text: ex.caption || 'Read this example (it needs a real project to run):' }));
      wrap.appendChild(staticCode(ex.code, ex.lang));
      return wrap;
    }
    if (LANGS) wrap.appendChild(languageSwitch('Language of the code in this course'));
    wrap.appendChild(h('div', { class: 'try-label', text: ex.caption || 'Try it. You can edit this code:' }));
    var out = h('div', { class: 'output' });
    var editor;
    var runBtn = h('button', { class: 'btn small run', type: 'button', text: '▶ Run' });
    var resetBtn = h('button', { class: 'btn small', type: 'button', text: 'Reset' });
    var inp = inputBox((ex.inputs || []).join('\n'));

    function run() {
      runBtn.disabled = true;
      (ex.engine ? ex.engine(editor.getValue(), '') : runAny(editor.getValue(), '', { inputs: inp.lines(), files: ex.files, db: ex.db, setup: ex.setup }, out)).then(function (res) {
        renderOutput(out, res);
        runBtn.disabled = false;
      });
    }
    editor = createEditor(wrap, { lang: ex.lang, value: ex.code, minLines: 2, maxLines: 16, onRun: run, label: 'Example code', onChange: function (v) { inp.sync(v); } });
    var extras = engineExtras(ex);
    inp.sync(ex.code);
    wrap.appendChild(inp.el);
    runBtn.addEventListener('click', run);
    resetBtn.addEventListener('click', function () {
      editor.setValue(ex.code);
      inp.set((ex.inputs || []).join('\n'));
      emptyOutput(out, 'Press Run to see the result here.');
    });
    wrap.appendChild(h('div', { class: 'toolbar' }, [
      runBtn, resetBtn].concat(extras.items, [h('span', { class: 'spacer' }), h('span', { class: 'kbd', text: 'Ctrl/Cmd + Enter to run' })
    ])));
    if (extras.panel) wrap.appendChild(extras.panel);
    emptyOutput(out, 'Press Run to see the result here.');
    wrap.appendChild(out);
    return wrap;
  }

  function renderPreviewExample(ex, wrap) {
    wrap.appendChild(h('div', { class: 'try-label', text: ex.caption || 'Try it. Edit the HTML or ' + CODE_LABEL + ', then press Run:' }));
    var htmlWrap = h('div'), jsWrap = h('div');
    wrap.appendChild(h('div', { class: 'pv-label', text: 'HTML' }));
    wrap.appendChild(htmlWrap);
    wrap.appendChild(h('div', { class: 'pv-label', text: CODE_LABEL }));
    wrap.appendChild(jsWrap);
    var host = h('div', { class: 'pv-host' });
    var out = h('div', { class: 'output' });
    var runBtn = h('button', { class: 'btn small run', type: 'button', text: '▶ Run' });
    var resetBtn = h('button', { class: 'btn small', type: 'button', text: 'Reset' });
    var htmlEd, jsEd;
    function run() {
      runBtn.disabled = true;
      runPreview(host, htmlEd.getValue(), jsEd.getValue(), '').then(function (res) {
        renderOutput(out, res);
        out.firstChild.textContent = 'Console';
        runBtn.disabled = false;
      });
    }
    htmlEd = createEditor(htmlWrap, { value: ex.html || '', lang: 'html', minLines: 3, maxLines: 12, onRun: run, label: 'HTML' });
    jsEd = createEditor(jsWrap, { value: ex.code || '', minLines: 3, maxLines: 16, onRun: run, label: CODE_LABEL });
    runBtn.addEventListener('click', run);
    resetBtn.addEventListener('click', function () {
      htmlEd.setValue(ex.html || '');
      jsEd.setValue(ex.code || '');
      host.innerHTML = '';
      emptyOutput(out, 'Press Run to see the page above and any console messages here.');
    });
    wrap.appendChild(h('div', { class: 'toolbar' }, [
      runBtn, resetBtn, h('span', { class: 'spacer' }), h('span', { class: 'kbd', text: 'Ctrl/Cmd + Enter to run' })
    ]));
    wrap.appendChild(host);
    emptyOutput(out, 'Press Run to see the page above and any console messages here.');
    wrap.appendChild(out);
    return wrap;
  }

  /* ------------------------------------------- exercises and project tasks */
  function renderExercise(ex, index, ctx, opts) {
    opts = opts || {};
    if (ex.kind && window.EXERCISE_KINDS && window.EXERCISE_KINDS[ex.kind]) return renderKind(ex, index, ctx, opts);
    var draftKey = LANGS ? LANGS.draftKey(ex.id) : ex.id;
    if (LANGS) ex = Object.assign({}, ex);   // this card stays in its language, also while a run is still going
    var isDom = ex.kind === 'dom';
    var done = !!state.exercises[ex.id];
    var card = h('section', { class: 'card ex' + (done ? ' done' : '') });
    var badge = h('span', { class: 'badge', text: done ? '✓' : (opts.project ? '★' : String(index + 1)) });
    var status = h('span', { class: 'status', text: done ? 'Completed' : '' });
    card.appendChild(h('div', { class: 'ex-head' }, [badge, h('h2', { text: ex.title }), status]));
    card.appendChild(h('div', { class: 'prose', html: ex.instructions }));

    var out = h('div', { class: 'output' });
    var host = isDom ? h('div', { class: 'pv-host' }) : null;
    var editor;
    var timer = null;
    var runBtn = h('button', { class: 'btn small run', type: 'button', text: '▶ Run' });
    var checkBtn = h('button', { class: 'btn small check', type: 'button', text: '✓ Check my answer' });
    var hintBtn = h('button', { class: 'btn small', type: 'button', text: 'Hint' });
    var solBtn = h('button', { class: 'btn small', type: 'button', text: 'Show solution' });
    var resetBtn = h('button', { class: 'btn small', type: 'button', text: 'Reset' });

    if (isDom) {
      card.appendChild(h('div', { class: 'pv-label', text: 'HTML (the page you are working with)' }));
      var htmlWrap = h('div');
      card.appendChild(htmlWrap);
      createEditor(htmlWrap, { value: ex.html, lang: 'html', minLines: 3, maxLines: 12, readOnly: true, label: 'HTML' });
      card.appendChild(h('div', { class: 'pv-label', text: 'Your ' + CODE_LABEL }));
    }

    if (LANGS) card.appendChild(languageSwitch('Language of the code in this course'));
    var draft = state.drafts[draftKey];
    var edWrap = h('div');
    card.appendChild(edWrap);
    var inp = inputBox((ex.inputs || []).join('\n'));
    editor = createEditor(edWrap, {
      value: draft != null ? draft : ex.starter,
      minLines: opts.project ? 10 : 6,
      maxLines: 26,
      label: 'Your code for ' + ex.title,
      onRun: function () { run(false); },
      onChange: function (v) {
        inp.sync(v);
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (v === ex.starter) delete state.drafts[draftKey]; else state.drafts[draftKey] = v;
          save();
        }, 400);
      }
    });
    inp.sync(editor.getValue());
    card.appendChild(inp.el);
    var extras = engineExtras(ex);
    card.appendChild(h('div', { class: 'toolbar' }, [
      runBtn, checkBtn].concat(extras.items, [h('span', { class: 'spacer' }), hintBtn, solBtn, resetBtn
    ])));
    if (extras.panel) card.appendChild(extras.panel);
    if (host) card.appendChild(host);
    var emptyMsg = isDom
      ? 'Press Run to see your page, or Check my answer to test it.'
      : 'Press Run to see what your code prints, or Check my answer to test it.';
    emptyOutput(out, emptyMsg);
    card.appendChild(out);

    var hintBox = h('div', { class: 'hint-box', html: '<b>Hint:</b> ' });
    hintBox.appendChild(h('span', { text: ex.hint || 'Re-read the instructions above, one step at a time.' }));
    hintBox.hidden = true;
    var solBox = h('div', { class: 'solution-box' });
    solBox.hidden = true;
    card.appendChild(hintBox);
    card.appendChild(solBox);

    function setBusy(b) { runBtn.disabled = b; checkBtn.disabled = b; }

    function markDone() {
      if (state.exercises[ex.id]) return;
      state.exercises[ex.id] = true;
      save();
      card.classList.add('done');
      badge.textContent = '✓';
      status.textContent = 'Completed';
      refreshChrome();
    }

    function run(withTests) {
      setBusy(true);
      var p = isDom
        ? runPreview(host, ex.html, editor.getValue(), withTests ? ex.tests : '')
        : runAny(editor.getValue(), withTests ? ex.tests : '', { inputs: withTests && ex.inputs ? ex.inputs : inp.lines(), files: ex.files, db: ex.db, setup: ex.setup }, out);
      p.then(function (res) {
        renderOutput(out, res);
        if (isDom) out.firstChild.textContent = 'Console';
        if (withTests) showChecks(res);
        else if (!res.error) out.appendChild(h('div', { class: 'empty', style: 'margin-top:8px', text: 'This was a test run. Press "Check my answer" to see if it is correct.' }));
        setBusy(false);
      });
    }

    function showChecks(res) {
      if (res.results && res.results.length) {
        var list = h('div', { class: 'checks' });
        res.results.forEach(function (r) {
          list.appendChild(h('div', { class: 'check ' + (r.pass ? 'pass' : 'fail') }, [
            h('span', { class: 'ico', text: r.pass ? '✓' : '✕' }),
            h('span', null, [r.name, r.message ? h('span', { class: 'msg', text: r.message }) : null])
          ]));
        });
        out.appendChild(list);
      }
      var passed = res.results.filter(function (r) { return r.pass; }).length;
      var total = res.results.length;
      if (res.error) {
        out.appendChild(h('div', { class: 'banner no', text: 'Your code has an error. Fix it, then press Check again.' }));
      } else if (total && passed === total) {
        markDone();
        var banner = h('div', { class: 'banner ok' }, ['✓ All ' + total + ' checks passed. Great work!  ']);
        var next = ctx.cards[index + 1];
        var target = ctx.after;
        var link = h('a', {
          href: next ? '#' : target.href, text: next ? 'Next exercise ↓' : target.label,
          onclick: function (e) {
            if (next) { e.preventDefault(); next.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
          }
        });
        banner.appendChild(link);
        out.appendChild(banner);
      } else {
        out.appendChild(h('div', { class: 'banner no', text: passed + ' of ' + total + ' checks passed. Read the red notes above and try again. You can do it!' }));
      }
    }

    runBtn.addEventListener('click', function () { run(false); });
    checkBtn.addEventListener('click', function () { run(true); });
    hintBtn.addEventListener('click', function () {
      hintBox.hidden = !hintBox.hidden;
      hintBtn.textContent = hintBox.hidden ? 'Hint' : 'Hide hint';
    });
    resetBtn.addEventListener('click', function () {
      if (editor.getValue() === ex.starter || confirm('Put the starting code back? Your current code will be replaced.')) {
        editor.setValue(ex.starter);
        if (host) host.innerHTML = '';
        emptyOutput(out, emptyMsg);
      }
    });
    solBtn.addEventListener('click', function () {
      if (!solBox.hidden) {
        solBox.hidden = true;
        solBtn.textContent = 'Show solution';
        return;
      }
      if (!confirm('Peek at the solution? You learn more by trying first (the hint can help).')) return;
      solBox.innerHTML = '';
      var pre = h('pre');
      pre.innerHTML = window.highlightCode(ex.solution);
      solBox.appendChild(pre);
      solBox.appendChild(h('button', {
        class: 'btn small', type: 'button', text: 'Copy it into my editor',
        onclick: function () { editor.setValue(ex.solution); }
      }));
      solBox.hidden = false;
      solBtn.textContent = 'Hide solution';
    });

    return card;
  }

  // exercises that are not code (design canvases, simulations, estimates...): drawn by window.EXERCISE_KINDS
  function renderKind(ex, index, ctx, opts) {
    var done = !!state.exercises[ex.id];
    var card = h('section', { class: 'card ex kind-' + ex.kind + (done ? ' done' : '') });
    var badge = h('span', { class: 'badge', text: done ? '✓' : (opts.project ? '★' : String(index + 1)) });
    var status = h('span', { class: 'status', text: done ? 'Completed' : '' });
    card.appendChild(h('div', { class: 'ex-head' }, [badge, h('h2', { text: ex.title }), status]));
    if (ex.instructions) card.appendChild(h('div', { class: 'prose', html: ex.instructions }));
    var body = h('div', { class: 'kind-body' });
    card.appendChild(body);
    var timers = {};
    function setDraftOf(id, v) {
      clearTimeout(timers[id]);
      timers[id] = setTimeout(function () {
        if (v == null) delete state.drafts[id]; else state.drafts[id] = v;
        save();
      }, 300);
    }
    var ui = {
      isDone: function () { return !!state.exercises[ex.id]; },
      markDone: function () {
        if (state.exercises[ex.id]) return;
        state.exercises[ex.id] = true;
        save();
        card.classList.add('done');
        badge.textContent = '✓';
        status.textContent = 'Completed';
        refreshChrome();
      },
      draft: function () { return state.drafts[ex.id]; },
      setDraft: function (v) { setDraftOf(ex.id, v); },
      draftOf: function (id) { return state.drafts[id]; },
      setDraftOf: setDraftOf,
      stateOf: function (id) { return !!state.exercises[id]; },
      markIdDone: function (id) { if (!state.exercises[id]) { state.exercises[id] = true; save(); refreshChrome(); } },
      successLink: function () {
        var next = ctx.cards[index + 1];
        var target = ctx.after;
        return h('a', {
          href: next ? '#' : target.href, text: next ? 'Next exercise ↓' : target.label,
          onclick: function (e) { if (next) { e.preventDefault(); next.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
        });
      }
    };
    try { window.EXERCISE_KINDS[ex.kind](ex, body, ui); }
    catch (err) { body.appendChild(h('div', { class: 'empty', text: 'This exercise could not be shown: ' + err.message })); }
    return card;
  }

  // a browser project that is judged by the learner (no automatic checks)
  function renderSelfCheck(project, lesson) {
    var done = !!state.exercises[project.id];
    var card = h('section', { class: 'card ex' + (done ? ' done' : '') });
    var badge = h('span', { class: 'badge', text: done ? '✓' : '★' });
    var status = h('span', { class: 'status', text: done ? 'Completed' : '' });
    card.appendChild(h('div', { class: 'ex-head' }, [badge, h('h2', { text: project.title }), status]));
    card.appendChild(h('div', { class: 'prose', html: project.instructions }));

    var htmlWrap = h('div'), jsWrap = h('div');
    card.appendChild(h('div', { class: 'pv-label', text: 'HTML' }));
    card.appendChild(htmlWrap);
    card.appendChild(h('div', { class: 'pv-label', text: CODE_LABEL }));
    card.appendChild(jsWrap);
    var host = h('div', { class: 'pv-host' });
    var out = h('div', { class: 'output' });
    var runBtn = h('button', { class: 'btn small run', type: 'button', text: '▶ Run' });
    var resetBtn = h('button', { class: 'btn small', type: 'button', text: 'Reset' });
    var timerH = null, timerJ = null;
    var htmlEd, jsEd;
    function persist() {
      state.drafts[project.id + ':html'] = htmlEd.getValue();
      state.drafts[project.id] = jsEd.getValue();
      save();
    }
    function run() {
      runBtn.disabled = true;
      runPreview(host, htmlEd.getValue(), jsEd.getValue(), '').then(function (res) {
        renderOutput(out, res);
        out.firstChild.textContent = 'Console';
        runBtn.disabled = false;
      });
    }
    htmlEd = createEditor(htmlWrap, {
      value: state.drafts[project.id + ':html'] != null ? state.drafts[project.id + ':html'] : project.html,
      lang: 'html', minLines: 5, maxLines: 18, onRun: run, label: 'HTML',
      onChange: function () { clearTimeout(timerH); timerH = setTimeout(persist, 400); }
    });
    jsEd = createEditor(jsWrap, {
      value: state.drafts[project.id] != null ? state.drafts[project.id] : project.starter,
      minLines: 8, maxLines: 26, onRun: run, label: CODE_LABEL,
      onChange: function () { clearTimeout(timerJ); timerJ = setTimeout(persist, 400); }
    });
    runBtn.addEventListener('click', run);
    resetBtn.addEventListener('click', function () {
      if (confirm('Put the starting code back? Your current code will be replaced.')) {
        htmlEd.setValue(project.html);
        jsEd.setValue(project.starter);
        host.innerHTML = '';
        emptyOutput(out, 'Press Run to see your page above and console messages here.');
      }
    });
    var solBtn = project.solution ? h('button', { class: 'btn small', type: 'button', text: 'Show a sample solution' }) : null;
    var solBox = h('div', { class: 'solution-box' });
    solBox.hidden = true;
    if (solBtn) {
      solBtn.addEventListener('click', function () {
        if (!solBox.hidden) { solBox.hidden = true; solBtn.textContent = 'Show a sample solution'; return; }
        if (!confirm('Peek at a sample solution? You learn more by trying first.')) return;
        solBox.innerHTML = '';
        var pre = h('pre');
        pre.innerHTML = window.highlightCode(project.solution);
        solBox.appendChild(pre);
        solBox.appendChild(h('button', {
          class: 'btn small', type: 'button', text: 'Copy it into my editor',
          onclick: function () { jsEd.setValue(project.solution); }
        }));
        solBox.hidden = false;
        solBtn.textContent = 'Hide sample solution';
      });
    }
    card.appendChild(h('div', { class: 'toolbar' }, [
      runBtn, resetBtn, h('span', { class: 'spacer' }), solBtn, h('span', { class: 'kbd', text: 'Ctrl/Cmd + Enter to run' })
    ]));
    card.appendChild(solBox);
    card.appendChild(host);
    emptyOutput(out, 'Press Run to see your page above and console messages here.');
    card.appendChild(out);

    var list = h('div', { class: 'checklist' });
    list.appendChild(h('div', { class: 'cl-title', text: 'Check your own work. Tick each item when your page does it:' }));
    var boxes = [];
    project.checklist.forEach(function (item, i) {
      var cb = h('input', { type: 'checkbox', id: project.id + '-cl-' + i });
      if (done) cb.checked = true;
      boxes.push(cb);
      list.appendChild(h('label', { class: 'cl-item', for: project.id + '-cl-' + i }, [cb, h('span', { text: item })]));
    });
    var finish = h('button', { class: 'btn success', type: 'button', text: 'I finished this project' });
    var msg = h('span', { class: 'cl-msg' });
    finish.addEventListener('click', function () {
      var all = boxes.every(function (b) { return b.checked; });
      if (!all) { msg.textContent = 'Tick every item first. Run your page and test each one.'; return; }
      state.exercises[project.id] = true;
      save();
      card.classList.add('done');
      badge.textContent = '✓';
      status.textContent = 'Completed';
      msg.textContent = 'Well done!';
      refreshChrome();
    });
    list.appendChild(h('div', { class: 'btn-row', style: 'margin-top:12px' }, [finish, msg]));
    card.appendChild(list);
    return card;
  }

  /* ------------------------------------------------------------------ quiz */
  function renderQuiz(box, quizId, questions, extras) {
    var n = questions.length;
    var missed = [];   // the questions answered wrong, for the report by chapter

    function show(i, score) {
      if (i === 0) missed = [];
      box.innerHTML = '';
      var q = questions[i];
      var card = h('section', { class: 'card' });
      var best = state.quizzes[quizId];
      if (i === 0 && best) card.appendChild(h('div', { class: 'best', text: 'Your best score so far: ' + best.best + ' / ' + n }));
      card.appendChild(h('div', { class: 'q-count', text: 'Question ' + (i + 1) + ' of ' + n }));
      card.appendChild(h('p', { class: 'q-text', html: q.q }));

      var opts = h('div', { class: 'opts' });
      var buttons = [];
      var answered = false;
      var feedback = h('div');

      q.options.forEach(function (text, k) {
        var b = h('button', { class: 'opt', type: 'button' }, [
          h('span', { class: 'letter', text: 'ABCDEF'.charAt(k) }),
          // an answer is plain text, unless it is marked up as code
          h('span', /<code>|<br>|&(lt|gt|amp);/.test(text) ? { html: text } : { text: text })
        ]);
        b.addEventListener('click', function () { choose(k); });
        buttons.push(b);
        opts.appendChild(b);
      });
      card.appendChild(opts);
      card.appendChild(feedback);
      box.appendChild(card);

      function choose(k) {
        if (answered) return;
        answered = true;
        var correct = k === q.answer;
        if (correct) score++; else missed.push(q);
        buttons.forEach(function (b, idx) {
          b.disabled = true;
          if (idx === q.answer) b.classList.add('right');
          else if (idx === k) b.classList.add('wrong');
        });
        feedback.appendChild(h('div', { class: 'explain ' + (correct ? 'ok' : 'no'), html: '<b>' + (correct ? 'Correct!' : 'Not quite.') + '</b> ' + (q.explain || '') }));
        var last = i === n - 1;
        feedback.appendChild(h('div', { class: 'btn-row', style: 'margin-top:14px' }, [
          h('button', {
            class: 'btn primary', type: 'button', text: last ? 'See my score →' : 'Next question →',
            onclick: function () { if (last) finish(score); else show(i + 1, score); }
          })
        ]));
      }
    }

    function finish(score) {
      var prev = state.quizzes[quizId];
      state.quizzes[quizId] = { best: Math.max(prev ? prev.best : 0, score) };
      save();
      refreshChrome();
      var passed = score >= passMark(n);
      box.innerHTML = '';
      var card = h('section', { class: 'card' });
      card.appendChild(h('div', { class: 'q-count', text: 'Quiz finished' }));
      card.appendChild(h('div', { class: 'score-big', text: score + ' / ' + n }));
      card.appendChild(h('p', {
        text: passed
          ? (score === n ? 'Perfect score! Excellent work.' : 'Nicely done. You passed this quiz.')
          : 'Almost there! You need ' + passMark(n) + ' correct to pass. Look back at the lesson, then try again.'
      }));
      var row = h('div', { class: 'btn-row' }, [
        h('button', { class: 'btn' + (passed ? '' : ' primary'), type: 'button', text: 'Try again', onclick: function () { show(0, 0); } })
      ]);
      if (extras && extras.review && !passed) row.appendChild(h('a', { class: 'btn', href: extras.review, text: 'Review the lesson' }));
      if (extras && extras.next && passed) row.appendChild(h('a', { class: 'btn primary', href: extras.next.href, text: extras.next.label }));
      card.appendChild(row);
      box.appendChild(card);
      if (COURSE.chapterReport && questions[0].chapter) box.appendChild(chapterReport());
    }

    // the exam shows which chapters are worth another look
    function chapterReport() {
      var card = h('section', { class: 'card' }), list = h('div', { class: 'chapter-report' });
      card.appendChild(h('h2', { text: 'Your result by chapter' }));
      (window.CHAPTERS || []).forEach(function (c, i) {
        var all = questions.filter(function (q) { return q.chapter === i + 1; }).length, bad = missed.filter(function (q) { return q.chapter === i + 1; }).length;
        if (!all) return;
        list.appendChild(h('a', { class: bad * 2 >= all ? 'weak' : bad ? 'some' : 'good', href: '#/lesson/' + c.lessons[0] }, [
          h('span', { text: (i + 1) + '. ' + c.title }), h('b', { text: (all - bad) + ' of ' + all })
        ]));
      });
      card.appendChild(h('p', { text: missed.length ? 'The coloured edge shows where points were lost: red chapters first, then yellow ones. Click one to go there.' : 'Every chapter is solid.' }));
      card.appendChild(list);
      return card;
    }

    show(0, 0);
  }

  /* --------------------------------------------------- pictures & widgets */
  function visualsAfter(lesson, section) {
    var list = (window.VIS && window.VIS.list) || [];
    var sections = lesson.sections;
    return list.filter(function (v) {
      if (v.lesson !== lesson.id) return false;
      var target = null;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].heading.indexOf(v.after) === 0) { target = sections[i]; break; }
      }
      if (!target) target = sections[sections.length - 1];
      return target === section;
    });
  }

  function renderVisual(v) {
    var isWidget = v.kind === 'widget';
    var card = h('section', { class: 'card visual ' + (isWidget ? 'is-widget' : 'is-diagram') });
    card.appendChild(h('div', { class: 'v-tag', text: isWidget ? 'Try it yourself' : 'Picture' }));
    card.appendChild(h('h2', { text: v.title }));
    if (v.intro) card.appendChild(h('div', { class: 'prose', html: v.intro }));
    var host = h('div', { class: 'v-host' });
    card.appendChild(host);
    try {
      if (isWidget) {
        window.VIS.widgets[v.name](host);
      } else {
        host.innerHTML = window.VIS.diagrams[v.name]();
      }
    } catch (err) {
      host.appendChild(h('div', { class: 'empty', text: 'This picture could not be shown: ' + err.message }));
    }
    if (v.caption) card.appendChild(h('p', { class: 'v-caption', html: v.caption }));
    return card;
  }

  /* ----------------------------------------------------------- lesson page */
  function renderLesson(page, lesson, tab) {
    var idx = ORDER.indexOf(lesson);
    var prev = ORDER[idx - 1];
    var seq = tabsFor(lesson);
    if (seq.indexOf(tab) === -1) tab = 'learn';

    page.appendChild(h('div', { class: 'eyebrow', text: 'Chapter ' + lesson._chapter.number + ': ' + lesson._chapter.title + '  ·  Lesson ' + lesson._label }));
    page.appendChild(h('h1', { text: lesson.title }));
    page.appendChild(h('p', { class: 'lead', text: lesson.summary }));

    var tabsHolder = h('div');
    page.appendChild(tabsHolder);
    refreshTabs = function () {
      var s = lessonStats(lesson);
      var q = state.quizzes[lesson.id];
      var base = '#/lesson/' + lesson.id + '/';
      var tabs = h('div', { class: 'tabs' });
      seq.forEach(function (key, i) {
        var pill = '', ok = false;
        if (key === 'practice') { pill = s.exDone + '/' + s.exTotal; ok = s.exDone === s.exTotal; }
        if (key === 'quiz') { pill = q ? q.best + '/' + lesson.quiz.length : ''; ok = s.quizDone; }
        if (key === 'project') { pill = s.projectDone ? '✓' : ''; ok = s.projectDone; }
        tabs.appendChild(h('a', { class: 'tab' + (tab === key ? ' active' : ''), href: base + key }, [
          (i + 1) + '. ' + TAB_NAME[key], pill ? h('span', { class: 'pill' + (ok ? ' ok' : ''), text: pill }) : null
        ]));
      });
      tabsHolder.innerHTML = '';
      tabsHolder.appendChild(tabs);
    };
    refreshTabs();

    var body = h('div');
    page.appendChild(body);
    var after = afterLink(lesson, tab);

    if (tab === 'learn') {
      lesson.sections.forEach(function (s) {
        var card = h('section', { class: 'card' });
        card.appendChild(h('h2', { text: s.heading }));
        card.appendChild(h('div', { class: 'prose', html: s.html }));
        (s.examples || []).forEach(function (ex) { card.appendChild(renderExample(ex)); });
        if (s.tip) card.appendChild(h('div', { class: 'callout', html: '<b>Tip:</b> ' + s.tip }));
        body.appendChild(card);
        visualsAfter(lesson, s).forEach(function (v) { body.appendChild(renderVisual(v)); });
      });
      if (lesson.mistakes && lesson.mistakes.length) {
        var mk = h('section', { class: 'card mistakes' });
        mk.appendChild(h('h2', { text: 'Common mistakes' }));
        var mul = h('ul');
        lesson.mistakes.forEach(function (t) { mul.appendChild(h('li', { html: t })); });
        mk.appendChild(mul);
        body.appendChild(mk);
      }
      if (lesson.recap && lesson.recap.length) {
        var rc = h('section', { class: 'card recap' });
        rc.appendChild(h('h2', { text: 'Key takeaways' }));
        var rul = h('ul');
        lesson.recap.forEach(function (t) { rul.appendChild(h('li', { html: t })); });
        rc.appendChild(rul);
        body.appendChild(rc);
      }
      body.appendChild(h('div', { class: 'nav-foot' }, [
        prev ? h('a', { class: 'btn', href: '#/lesson/' + prev.id + '/learn', text: '← ' + prev.title }) : h('span'),
        h('a', { class: 'btn primary', href: after.href, text: after.label.replace('Go to the practice', 'Practice what you learned').replace('Go to the quiz', 'Take the quiz') })
      ]));
    }

    if (tab === 'practice') {
      body.appendChild(h('div', { class: 'card' }, [
        h('div', { class: 'prose', html: COURSE.practiceIntro || '<p><b>How this works:</b> write your code in the editor. Press <b>Run</b> to see what it prints. Press <b>Check my answer</b> to test it. If something fails, the red notes tell you what to fix. Your code is saved automatically.</p>' })
      ]));
      var ctx = { lesson: lesson, cards: [], after: after };
      lesson.exercises.forEach(function (ex, i) {
        var card = renderExercise(ex, i, ctx);
        ctx.cards.push(card);
        body.appendChild(card);
      });
      body.appendChild(h('div', { class: 'nav-foot' }, [
        h('a', { class: 'btn', href: '#/lesson/' + lesson.id + '/learn', text: '← Back to the lesson' }),
        h('a', { class: 'btn primary', href: after.href, text: after.label })
      ]));
    }

    if (tab === 'quiz') {
      renderQuiz(body, lesson.id, lesson.quiz, { review: '#/lesson/' + lesson.id + '/learn', next: after });
    }

    if (tab === 'project') {
      var p = lesson.project;
      body.appendChild(h('div', { class: 'card project-intro' }, [
        h('div', { class: 'prose', html: COURSE.projectIntro || '<p><b>Project time!</b> Now you put the lesson to work in a small real program. It is bigger than an exercise, so take it one piece at a time. You can use <b>Run</b> as often as you like, and <b>Check my answer</b> when you are ready.</p>' })
      ]));
      if (p.kind === 'selfcheck') {
        body.appendChild(renderSelfCheck(p, lesson));
      } else {
        body.appendChild(renderExercise(p, 0, { lesson: lesson, cards: [], after: after }, { project: true }));
      }
      if (p.stretch && p.stretch.length) {
        var st = h('section', { class: 'card' });
        st.appendChild(h('h2', { text: 'Stretch ideas (optional)' }));
        var sul = h('ul');
        p.stretch.forEach(function (t) { sul.appendChild(h('li', { html: t })); });
        st.appendChild(sul);
        body.appendChild(st);
      }
      body.appendChild(h('div', { class: 'nav-foot' }, [
        h('a', { class: 'btn', href: '#/lesson/' + lesson.id + '/learn', text: '← Back to the lesson' }),
        h('a', { class: 'btn primary', href: after.href, text: after.label.replace('Go to the ', 'Go to the ') })
      ]));
    }
  }

  /* ------------------------------------------------------------- dashboard */
  function lessonCard(l) {
    var s = lessonStats(l);
    var q = state.quizzes[l.id];
    var pct = s.items ? Math.round((s.itemsDone / s.items) * 100) : 0;
    var bits = [];
    if (s.exTotal) bits.push(s.exDone + '/' + s.exTotal + ' exercises');
    if (s.hasQuiz) bits.push('quiz ' + (q ? q.best + '/' + l.quiz.length : '–'));
    if (s.hasProject) bits.push('project ' + (s.projectDone ? '✓' : '–'));
    return h('a', { class: 'lcard' + (s.done ? ' done' : ''), href: '#/lesson/' + l.id + '/learn' }, [
      h('div', { class: 'top' }, [h('span', { class: 'num', text: s.done ? '✓' : l._label }), h('h3', { text: l.title })]),
      h('p', { text: l.summary }),
      h('div', { class: 'meta', text: bits.join(' · ') }),
      h('div', { class: 'bar' + (s.done ? ' green' : '') }, [h('i', { style: 'width:' + pct + '%' })])
    ]);
  }

  function renderHome(page) {
    var o = overall();
    var step = nextStep();
    var started = o.done > 0;
    var lessonCount = ORDER.length;

    var heroText = h('div', null, [
      h('h1', { text: COURSE.heroTitle }),
      h('p', { text: step
        ? CHAPTERS.length + ' chapters and ' + lessonCount + ' lessons. ' + (COURSE.homeLine || 'Every lesson has concepts to read, exercises to code, a quiz, and a project to build.')
        : 'You finished the whole course. Amazing work! Keep experimenting in the ' + (COURSE.playgroundLabel || 'Playground') + '.' })
    ]);
    if (step) {
      var label = !started ? 'Start learning →' : 'Continue' + (step.lesson ? ': ' + step.lesson.title : ': Final exam') + ' →';
      if (COURSE.homeNote) heroText.appendChild(h('p', { class: 'home-note', html: COURSE.homeNote }));
    heroText.appendChild(h('div', { style: 'margin-top:16px' }, [h('a', { class: 'btn primary', href: step.href, text: label })]));
    }
    page.appendChild(h('div', { class: 'hero' }, [
      heroText,
      h('div', { class: 'ring' }, [
        h('div', { class: 'pct', text: o.pct + '%' }),
        h('div', { class: 'cap', text: 'complete' }),
        h('div', { class: 'cap', text: o.done + ' of ' + o.total + ' steps' })
      ])
    ]));

    page.appendChild(h('h2', { class: 'section-title', text: 'Table of contents' }));
    CHAPTERS.forEach(function (c) {
      var cs = chapterStats(c);
      var section = h('section', { class: 'chapter' });
      section.appendChild(h('div', { class: 'chapter-head' }, [
        h('div', null, [
          h('div', { class: 'eyebrow', text: 'Chapter ' + c.number }),
          h('h2', { text: c.title }),
          c.summary ? h('p', { class: 'chap-sum', text: c.summary }) : null
        ]),
        h('div', { class: 'chap-prog' }, [
          h('div', { class: 'small', text: cs.lessonsDone + ' of ' + cs.lessons + ' lessons done' }),
          h('div', { class: 'bar' + (cs.pct === 100 ? ' green' : '') }, [h('i', { style: 'width:' + cs.pct + '%' })])
        ])
      ]));
      var grid = h('div', { class: 'grid' });
      c.lessons.forEach(function (l) { grid.appendChild(lessonCard(l)); });
      section.appendChild(grid);
      page.appendChild(section);
    });

    page.appendChild(h('h2', { class: 'section-title', text: 'More' }));
    var fq = state.quizzes.final;
    page.appendChild(h('div', { class: 'grid' }, [
      h('a', { class: 'lcard' + (finalDone() ? ' done' : ''), href: '#/final' }, [
        h('div', { class: 'top' }, [h('span', { class: 'num', text: finalDone() ? '✓' : '★' }), h('h3', { text: FINAL.title })]),
        h('p', { text: FINAL.summary }),
        h('div', { class: 'meta', text: fq ? 'Best score: ' + fq.best + '/' + FINAL.questions.length : 'Not taken yet' })
      ]),
      h('a', { class: 'lcard', href: '#/playground' }, [
        h('div', { class: 'top' }, [h('span', { class: 'num', text: COURSE.playgroundIcon || '</>' }), h('h3', { text: COURSE.playgroundLabel || 'Playground' })]),
        h('p', { text: COURSE.playgroundCard || 'A free editor to try anything you like. No checks, no pressure.' }),
        h('div', { class: 'meta', text: COURSE.playgroundMeta || 'Your code is saved automatically' })
      ])
    ]));
  }

  function renderFinal(page) {
    page.appendChild(h('div', { class: 'eyebrow', text: 'Final challenge' }));
    page.appendChild(h('h1', { text: FINAL.title }));
    page.appendChild(h('p', { class: 'lead', text: FINAL.summary }));
    var body = h('div');
    page.appendChild(body);
    renderQuiz(body, 'final', FINAL.questions, {
      review: '#/',
      next: { href: '#/', label: 'Back to the dashboard' }
    });
  }

  function renderPlayground(page) {
    // a course can bring its own free-practice page (the design courses' Design Studio)
    if (COURSE.renderPlayground) {
      COURSE.renderPlayground(page, {
        draft: function (k) { return state.drafts[k]; },
        setDraft: function (k, v) { if (v == null) delete state.drafts[k]; else state.drafts[k] = v; save(); }
      });
      return;
    }
    var PLAYGROUND_START = COURSE.playgroundStart, draftKey = LANGS ? LANGS.draftKey('playground') : 'playground';
    page.appendChild(h('div', { class: 'eyebrow', text: 'Free practice' }));
    page.appendChild(h('h1', { text: 'Playground' }));
    page.appendChild(h('p', { class: 'lead', text: COURSE.playgroundLead }));
    var card = h('section', { class: 'card' });
    var out = h('div', { class: 'output' });
    var timer = null;
    var editor;
    var runBtn = h('button', { class: 'btn small run', type: 'button', text: '▶ Run' });
    var clearBtn = h('button', { class: 'btn small', type: 'button', text: 'Start over' });
    var inp = inputBox('');
    var pgEx = { db: state.drafts['playground:db'] || COURSE.playgroundDb };
    var extras = engineExtras(pgEx, { playground: true, onDb: function (v) { state.drafts['playground:db'] = v; save(); } });
    function run() {
      runBtn.disabled = true;
      runAny(editor.getValue(), '', { inputs: inp.lines(), db: pgEx.db }, out).then(function (res) {
        renderOutput(out, res);
        runBtn.disabled = false;
      });
    }
    if (LANGS) card.appendChild(languageSwitch('Language of the code in this course'));
    var edWrap = h('div');
    card.appendChild(edWrap);
    editor = createEditor(edWrap, {
      value: state.drafts[draftKey] != null ? state.drafts[draftKey] : PLAYGROUND_START,
      minLines: 12, maxLines: 24, onRun: run, label: 'Playground code',
      onChange: function (v) {
        inp.sync(v);
        clearTimeout(timer);
        timer = setTimeout(function () { state.drafts[draftKey] = v; save(); }, 400);
      }
    });
    inp.sync(editor.getValue());
    card.appendChild(inp.el);
    runBtn.addEventListener('click', run);
    clearBtn.addEventListener('click', function () {
      if (confirm('Replace your code with the starting example?')) editor.setValue(PLAYGROUND_START);
    });
    card.appendChild(h('div', { class: 'toolbar' }, [
      runBtn, clearBtn].concat(extras.items, [h('span', { class: 'spacer' }), h('span', { class: 'kbd', text: 'Ctrl/Cmd + Enter to run' })
    ])));
    if (extras.panel) card.appendChild(extras.panel);
    emptyOutput(out, 'Press Run to see the result here.');
    card.appendChild(out);
    page.appendChild(card);
  }

  /* ---------------------------------------------------------------- render */
  function render(keepPlace) {
    var route = parseRoute();
    document.body.classList.remove('menu-open');
    refreshTabs = null;
    main.innerHTML = '';
    var page = h('div', { class: 'page' });
    main.appendChild(page);
    var title = COURSE.title;

    if (route.page === 'lesson') {
      var lesson = findLesson(route.id);
      if (!lesson) { location.hash = '#/'; return; }
      uiOpen[lesson._chapter.id] = true;
      renderLesson(page, lesson, route.tab);
      title = lesson.title + ' · ' + title;
    } else if (route.page === 'final') {
      renderFinal(page);
      title = 'Final exam · ' + title;
    } else if (route.page === 'playground') {
      renderPlayground(page);
      title = (COURSE.playgroundLabel || 'Playground') + ' · ' + title;
    } else {
      renderHome(page);
    }
    document.title = title;
    renderSidebar(route);
    var active = sidebar.querySelector('.nav a.active');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
    if (keepPlace !== true) window.scrollTo(0, 0);   // (as an event listener it gets the event)
  }

  window.addEventListener('hashchange', render);
  document.getElementById('menuBtn').addEventListener('click', function () { document.body.classList.toggle('menu-open'); });
  document.getElementById('scrim').addEventListener('click', function () { document.body.classList.remove('menu-open'); });
  render();
  if (ENGINE) setTimeout(function () { ENGINE.preload(); }, 600);
})();
