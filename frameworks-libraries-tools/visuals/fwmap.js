/*
 * Frameworks, Libraries & Tools · two infographics that several chapters use (plain HTML, so the text always fits).
 *
 *   FWMAP.jobs({ lesson, after, name, title, groups })   tabs of jobs, each with cards: which library does it?
 *     groups: [[tab, colour, [[job, library, words, where, 'now'|'old']]]]
 *   FWMAP.apart({ lesson, after, name, title, what, parts, close, screen })   take a phone screen apart: tap a part or a line
 *     what: 'view' | 'composable' · parts: { key: [name, words, line of code] } · close: { key: closing line after it }
 *     screen: HTML with data-p="key" on every part
 *   FWMAP.marks({ lesson, after, name, title, lead, code, marks, side })   code with numbered marks and what they mean
 *     code: lines with ⟦1|words⟧ around each marked part · marks: [[name, words, link?]] in the order of the numbers · side: HTML next to it
 */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function add(o, cls, draw) {
    VIS.list.push({ lesson: o.lesson, after: o.after, kind: 'widget', name: o.name, title: o.title });
    VIS.widgets[o.name] = function (host) { var w = document.createElement('div'); w.className = 'fw-w ' + cls; host.appendChild(w); draw(w); };
  }
  window.FWMAP = {
    jobs: function (o) {
      add(o, 'sw-map', function (w) {
        var J = o.groups;
        w.innerHTML = '<div class="fl-cmp-t" role="tablist">' + J.map(function (g, i) { return '<button type="button" role="tab" data-k="' + i + '" style="--c:' + g[1] + '">' + g[0] + '</button>'; }).join('') + '</div><div class="sw-map-g"></div>';
        function show(i) {
          w.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-k') === i)); });
          w.querySelector('.sw-map-g').innerHTML = J[i][2].map(function (f) {
            return '<div class="sw-card" style="--c:' + J[i][1] + '"><span class="sw-job">' + f[0] + '</span><b>' + f[1] + '</b><p>' + f[2] + '</p><span class="sw-tag' + (f[4] === 'old' ? ' old' : '') + '">' + (f[4] === 'old' ? 'Older code · ' : '') + f[3] + '</span></div>';
          }).join('');
        }
        w.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) show(+b.getAttribute('data-k')); });
        show(0);
      });
    },
    marks: function (o) {
      add(o, 'mk', function (w) {
        w.innerHTML = '<p>' + o.lead + '</p><div class="mk-g"><pre class="mk-code">' + esc(o.code).replace(/⟦(\d+)\|([^⟧]*)⟧/g, function (all, n, words) { return '<button type="button" data-m="' + n + '"><sup>' + n + '</sup>' + words + '</button>'; }) + '</pre>' + (o.side ? '<div class="mk-side">' + o.side + '</div>' : '') + '</div><div class="mk-tabs">' +
          o.marks.map(function (m, i) { return '<button type="button" data-m="' + (i + 1) + '"><i>' + (i + 1) + '</i>' + m[0] + '</button>'; }).join('') + '</div><div class="sw-ap-say" aria-live="polite"></div>';
        function show(n) {
          w.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-m') === n); });
          w.querySelector('.sw-ap-say').innerHTML = '<b>' + o.marks[n - 1][0] + '</b> ' + o.marks[n - 1][1] + (o.marks[n - 1][2] ? ' ' + o.marks[n - 1][2] : '');
        }
        w.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) show(+b.getAttribute('data-m')); });
        show(1);
      });
    },
    apart: function (o) {
      add(o, 'sw-apart', function (w) {
        var P = o.parts, close = o.close || {}, all = Object.keys(P).length, seen = {}, cur = '';
        w.innerHTML = '<p>Tap a part of the phone or a line of the code. Try to guess first: which ' + o.what + ' is it? There is also one that you cannot see.</p><div class="sw-apart-g">' + o.screen + '<div class="sw-ap-code"></div></div><div class="sw-ap-say" aria-live="polite">' + all + ' ' + o.what + 's make this small screen.</div>';
        w.querySelector('.sw-ap-code').innerHTML = Object.keys(P).map(function (k) { return '<button type="button" data-p="' + k + '" style="--in:' + P[k][2].search(/\S/) + '">' + esc(P[k][2]) + '</button>' + (close[k] ? '<span>' + close[k] + '</span>' : ''); }).join('');
        w.addEventListener('click', function (e) {
          var t = e.target.closest('[data-p]'); if (!t) return;
          cur = t.getAttribute('data-p'); seen[cur] = 1; var n = Object.keys(seen).length;
          w.querySelectorAll('[data-p]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-p') === cur); });
          w.querySelector('.sw-ap-say').innerHTML = '<b>' + P[cur][0] + '</b> ' + P[cur][1] + ' <span class="pill ' + (n === all ? 'ok' : 'meh') + '">' + (n === all ? 'You found all ' + all + ' ' + o.what + 's' : n + ' of ' + all + ' found') + '</span>';
        });
      });
    }
  };
})();
