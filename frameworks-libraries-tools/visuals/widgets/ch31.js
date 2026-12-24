// Chapter 31 · widgets: interview flashcards with self-rating, and a whole-course self-check that builds a revision list
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var DECK = {
    'React': [
      ['Why does a component re-render?', 'When its state changes, its parent re-renders, or a context it reads changes. React calls the function again and diffs the new tree; memo skips a child only if every prop is equal by reference.'],
      ['What are keys in a list for?', 'They tell React which item is which between renders, so state and DOM nodes stay with the right item. Use a stable id; an index breaks when items are inserted or reordered.'],
      ['When does a useEffect cleanup run?', 'Before the effect runs again (because a dependency changed) and when the component unmounts. Use it to cancel requests, timers and subscriptions.'],
      ['Server Components versus client components?', 'Server Components run only on the server, can read data directly and send no JS. Client components (\'use client\') run in the browser for state, effects and events.']
    ],
    'Vue and Angular': [
      ['ref versus reactive in Vue?', 'ref wraps any value and is read with .value in script; reactive makes an object deeply reactive but loses reactivity if you destructure it. Most teams default to ref.'],
      ['computed versus watch?', 'computed derives a cached value from others; watch runs a side effect when a value changes. Prefer computed for anything you display.'],
      ['How does Angular dependency injection work?', 'Classes declare what they need in their constructor or with inject(); providers (often providedIn: \'root\') tell the injector how to create them, so services are shared and easy to replace in tests.'],
      ['Signals versus RxJS in Angular?', 'Signals hold synchronous state and update the view precisely; RxJS streams model events over time, such as HTTP, websockets and debounced input. toSignal bridges them.']
    ],
    'Rendering': [
      ['SSR versus CSR in one sentence each?', 'SSR sends filled-in HTML from the server per request, so first paint and SEO are good; CSR sends a shell and renders in the browser, which suits personal, interactive apps.'],
      ['What is hydration, and what breaks it?', 'The browser attaches handlers to server HTML. Anything that differs between server and client, such as Date.now(), Math.random() or window checks, causes a mismatch.'],
      ['When would you use ISR?', 'For pages that are the same for everyone but change now and then, such as a product page: served as static files and regenerated after a revalidate time.']
    ],
    'Backend': [
      ['Where does validation belong?', 'At the edge, on input: a DTO with a ValidationPipe, Zod or Pydantic. Business rules that need data (stock, pickup times) live in the service.'],
      ['What is the N+1 problem?', 'Loading a list with one query and then each row\'s relation with another query. Fix it with a join, eager loading (include, selectinload) or a batch loader.'],
      ['Sessions or JWTs?', 'Sessions are easy to revoke and keep secrets on the server; JWTs suit stateless APIs and many services but stay valid until expiry. Browsers: an httpOnly cookie either way.'],
      ['Why make a POST idempotent?', 'Mobile clients retry on flaky networks. With an idempotency key, the server returns the first result instead of creating a second order.']
    ],
    'Mobile': [
      ['Native, KMP, React Native or Flutter?', 'Start from the team and the product: native for the best platform feel, KMP to share logic in Kotlin with native UIs, React Native for a React team, Flutter for one pixel-identical UI.'],
      ['What does offline-first mean?', 'The UI reads and writes a local database; changes queue in an outbox and sync in the background, with idempotent server operations and a conflict rule.']
    ],
    'Git and dependencies': [
      ['revert or reset?', 'reset moves a branch pointer and rewrites history: fine for local commits. revert adds a new commit that undoes one: the safe choice on shared branches.'],
      ['How do you find the commit that broke a test?', 'git bisect start, mark a bad and a good commit, then git bisect run with the test command; it binary-searches the history and names the first bad commit.'],
      ['Why commit the lockfile?', 'It records the exact version of every package, so npm ci or uv sync installs the same tree on every machine and in CI.'],
      ['dependencies or devDependencies?', 'Anything imported at runtime goes in dependencies. Build tools, linters and test runners go in devDependencies, which production installs skip.']
    ]
  };

  add('fwinterview', 'fw-interview-deck', 'Interview flashcards', 'How it works', function (host) {
    var topics = Object.keys(DECK), topic = topics[0], i = 0, shown = false, marks = {};
    var w = box(host, '<div class="be-h">Topic</div><div class="ivd-topics row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px"></div>' +
      '<div class="ivd-card" style="border-radius:12px;background:#f6ecdc;border-left:6px solid #17807a;padding:14px 16px;min-height:150px"></div>' +
      '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="be-chip ivd-prev">← Back</button><button type="button" class="be-chip ivd-show">Reveal model answer</button><button type="button" class="be-chip ivd-next">Next →</button>' +
      '<span style="flex:1"></span><button type="button" class="be-chip ivd-good">Nailed it</button><button type="button" class="be-chip ivd-again">Revisit</button></div>' +
      '<div class="ivd-sum muted" style="margin-top:8px;font-size:13px"></div>');
    function key() { return topic + '|' + i; }
    function draw() {
      w.querySelector('.ivd-topics').innerHTML = topics.map(function (t) { return '<button type="button" class="be-chip' + (t === topic ? ' on' : '') + '" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
      var c = DECK[topic][i];
      w.querySelector('.ivd-card').innerHTML = '<div class="muted" style="font-size:12px">' + esc(topic) + ' · card ' + (i + 1) + ' of ' + DECK[topic].length + '</div>' +
        '<div style="font-size:17px;font-weight:700;margin:6px 0 10px">' + esc(c[0]) + '</div>' +
        (shown ? '<div style="font-size:14.5px;line-height:1.5">' + esc(c[1]) + '</div>' : '<div class="muted" style="font-size:13.5px">Answer out loud first: define, mechanism, trade-off, real work. Then reveal.</div>');
      var m = marks[key()];
      w.querySelector('.ivd-good').classList.toggle('on', m === 'good');
      w.querySelector('.ivd-again').classList.toggle('on', m === 'again');
      var good = 0, again = [], total = 0;
      topics.forEach(function (t) { total += DECK[t].length; DECK[t].forEach(function (cc, k) { var v = marks[t + '|' + k]; if (v === 'good') good++; if (v === 'again') again.push(cc[0]); }); });
      w.querySelector('.ivd-sum').innerHTML = '<b>' + good + ' of ' + total + '</b> nailed' + (again.length ? ' · to revisit: ' + again.map(esc).join(' · ') : '');
    }
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.t) { topic = b.dataset.t; i = 0; shown = false; }
      else if (b.classList.contains('ivd-show')) shown = true;
      else if (b.classList.contains('ivd-next')) { i = (i + 1) % DECK[topic].length; shown = false; }
      else if (b.classList.contains('ivd-prev')) { i = (i - 1 + DECK[topic].length) % DECK[topic].length; shown = false; }
      else if (b.classList.contains('ivd-good')) { marks[key()] = 'good'; shown = true; }
      else if (b.classList.contains('ivd-again')) { marks[key()] = 'again'; shown = true; }
      draw();
    });
    draw();
  });

  add('fwfinalreview', 'fw-exam-map', 'Course self-check', 'How it works', function (host) {
    var PARTS = [['Part 1 · Toolbox', 1, 7, '#d9622b'], ['Part 2 · Web frontend', 8, 15, '#17807a'], ['Part 3 · Backend', 16, 20, '#c0517a'], ['Part 4 · Mobile', 21, 26, '#3f7fb3'], ['Part 5 · Putting it together', 27, 30, '#5f8a2e']];
    var chs = window.CHAPTERS || [], rate = {};
    var LABELS = ['', 'Lost', 'Shaky', 'Confident'];
    var w = box(host, '<p class="muted" style="margin:0 0 8px">Rate each chapter. The list on the right shows what to revise first: lowest rating, earliest chapter first.</p>' +
      '<div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(220px,1fr);gap:14px"><div class="exm-parts"></div><div class="exm-plan" style="border-radius:12px;background:#f6ecdc;padding:12px 14px;align-self:start"></div></div>');
    function draw() {
      w.querySelector('.exm-parts').innerHTML = PARTS.map(function (p) {
        var rows = '';
        for (var n = p[1]; n <= p[2]; n++) {
          var c = chs[n - 1]; if (!c) continue;
          rows += '<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="flex:1;font-size:13.5px">' + n + '. ' + esc(c.title) + '</span>' +
            [1, 2, 3].map(function (r) { return '<button type="button" class="be-chip' + (rate[n] === r ? ' on' : '') + '" data-n="' + n + '" data-r="' + r + '" style="padding:2px 8px;font-size:12px">' + LABELS[r] + '</button>'; }).join('') + '</div>';
        }
        return '<div style="border-left:5px solid ' + p[3] + ';padding:4px 0 6px 10px;margin-bottom:8px"><b style="font-size:14px">' + esc(p[0]) + '</b>' + rows + '</div>';
      }).join('');
      var list = Object.keys(rate).map(Number).filter(function (n) { return rate[n] < 3; }).sort(function (a, b) { return rate[a] - rate[b] || a - b; });
      var rated = Object.keys(rate).length;
      w.querySelector('.exm-plan').innerHTML = '<div class="be-h">Revise first</div>' +
        (list.length ? '<ol style="margin:6px 0 8px;padding-left:20px">' + list.slice(0, 6).map(function (n) {
          var c = chs[n - 1], first = c && c.lessons && c.lessons[0];
          return '<li style="margin:3px 0"><a href="#/lesson/' + esc(first) + '">' + n + '. ' + esc(c.title) + '</a> <span class="pill ' + (rate[n] === 1 ? 'no' : '') + '">' + LABELS[rate[n]] + '</span></li>';
        }).join('') + '</ol>' : '<p class="muted" style="margin:6px 0">' + (rated ? 'Nothing below confident. You are ready.' : 'Rate a few chapters to see your list.') + '</p>') +
        '<div class="muted" style="font-size:12.5px">' + rated + ' of ' + chs.length + ' chapters rated</div>' +
        '<p style="margin:10px 0 0"><a href="#/final"><b>Take the final exam →</b></a></p>';
    }
    w.addEventListener('click', function (e) { var b = e.target.closest('button[data-n]'); if (!b) return; rate[+b.dataset.n] = +b.dataset.r; draw(); });
    draw();
  });
})();
