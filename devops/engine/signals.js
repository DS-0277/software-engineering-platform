/*
 * signals.js: everything the observability lessons need on top of observe.js.
 *   opts.metrics(P, w)      history made from functions, see Prom in observe.js
 *   opts.logs(t0, t1)       or a list: [{ t, labels, line }]
 *   opts.traces: [...]      { id, at, spans: [{ id, in, svc, name, at (ms), ms, err, attrs }] }
 *   opts.exporters          { 'api:3000': function (t) { return { 'http_requests_total{code="200"}': 12345 }; } } answer /metrics,
 *                           and are scraped every 15 seconds as prometheus.yml says
 *   opts.trouble            [[from, to, 'what happened']] real trouble, drawn behind the alert history
 *   CAFE.watch({ ... })     three hours in the life of the café's services, with the changes you name
 */
(function () {
  'use strict';
  var OPS = window.OPS, fail = OPS.fail, flags = OPS.flags, list = OPS.list;
  OPS.onNew(function (w, o) { if (o.metrics) o.metrics(w.prom, w); if (typeof o.logs === 'function') w.logs = o.logs(-10800, 0).sort(function (a, b) { return a.t - b.t; }); w.traces = list(o.traces); w.up = {}; });

  /* ---------------------------------------------- scraping */
  function parse(k) { var m = /^([\w:]+)(?:\{(.*)\})?$/.exec(k), L = {}; (m[2] || '').replace(/(\w+)="([^"]*)"/g, function (_, a, b) { L[a] = b; }); return { n: m[1], L: L }; }
  function config(w) { var t = w.read('prometheus.yml'); if (t === null) return null; try { return window.jsyaml.load(t) || {}; } catch (e) { return null; } }
  function relabel(rules, n, L) {
    var X = Object.assign({ __name__: n }, L); for (var i = 0; i < rules.length; i++) { var r = rules[i], re = new RegExp('^(?:' + (r.regex === undefined ? '(.*)' : r.regex) + ')$'), a = r.action || 'replace', v = list(r.source_labels).map(function (k) { return X[k] || ''; }).join(r.separator || ';'); if (a === 'labeldrop') Object.keys(X).forEach(function (k) { if (k !== '__name__' && re.test(k)) delete X[k]; }); else if (a === 'labelkeep') Object.keys(X).forEach(function (k) { if (k !== '__name__' && !re.test(k)) delete X[k]; }); else if (a === 'drop') { if (re.test(v)) return null; } else if (a === 'keep') { if (!re.test(v)) return null; } else if (a === 'replace' && re.test(v) && r.target_label) X[r.target_label] = v.replace(re, r.replacement === undefined ? '$1' : r.replacement); }
    var nm = X.__name__; delete X.__name__; return { n: nm, L: X };
  }
  function scrape(w) {
    var c = config(w), E = w.opts.exporters; if (!E || !c) return; list(c.scrape_configs).forEach(function (s) { var iv = OPS.secs(String(s.scrape_interval || (c.global || {}).scrape_interval || '1m')); if (w.now % Math.max(5, iv)) return; list(s.static_configs).forEach(function (st) { list(st.targets).forEach(function (t) {
      var fn = E[t], base = Object.assign({ job: s.job_name, instance: t }, st.labels), ok = !!fn && (s.metrics_path || '/metrics') === (fn.path || '/metrics'); w.up[s.job_name + ' ' + t] = ok; w.prom.sample('up', base, ok ? 1 : 0); if (!ok) return; var S = fn(w.now), sum = {}; Object.keys(S).forEach(function (k) { var p = parse(k), r = relabel(list(s.metric_relabel_configs), p.n, p.L); if (!r) return; var id = r.n + JSON.stringify(r.L); sum[id] = sum[id] || { r: r, v: 0 }; sum[id].v += S[k]; }); Object.keys(sum).forEach(function (id) { w.prom.sample(sum[id].r.n, Object.assign({}, sum[id].r.L, base), sum[id].v); });
    }); }); });
  }
  OPS.onTick(function (w) { if (w.opts.exporters && w.now % 5 === 0) scrape(w); });
  OPS.route(function (w, r) { var E = w.opts.exporters, f = E && E[r.host + ':' + (r.port || 80)]; if (!f) return null; if (r.path !== (f.path || '/metrics')) return { status: 404, body: 'Not found. Try ' + (f.path || '/metrics') + '\n' }; var S = f(w.now), seen = {}; return { status: 200, body: Object.keys(S).map(function (k) { var n = parse(k).n, h = seen[n] ? '' : '# TYPE ' + n + (/_total$|_count$|_sum$|_bucket$/.test(n) ? ' counter' : ' gauge') + '\n'; seen[n] = 1; return h + k + ' ' + S[k]; }).join('\n') + '\n' }; });

  /* ---------------------------------------------- when would these alerts have fired? */
  OPS.alertHistory = function (w, text, span) {
    span = span || 10800; var Y; try { Y = typeof text === 'string' ? window.jsyaml.load(text) : text; } catch (e) { return []; } var out = [], st = 60, t1 = Math.floor(w.now / st) * st;
    list((Y || {}).groups).forEach(function (g) { list(g.rules).forEach(function (r) { if (!r || !r.alert || !r.expr) return; var hold = r['for'] ? OPS.secs(String(r['for'])) : 0, q = OPS.promQuery(w, r.expr, { start: t1 - span, step: st, end: t1 }), on = {}, F = []; if (q.error) return void out.push({ name: r.alert, error: q.error, fired: [], labels: r.labels || {} }); list(q.result).forEach(function (s) { var a = null, last = null; list(s.p).concat([[1e18]]).forEach(function (p) { if (last !== null && p[0] - last > st + 1) { if (last - a >= hold) for (var t = a + hold; t <= last; t += st) on[t] = 1; a = null; } if (a === null) a = p[0]; last = p[0]; }); }); var T = Object.keys(on).map(Number).sort(function (a, b) { return a - b; }); T.forEach(function (t) { var z = F[F.length - 1], u = t - 1000000; if (z && u - z[1] <= st + 1) z[1] = u; else F.push([u, u]); }); out.push({ name: r.alert, fired: F, labels: r.labels || {} }); }); });
    return out;
  };
  // how good are they? late = seconds until the first alert, missed trouble, false alarms
  OPS.alertScore = function (w, text, only) {
    var T = list(w.opts.trouble), H = OPS.alertHistory(w, text).filter(function (h) { return !only || only.test(h.name); }), F = [].concat.apply([], H.map(function (h) { return h.fired; })), miss = [], late = 0; T.forEach(function (t) { var f = F.filter(function (x) { return x[1] >= t[0] && x[0] <= t[1] + 120; }).map(function (x) { return Math.max(0, x[0] - t[0]); }).sort(function (a, b) { return a - b; }); if (!f.length) miss.push(t[2]); else late = Math.max(late, f[0]); });
    var wrong = F.filter(function (x) { return !T.some(function (t) { return x[1] >= t[0] && x[0] <= t[1] + 900; }); }); return { missed: miss, late: late, wrong: wrong.length, hist: H, error: H.filter(function (h) { return h.error; }).map(function (h) { return h.error; })[0] };
  };

  /* ---------------------------------------------- OpenTelemetry Collector */
  OPS.command(['otelcol', 'otelcol-contrib'], function (a, io, w) {
    var f = flags(a, {}, []), p = String(f.config || '').replace(/^file:/, ''), t, Y; if (f._[0] !== 'validate') fail('(This console knows otelcol validate --config=FILE)'); t = w.read(p); if (t === null) fail('Error: failed to get config: cannot resolve the configuration: open ' + p + ': no such file or directory'); try { Y = window.jsyaml.load(t) || {}; } catch (e) { fail('Error: cannot unmarshal the configuration: yaml: line ' + (e.mark.line + 1) + ': ' + e.reason); }
    var bad = [], K = { receivers: 'otlp prometheus filelog hostmetrics jaeger zipkin'.split(' '), processors: 'batch memory_limiter tail_sampling probabilistic_sampler attributes resource filter transform redaction k8sattributes resourcedetection'.split(' '), exporters: 'otlp otlphttp prometheusremotewrite prometheus debug file loki'.split(' '), extensions: 'health_check pprof'.split(' '), connectors: 'spanmetrics count routing'.split(' ') };
    Object.keys(Y).forEach(function (s) { if (s === 'service') return; if (!K[s]) return void bad.push("'' has invalid keys: " + s); Object.keys(Y[s] || {}).forEach(function (c) { if (K[s].indexOf(c.split('/')[0]) < 0) bad.push("'" + s + "' unknown type: \"" + c.split('/')[0] + '" for id: "' + c + '" (valid values: [' + K[s].join(' ') + '])'); }); });
    var P = (Y.service || {}).pipelines; if (!P || !Object.keys(P).length) bad.push('service must have at least one pipeline'); Object.keys(P || {}).forEach(function (n) { if (!/^(traces|metrics|logs)(\/|$)/.test(n)) bad.push('service::pipelines::' + n + ': unknown signal'); ['receivers', 'processors', 'exporters'].forEach(function (s) { var L = list((P[n] || {})[s]); if (!L.length && s !== 'processors') bad.push('service::pipelines::' + n + ': must have at least one ' + s.slice(0, -1)); L.forEach(function (c) { if (!((Y[s] || {})[c] !== undefined || (Y.connectors || {})[c] !== undefined)) bad.push('service::pipelines::' + n + ': references ' + s.slice(0, -1) + ' "' + c + '" which is not configured'); }); }); });
    if (bad.length) fail('Error: ' + bad.join('\nError: ')); w.otelOk = p;
  });
  // which traces would the sampling rules of a Collector keep?
  OPS.sampled = function (w, text) {
    var Y; try { Y = window.jsyaml.load(text) || {}; } catch (e) { return null; } var used = {}, P = (Y.service || {}).pipelines || {}; Object.keys(P).forEach(function (n) { if (/^traces/.test(n)) list((P[n] || {}).processors).forEach(function (c) { used[c] = 1; }); });
    var k = Object.keys(used).filter(function (c) { return /^(tail_sampling|probabilistic_sampler)/.test(c); })[0], c = k && (Y.processors || {})[k]; return w.traces.filter(function (t) { if (!k) return true; if (/^prob/.test(k)) return OPS.hash(t.id) % 100 < +(c || {}).sampling_percentage; return list((c || {}).policies).some(function (p) { var ms = t.spans[0].ms; if (p.type === 'always_sample') return true; if (p.type === 'status_code') return t.spans.some(function (s) { return s.err; }) && list((p.status_code || {}).status_codes).indexOf('ERROR') >= 0; if (p.type === 'latency') return ms >= +(p.latency || {}).threshold_ms; if (p.type === 'probabilistic') return OPS.hash(t.id) % 100 < +(p.probabilistic || {}).sampling_percentage; return false; }); });
  };

  /* ---------------------------------------------- three hours at the café */
  var C = window.CAFE; function share(m) { return function (t, le) { var x = m(t); return 1 - Math.exp(-0.693 * Math.pow(le / x, 1.6)); }; }
  C.watch = function (o) {
    o = o || {}; function g(k, d) { return typeof o[k] === 'function' ? o[k] : o[k] !== undefined ? function () { return o[k]; } : d; }
    var rps = g('rps', function (t) { return 40 + 12 * Math.sin(t / 2600); }), err = g('err', function () { return 0.002; }), lat = g('lat', function (t, r) { return r === '/orders' ? 0.18 : 0.06; }), mem = g('mem', function () { return 210e6; }), conn = g('conn', function (t) { return 18 + 4 * Math.sin(t / 700); }), queue = g('queue', function () { return 3; }), disk = g('disk', function () { return 0.45; }), up = g('up', function () { return 1; }), cpu = g('cpu', function () { return 0.35; }), sold = g('sold', null);
    var R = { '/menu': 0.7, '/orders': 0.2, '/login': 0.1 }, I = ['api-1', 'api-2', 'api-3'];
    return { metrics: function (P) {
      I.forEach(function (i) { Object.keys(R).forEach(function (r) { var q = function (t) { return up(t, i) ? rps(t, r) * R[r] / I.reduce(function (n, x) { return n + (up(t, x) ? 1 : 0); }, 0) : 0; }; P.counter('http_requests_total', { job: 'api', instance: i, route: r, code: '200' }, function (t) { return q(t) * (1 - err(t, r, i)); }); P.counter('http_requests_total', { job: 'api', instance: i, route: r, code: '500' }, function (t) { return q(t) * err(t, r, i); }); }); P.gauge('up', { job: 'api', instance: i }, function (t) { return up(t, i) ? 1 : 0; }); P.gauge('process_resident_memory_bytes', { job: 'api', instance: i }, function (t) { return mem(t, i); }); P.counter('process_cpu_seconds_total', { job: 'api', instance: i }, function (t) { return cpu(t, i); }); });
      Object.keys(R).forEach(function (r) { var q = function (t) { return rps(t, r) * R[r]; }; P.hist('http_request_duration_seconds', { job: 'api', route: r }, q, share(function (t) { return lat(t, r); })); P.counter('http_request_duration_seconds_sum', { job: 'api', route: r }, function (t) { return q(t) * lat(t, r) * 1.25; }); });
      P.gauge('pg_stat_activity_count', { job: 'db', instance: 'db-1' }, conn); P.gauge('pg_settings_max_connections', { job: 'db', instance: 'db-1' }, 100); P.gauge('orders_queue_length', { job: 'worker', queue: 'orders' }, queue); P.counter('orders_total', { job: 'api' }, sold || function (t) { return rps(t, '/orders') * 0.2 * (1 - err(t, '/orders', 'api-1')) * 0.5; });
      ['web-1', 'db-1'].forEach(function (n) { P.gauge('node_filesystem_size_bytes', { job: 'node', instance: n, mountpoint: '/' }, 40e9); P.gauge('node_filesystem_avail_bytes', { job: 'node', instance: n, mountpoint: '/' }, function (t) { return 40e9 * (1 - disk(t, n)); }); });
      if (o.more) o.more(P);
    } };
  };
  // spans as short lists: [id, inside of, service, name, start, ms, error?, attributes?]
  C.trace = function (id, S) { return { id: id, spans: S.map(function (x) { return { id: x[0], 'in': x[1], svc: x[2], name: x[3], at: x[4], ms: x[5], err: !!x[6], attrs: x[7] }; }) }; };
  // log lines as JSON: CAFE.logs(count, function (i, t) { return [labels, object, t?]; })
  C.logs = function (n, f) { return function (t0, t1) { var L = []; for (var i = 0; i < n; i++) { var t = Math.round(t0 + (t1 - t0) * i / n), x = f(i, t); if (!x) continue; [].concat(x).forEach(function (y) { L.push({ t: y.t === undefined ? t : y.t, labels: y.labels, line: typeof y.line === 'string' ? y.line : JSON.stringify(y.line) }); }); } return L; }; };
})();
