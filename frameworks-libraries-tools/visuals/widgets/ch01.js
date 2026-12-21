// Chapter 1 · small 2D widgets: licence checker and semver range tester
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }

  // ---- licence checker
  var LIC = [
    { id: 'MIT', fam: 'Permissive', note: 'Keep the copyright notice.' },
    { id: 'Apache-2.0', fam: 'Permissive', note: 'Keep notices; patent grant; mark changes.' },
    { id: 'BSD-3-Clause', fam: 'Permissive', note: 'Keep notices; no endorsement.' },
    { id: 'MPL-2.0', fam: 'Weak copyleft (file)', note: 'Share changes to MPL files you distribute.' },
    { id: 'LGPL-3.0', fam: 'Weak copyleft (library)', note: 'Share changes to the library; let users swap it.' },
    { id: 'GPL-3.0', fam: 'Strong copyleft', note: 'Distributing the combined program means GPL for all of it.' },
    { id: 'AGPL-3.0', fam: 'Network copyleft', note: 'Even offering it over a network triggers sharing.' },
    { id: '(none)', fam: 'No licence', note: 'All rights reserved: no permission to reuse.' }
  ];
  var USES = {
    saas: { label: 'Closed web service (SaaS)', verdict: function (l) { return l.fam === 'Permissive' ? 'ok' : l.fam === 'Network copyleft' || l.fam === 'No licence' ? 'no' : l.fam === 'Strong copyleft' ? 'meh' : 'ok'; },
      why: { 'Strong copyleft': 'GPL triggers on distribution. A web service is not distributed, but if you later ship it (on-premise, desktop) it applies. Review.', 'Network copyleft': 'Users interacting over the network can demand the source.', 'Weak copyleft (file)': 'Fine for a service; share changes only if you distribute.', 'Weak copyleft (library)': 'Fine for a service.' } },
    app: { label: 'Closed desktop or mobile app (distributed)', verdict: function (l) { return l.fam === 'Permissive' ? 'ok' : l.fam === 'Weak copyleft (file)' ? 'ok' : l.fam === 'Weak copyleft (library)' ? 'meh' : 'no'; },
      why: { 'Weak copyleft (library)': 'Usually fine if dynamically linked and replaceable; app stores can make that hard. Review.', 'Weak copyleft (file)': 'Share your changes to those files only.', 'Strong copyleft': 'You distribute the app, so it would all become GPL.', 'Network copyleft': 'You distribute it: same as GPL and more.' } },
    gpl: { label: 'Your own GPL-3.0 open-source project', verdict: function (l) { return l.fam === 'No licence' ? 'no' : 'ok'; },
      why: { 'Network copyleft': 'AGPL-3.0 code can be combined with GPL-3.0 (the result follows AGPL terms for that part).' } },
    internal: { label: 'Internal tool, never distributed', verdict: function (l) { return l.fam === 'No licence' ? 'no' : l.fam === 'Network copyleft' ? 'meh' : 'ok'; },
      why: { 'Strong copyleft': 'No distribution, no obligation.', 'Network copyleft': 'Employees using it over the network count as users in some readings: review.' } }
  };
  add('opensource', 'fw-licence', 'Can I use this licence here?', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row"><label>Your product: <select></select></label></div><table><thead><tr><th>Licence</th><th>Family</th><th>Verdict</th><th>Why</th></tr></thead><tbody></tbody></table><p class="v-caption">A teaching summary of common practice, not legal advice.</p>';
    var sel = w.querySelector('select'), tb = w.querySelector('tbody');
    Object.keys(USES).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = USES[k].label; sel.appendChild(o); });
    function draw() {
      var u = USES[sel.value]; tb.innerHTML = '';
      LIC.forEach(function (l) {
        var v = u.verdict(l), tr = document.createElement('tr');
        tr.innerHTML = '<td><code></code></td><td></td><td><span class="pill ' + v + '">' + (v === 'ok' ? 'Fine' : v === 'meh' ? 'Review' : 'Avoid') + '</span></td><td></td>';
        tr.querySelector('code').textContent = l.id; tr.children[1].textContent = l.fam; tr.children[3].textContent = (u.why[l.fam] || l.note);
        tb.appendChild(tr);
      });
    }
    sel.onchange = draw; draw();
  });

  // ---- semver range tester (exact, ^, ~, x-ranges, >= <, pre-releases)
  function parse(v) { var m = /^(\d+)\.(\d+)\.(\d+)(?:-([\w.]+))?$/.exec(v.trim()); return m ? { M: +m[1], m: +m[2], p: +m[3], pre: m[4] || null } : null; }
  function cmp(a, b) {
    if (a.M !== b.M) return a.M - b.M; if (a.m !== b.m) return a.m - b.m; if (a.p !== b.p) return a.p - b.p;
    if (a.pre === b.pre) return 0; if (!a.pre) return 1; if (!b.pre) return -1; return a.pre < b.pre ? -1 : 1;
  }
  function comparators(range) {
    range = range.trim();
    var m;
    if (range === '*' || range === 'x' || range === '') return [['>=', parse('0.0.0')]];
    if ((m = /^(\d+)\.(x|\*)(?:\.(x|\*))?$/.exec(range))) return [['>=', parse(m[1] + '.0.0')], ['<', parse((+m[1] + 1) + '.0.0')]];
    if ((m = /^(\d+)\.(\d+)\.(x|\*)$/.exec(range))) return [['>=', parse(m[1] + '.' + m[2] + '.0')], ['<', parse(m[1] + '.' + (+m[2] + 1) + '.0')]];
    if (range[0] === '^') { var v = parse(range.slice(1)); if (!v) return null; var up = v.M > 0 ? (v.M + 1) + '.0.0' : v.m > 0 ? '0.' + (v.m + 1) + '.0' : '0.0.' + (v.p + 1); return [['>=', v], ['<', parse(up)]]; }
    if (range[0] === '~') { var t = parse(range.slice(1)); if (!t) return null; return [['>=', t], ['<', parse(t.M + '.' + (t.m + 1) + '.0')]]; }
    var parts = range.split(/\s+/), out = [];
    for (var i = 0; i < parts.length; i++) { var mm = /^(>=|<=|>|<|=)?(.+)$/.exec(parts[i]); var pv = parse(mm[2]); if (!pv) return null; out.push([mm[1] || '=', pv]); }
    return out;
  }
  function sat(ver, comps) {
    var v = parse(ver);
    if (v.pre && !comps.some(function (c) { return c[1].pre && c[1].M === v.M && c[1].m === v.m && c[1].p === v.p; })) return false;
    return comps.every(function (c) { var r = cmp(v, c[1]); return c[0] === '>=' ? r >= 0 : c[0] === '>' ? r > 0 : c[0] === '<' ? r < 0 : c[0] === '<=' ? r <= 0 : r === 0; });
  }
  window.FW_SEMVER = { parse: parse, cmp: cmp, comparators: comparators, sat: sat };
  add('semver', 'fw-semver', 'Which versions does this range pick?', 'How it works', function (host) {
    var VERS = ['0.4.2', '0.4.9', '0.5.0', '1.3.9', '1.4.0', '1.4.2', '1.4.7', '1.5.0', '1.9.1', '1.10.0', '2.0.0-rc.1', '2.0.0', '2.1.3'];
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row"><label>Range <input type="text" value="^1.4.2" size="18" aria-label="Version range"></label><span class="tries"></span></div><div class="row vers"></div><p class="res"></p>';
    var inp = w.querySelector('input'), box = w.querySelector('.vers'), res = w.querySelector('.res'), tries = w.querySelector('.tries');
    ['^1.4.2', '~1.4.2', '1.4.2', '^0.4.2', '1.x', '>=1.5.0 <2.0.0', '>=2.0.0-rc.1'].forEach(function (r) { var b = document.createElement('button'); b.type = 'button'; b.textContent = r; b.onclick = function () { inp.value = r; draw(); }; tries.appendChild(b); });
    function draw() {
      var comps = comparators(inp.value); box.innerHTML = '';
      if (!comps) { res.textContent = 'That range is not understood here. Try ^1.4.2, ~1.4.2, 1.x or >=1.5.0 <2.0.0.'; return; }
      var hits = [];
      VERS.forEach(function (v) { var ok = sat(v, comps); if (ok) hits.push(v); var s = document.createElement('span'); s.className = 'pill ' + (ok ? 'ok' : ''); s.textContent = v; box.appendChild(s); });
      hits.sort(function (a, b) { return cmp(parse(a), parse(b)); });
      res.innerHTML = hits.length ? 'Matches <b>' + hits.length + '</b> version' + (hits.length > 1 ? 's' : '') + '. A fresh install picks the newest: <b>' + hits[hits.length - 1] + '</b>. Means: <code>' + comps.map(function (c) { return c[0] + ' ' + c[1].M + '.' + c[1].m + '.' + c[1].p + (c[1].pre ? '-' + c[1].pre : ''); }).join(' and ') + '</code>' : 'No version matches: the install would fail.';
    }
    inp.oninput = draw; draw();
  });
})();
