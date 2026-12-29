/*
 * rules.js: the rules bench. The learner writes the settings file of a coding agent (permissions and hooks), and a list of actions is checked against it. The hook scripts really run.
 *
 *   spec: { kind: 'rules', task: html, files: { '.claude/settings.json': text, '.claude/hooks/guard.js': text }, lock: [files that can only be read],
 *     cases: [{ id, t: 'what the agent wants to do', tool: 'Bash', arg: 'npm test', want: 'allow' | 'ask' | 'deny', why: html }]
 *            { id, t, ev: 'PostToolUse', tool: 'Edit', arg: 'src/a.js', want: 'run' | 'nothing' | 'block', ran: 'npx prettier' }      { id, t, ev: 'Stop', fails: ['npm test'], active: true, want: 'finish' | 'block' } }
 *   What is modelled (Claude Code, December 2026): deny, then ask, then allow, the first list with a match wins; * in commands, a space before it ends the word; every part of a chained command counts;
 *     Read(.env) at any depth, Edit(src/**), WebFetch(domain:x), mcp__server__tool; the modes default, acceptEdits, plan, dontAsk, bypassPermissions; hooks with exit code 2 or a JSON decision.
 *   solution: === name of the file, then its whole new text
 *   goals: h.out(id), h.right (number of cases that end as wanted), h.all, h.msg(id), h.ran(id), h.json (the settings), h.src(name), h.bad (the error in the file)
 */
(function (root) {
  'use strict';
  var D = root.DESK;
  // runs in a worker in the page, and directly in Node. It must not use anything from outside.
  function rulesRun(p) {
    var F = p.files, S, err = null; try { S = JSON.parse(F['.claude/settings.json'] || '{}'); } catch (e) { return { err: 'The settings file is not valid JSON: ' + e.message, R: [] }; }
    var P = S.permissions || {}, mode = P.defaultMode || 'default', odd = [];
    function esc(s) { return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }
    function cmdRe(x) { x = x.replace(/:\*$/, ' *'); var tail = / \*$/.test(x); if (tail) x = x.slice(0, -2); return new RegExp('^' + esc(x).replace(/\*/g, '.*') + (tail ? '( .*)?' : '') + '$'); }
    function pathRe(x) { x = x.replace(/^\.\//, '/'); var top = /^\//.test(x) || /\/./.test(x); x = x.replace(/^\//, ''); return new RegExp((top ? '^' : '(^|/)') + esc(x).replace(/\*\*\/?/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\u0001/g, '.*') + '($|/)'); }
    function parts(c) { return c.split(/\s*(?:&&|\|\||;|\||\n)\s*/).filter(Boolean); }
    function hit(rule, tool, arg, any) {
      var m = /^([\w*-]+?)(?:\((.*)\))?$/.exec(rule); if (!m) { if (odd.indexOf(rule) < 0) odd.push(rule); return false; } var t = m[1], x = m[2];
      if (/^mcp__/.test(tool)) return tool === t || tool.indexOf(t + '__') === 0 || (/\*/.test(t) && new RegExp('^' + esc(t).replace(/\*/g, '.*') + '$').test(tool));
      if (tool === 'Bash') { if (t === 'Read' && any && x) return parts(arg).some(function (c) { var w = c.split(/\s+/); return /^(cat|head|tail|sed|less)$/.test(w[0]) && w.slice(1).some(function (y) { return pathRe(x).test(y.replace(/^\.\//, '')); }); }); if (t !== 'Bash') return false; if (x === undefined || x === '*') return true; var L = parts(arg), r = cmdRe(x); return any ? r.test(arg) || L.some(function (c) { return r.test(c); }) : false; }
      if (t !== tool && !(t === 'Edit' && tool === 'Write')) return false; if (x === undefined || x === '*') return true; if (tool === 'WebFetch') { var d = /^domain:(.*)$/.exec(x), h = /^https?:\/\/([^/:]+)/.exec(arg); return !!(d && h) && new RegExp('^' + esc(d[1]).replace(/\*/g, '.*') + '$').test(h[1]); } return pathRe(x).test(arg.replace(/^\.\//, ''));
    }
    function find(list, c, any) { return (P[list] || []).find(function (r) { return hit(r, c.tool, c.arg, any); }); }
    var calm = /^(ls|cat|head|tail|grep|rg|find|wc|pwd|echo|which|diff|git (status|log|diff|show|branch))( |$)/;
    function perm(c) {
      var r = find('deny', c, true); if (r) return ['deny', 'deny: ' + r]; r = find('ask', c, true); if (r) return [mode === 'dontAsk' ? 'deny' : 'ask', 'ask: ' + r];
      if (mode === 'bypassPermissions') return ['allow', 'mode: bypassPermissions']; if (mode === 'plan' && /^(Edit|Write)$/.test(c.tool)) return ['deny', 'mode: plan'];
      if (c.tool === 'Bash') { var L = parts(c.arg), used = []; if (L.every(function (x) { var q = (P.allow || []).find(function (r) { var m = /^Bash(?:\((.*)\))?$/.exec(r); return m && (m[1] === undefined || m[1] === '*' || cmdRe(m[1]).test(x)); }); if (q) used.push(q); return q || (calm.test(x) && !/>/.test(x)); })) return ['allow', used.length ? 'allow: ' + used[0] : 'built in: only reads']; }
      else { r = find('allow', c, false); if (r) return ['allow', 'allow: ' + r]; if (/^(Read|Grep|Glob)$/.test(c.tool) && !/^(\/|~|\.\.)/.test(c.arg)) return ['allow', 'built in: reading the project']; if (mode === 'acceptEdits' && /^(Edit|Write)$/.test(c.tool)) return ['allow', 'mode: acceptEdits']; }
      return mode === 'dontAsk' ? ['deny', 'mode: dontAsk'] : ['ask', 'no rule fits'];
    }
    function hooks(ev, c) {
      var G = ((S.hooks || {})[ev]) || [], o = { ran: [], msg: '', block: false, dec: null, by: '' }, n = 0; if (!Array.isArray(G)) return o;
      G.forEach(function (g) {
        var m = g.matcher; if (ev !== 'Stop' && m && m !== '*' && !(/^[\w|, ]+$/.test(m) ? m.split(/[|,]\s*/).indexOf(c.tool) >= 0 : new RegExp(m).test(c.tool))) return;
        (g.hooks || []).forEach(function (h) {
          n++; var cmd = String(h.command || '').replace(/"?\$\{?CLAUDE_PROJECT_DIR\}?"?\//g, ''), js = /^node\s+"?([^\s"]+)"?/.exec(cmd), code = 0, out = '', er = '';
          function sys(x) { o.ran.push(x); if ((c.fails || []).some(function (f) { return x.indexOf(f) >= 0; })) { var e = Error('Command failed: ' + x); e.status = 1; e.stdout = c.says || '1 test failed'; e.stderr = ''; throw e; } return 'ok'; }
          if (js) {
            var src = F[js[1].replace(/^\.\//, '')]; if (src === undefined) { o.msg = 'The hook file ' + js[1] + ' does not exist.'; return; }
            var input = { hook_event_name: ev, tool_name: c.tool, tool_input: c.tool === 'Bash' ? { command: c.arg } : { file_path: c.arg }, stop_hook_active: !!c.active }, stop = {};
            var req = function (x) { x = x.replace('node:', ''); if (x === 'fs') return { readFileSync: function (f) { if (f === 0 || f === '/dev/stdin') return JSON.stringify(input); return F[f] || ''; }, existsSync: function (f) { return f in F; } }; if (x === 'child_process') return { execSync: sys }; if (x === 'path') return { extname: function (f) { var q = /\.[^./]+$/.exec(f); return q ? q[0] : ''; }, basename: function (f) { return f.split('/').pop(); } }; throw Error('this bench has no module ' + x); };
            try { new Function('require', 'console', 'process', '"use strict";' + src.replace(/^import \{([^}]+)\} from (.*?);?$/gm, 'const {$1} = require($2);').replace(/^import (\w+) from (.*?);?$/gm, 'const $1 = require($2);'))(req, { log: function (x) { out += (typeof x === 'string' ? x : JSON.stringify(x)) + '\n'; }, error: function (x) { er += x + '\n'; } }, { exit: function (x) { code = x || 0; throw stop; }, env: { CLAUDE_PROJECT_DIR: '.' } }); } catch (e) { if (e !== stop) { code = 1; er += (e.name || 'Error') + ': ' + e.message; o.crash = er; } }
          } else { try { sys(cmd.replace(/\s*\|\|.*$/, '')); } catch (e) { var x2 = /exit (\d)/.exec(cmd); code = x2 ? +x2[1] : 1; er = c.says || '1 test failed'; } }
          if (code === 2) { o.block = true; o.msg = er.trim(); o.by = 'hook: exit code 2'; } else if (code) o.msg = o.msg || 'Hook error (exit code ' + code + '), the action goes on: ' + er.trim();
          else if (/^\s*\{/.test(out)) try { var j = JSON.parse(out), q = j.hookSpecificOutput || {}; if (j.decision === 'block') { o.block = true; o.msg = j.reason || ''; o.by = 'hook: decision block'; } if (q.permissionDecision) { o.dec = q.permissionDecision; o.msg = q.permissionDecisionReason || ''; o.by = 'hook: ' + o.dec; } } catch (e) { o.msg = 'The hook printed something that is not JSON.'; }
        });
      }); o.n = n; return o;
    }
    var R = p.cases.map(function (c) { var ev = c.ev || 'PreToolUse', k = hooks(ev, c); if (ev === 'PreToolUse') { if (k.block || k.dec === 'deny') return { out: 'deny', by: k.by, msg: k.msg, ran: k.ran }; var x = perm(c); if (k.dec === 'ask' && x[0] === 'allow') x = ['ask', k.by]; if (k.dec === 'allow' && x[1] === 'no rule fits') x = ['allow', k.by]; return { out: x[0], by: x[1], msg: k.msg, ran: k.ran }; } if (ev === 'Stop') return { out: k.block ? 'block' : 'finish', by: k.by || (k.n ? 'the hook agreed' : 'no hook'), msg: k.msg, ran: k.ran }; return { out: k.block ? 'block' : k.ran.length ? 'run' : 'nothing', by: k.by || (k.ran.length ? 'ran: ' + k.ran.join(', ') : 'no hook ran'), msg: k.msg, ran: k.ran }; });
    return { R: R, odd: odd, err: err, json: S };
  }
  D.rulesRun = rulesRun; var busy = null;
  function away(p, done) { if (busy) busy(); var url = URL.createObjectURL(new Blob(['var f = ' + rulesRun.toString() + ';\nonmessage = function (e) { var r; try { r = f(e.data); } catch (x) { r = { R: [], err: String(x) }; } postMessage(r); };'], { type: 'text/javascript' })), w = new Worker(url), over = false; function end() { if (over) return; over = true; clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); } var t = setTimeout(function () { end(); done({ R: [], err: 'Stopped after 2 seconds. Is there a loop in the hook that never ends?' }); }, 2000); w.onmessage = function (e) { end(); done(e.data); }; w.postMessage(p); busy = end; }
  var WORD = { allow: 'goes ahead', ask: 'asks you', deny: 'is stopped', run: 'the hook works', nothing: 'nothing happens', block: 'is sent back', finish: 'may finish' };
  function State(spec) { var s = this; this.spec = spec; this.files = {}; Object.keys(spec.files).forEach(function (k) { s.files[k] = spec.files[k].replace(/\s+$/, '') + '\n'; }); this.res = { R: [] }; if (!this.page()) this.run(); }
  State.prototype.page = function () { return typeof Worker !== 'undefined' && root.document && root.document.createElement; };
  State.prototype.run = function (after) { var s = this, p = { files: this.files, cases: this.spec.cases.map(function (c) { return { tool: c.tool, arg: c.arg || '', ev: c.ev, fails: c.fails, active: c.active, says: c.says }; }) }; function done(r) { s.res = r; if (s.on) s.on(); if (after) after(); } if (this.page()) away(p, done); else done(rulesRun(p)); return this; };
  State.prototype.play = function (text) { var s = this, cur = null, T = {}; String(text).split('\n').forEach(function (l) { var m = /^=== (.+)$/.exec(l); if (m) { cur = m[1].trim(); if (!(cur in s.files)) throw Error('no file ' + cur); T[cur] = []; } else if (cur) T[cur].push(l); }); Object.keys(T).forEach(function (k) { s.files[k] = T[k].join('\n').replace(/\s+$/, '') + '\n'; }); return this.run(this.shown); };
  function good(c, r) { return !!r && r.out === c.want && (!c.ran || r.ran.some(function (x) { return x.indexOf(c.ran) >= 0; })) && (!c.says2 || r.msg.length > 9); }
  function helpers(s) { function at(id) { var i = s.spec.cases.findIndex(function (c) { return c.id === id; }); if (i < 0) throw Error('no case ' + id); return s.res.R[i] || { out: '', msg: '', ran: [] }; } var n = s.spec.cases.filter(function (c, i) { return good(c, s.res.R[i]); }).length; return { out: function (i) { return at(i).out; }, msg: function (i) { return at(i).msg || ''; }, ran: function (i) { return at(i).ran || []; }, right: n, all: n === s.spec.cases.length, json: s.res.json || {}, src: function (n) { return s.files[n] || ''; }, bad: s.res.err }; }
  function view(host, s, spec) {
    var el = D.el, eds = {}, box = el('div', { class: 'cd rl' }), out = el('div', { class: 'rl-out', 'aria-live': 'polite' }), timer = 0; if (spec.task) host.appendChild(el('div', { class: 'ag-task', html: spec.task })); host.appendChild(box);
    function draw() { var r = s.res, kids = []; if (r.err) kids.push(el('div', { class: 'df-say bad' }, [el('p', { text: r.err })])); (r.odd || []).forEach(function (x) { kids.push(el('div', { class: 'df-say bad' }, [el('p', { text: 'This rule can\'t be read: ' + x })])); }); spec.cases.forEach(function (c, i) { var x = r.R[i], ok = good(c, x); kids.push(el('div', { class: 'rl-c ' + (x && c.want ? ok ? 'ok' : 'no' : '') }, [el('div', {}, [el('b', { html: c.t }), c.arg && c.t.indexOf(c.arg) < 0 ? el('code', { text: (c.tool === 'Bash' ? '$ ' : c.tool + ' ') + c.arg }) : null]), el('div', { class: 'rl-r' }, [el('span', { class: 'rl-o ' + (x ? x.out : ''), text: x ? WORD[x.out] : 'not checked' }), el('small', { text: x ? x.by : '' })]), x && x.msg ? el('p', { class: 'rl-m', text: 'What the agent reads: ' + x.msg }) : null, x && !ok && c.want ? el('p', { class: 'rl-w', html: 'Wanted: <b>' + WORD[c.want] + '</b>. ' + (c.why || '') }) : null])); }); out.replaceChildren.apply(out, kids); }
    s.shown = draw; Object.keys(s.files).forEach(function (k) { var lock = (spec.lock || []).indexOf(k) >= 0, h = el('div', { class: 'cd-file' }, [el('div', { class: 'cd-name' }, [el('b', { text: k }), lock ? el('span', { text: 'read only' }) : null])]); box.appendChild(h); var n = s.files[k].split('\n').length; eds[k] = root.createEditor(h, { value: s.files[k], lang: /json$/.test(k) ? 'json' : 'js', readOnly: lock, minLines: Math.min(n, 4), maxLines: Math.max(n + 6, 18), label: k, onChange: function (v) { s.files[k] = v; clearTimeout(timer); timer = setTimeout(function () { s.run(draw); }, 600); } }); });
    box.appendChild(el('h4', { text: 'What the agent tries, and what your rules do' })); box.appendChild(out); s.run(draw);
    return { show: function () { Object.keys(eds).forEach(function (k) { eds[k].setValue ? eds[k].setValue(s.files[k]) : (eds[k].value = s.files[k]); }); draw(); } };
  }
  D.kind('rules', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
