/*
 * design-kit/core.js — the shared heart of the Software Architecture and System Design courses.
 * Pure JavaScript with no DOM, so it runs in the browser AND in Node (tests/verify.js uses it).
 *
 *   DK.TYPES                 the component catalogue (what can go on a design canvas)
 *   DK.rng(seed)             seeded random numbers: the same seed gives the same run, every time
 *   DK.simulate(design, o)   push requests through a design and measure latency, errors, load and cost
 *   DK.checkDesign(d, rub)   score a design against a rubric (used by "design" exercises)
 *   DK.graph(design)         small helpers for walking a design (paths, chains, single points of failure)
 *
 * A design looks like this:
 *   { nodes: [{ id: 'web', type: 'service', x: 300, y: 120, label: 'Web app', props: { replicas: 2 } }],
 *     edges: [{ from: 'users', to: 'web' }, { from: 'web', to: 'jobs', mode: 'async' }] }
 */
(function (root) {
  'use strict';
  var DK = root.DK = root.DK || {};

  /* ------------------------------------------------------------------ catalogue */
  // cap: requests per second ONE instance handles (0 = practically unlimited) · ms: average work time · cost: $ per instance per month
  DK.TYPES = {
    person:      { label: 'Person',          group: 'people',   color: '#0e7490', shape: 'person',  ms: 0,  cap: 0,    cost: 0,   desc: 'A user or role who uses the system.' },
    client:      { label: 'Users',           group: 'people',   color: '#0e7490', shape: 'person',  ms: 0,  cap: 0,    cost: 0,   desc: 'The people (or devices) sending requests.' },
    system:      { label: 'Software system', group: 'c4',       color: '#1e3a8a', shape: 'box',     ms: 0,  cap: 0,    cost: 0,   desc: 'A whole software system, seen from outside (C4 level 1).' },
    external:    { label: 'External system', group: 'c4',       color: '#6b7280', shape: 'box',     ms: 120, cap: 500, cost: 0,   desc: 'A system someone else runs: payments, email, maps. You cannot change it.' },
    webapp:      { label: 'Web / mobile app', group: 'app',     color: '#2563eb', shape: 'screen',  ms: 0,  cap: 0,    cost: 0,   desc: 'The part users see: a website or a phone app.' },
    module:      { label: 'Module',          group: 'app',      color: '#7c3aed', shape: 'box',     ms: 2,  cap: 5000, cost: 0,   desc: 'A part of one program with a clear job and a boundary.' },
    dns:         { label: 'DNS',             group: 'edge',     color: '#0891b2', shape: 'globe',   ms: 2,  cap: 0,    cost: 5,   desc: 'Turns a name like shop.example.com into an address.' },
    cdn:         { label: 'CDN',             group: 'edge',     color: '#0891b2', shape: 'globe',   ms: 8,  cap: 0,    cost: 80,  desc: 'Servers near users that keep copies of files and pages.', props: { hitRate: 0.8 } },
    lb:          { label: 'Load balancer',   group: 'edge',     color: '#4f46e5', shape: 'diamond', ms: 1,  cap: 20000, cost: 25, desc: 'Spreads requests across several servers and skips broken ones.' },
    gateway:     { label: 'API gateway',     group: 'edge',     color: '#4f46e5', shape: 'diamond', ms: 3,  cap: 8000, cost: 60,  desc: 'One front door for many services: routing, auth, rate limits.' },
    service:     { label: 'Service',         group: 'app',      color: '#2563eb', shape: 'rack',    ms: 40, cap: 50,   cost: 70,  desc: 'A server program that does the work. Add replicas to handle more load.', props: { replicas: 1 } },
    worker:      { label: 'Worker',          group: 'app',      color: '#2563eb', shape: 'rack',    ms: 80, cap: 25,   cost: 70,  desc: 'Does background jobs taken from a queue.', props: { replicas: 1 } },
    cache:       { label: 'Cache',           group: 'data',     color: '#d97706', shape: 'cube',    ms: 1,  cap: 20000, cost: 90, desc: 'Fast memory that keeps recent answers so the database is asked less.', props: { hitRate: 0.8, replicas: 1 } },
    db:          { label: 'Database',        group: 'data',     color: '#059669', shape: 'cylinder', ms: 10, cap: 400,  cost: 300, desc: 'Keeps the data safe. The primary takes all the writes.', props: { replicas: 1 } },
    replica:     { label: 'Read replica',    group: 'data',     color: '#10b981', shape: 'cylinder', ms: 10, cap: 400,  cost: 300, desc: 'A copy of the database that serves reads.', props: { replicas: 1 } },
    queue:       { label: 'Queue',           group: 'async',    color: '#be185d', shape: 'tube',    ms: 2,  cap: 10000, cost: 40, desc: 'Holds messages until a worker is ready for them.' },
    stream:      { label: 'Event stream',    group: 'async',    color: '#be185d', shape: 'tube',    ms: 3,  cap: 20000, cost: 120, desc: 'An append-only log of events that many consumers can read.' },
    objectstore: { label: 'Object storage',  group: 'data',     color: '#059669', shape: 'bucket',  ms: 40, cap: 5000, cost: 25,  desc: 'Stores big files (images, videos, backups) cheaply.' },
    search:      { label: 'Search index',    group: 'data',     color: '#059669', shape: 'cube',    ms: 20, cap: 300,  cost: 200, desc: 'Finds documents by words and filters, fast.', props: { replicas: 1 } },
    auth:        { label: 'Identity provider', group: 'app',    color: '#9333ea', shape: 'box',     ms: 20, cap: 600,  cost: 50,  desc: 'Signs users in and issues tokens.' }
  };
  DK.typeOf = function (t) { return DK.TYPES[t] || { label: t, color: '#6b7280', shape: 'box', ms: 5, cap: 100, cost: 0, desc: '' }; };
  DK.SCALED = { service: 1, worker: 1, cache: 1, db: 1, replica: 1, search: 1, lb: 1 };   // types whose "replicas" means more instances

  /* ------------------------------------------------------------------ random */
  DK.rng = function (seed) {
    var a = (seed >>> 0) || 1;
    function next() {   // mulberry32
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next: next,
      exp: function (mean) { return mean <= 0 ? 0 : -Math.log(1 - next()) * mean; },
      chance: function (p) { return next() < p; }
    };
  };

  /* ------------------------------------------------------------------ graph helpers */
  DK.clone = function (d) { return JSON.parse(JSON.stringify(d || { nodes: [], edges: [] })); };
  DK.graph = function (design) {
    var nodes = (design && design.nodes) || [], edges = (design && design.edges) || [];
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var out = {}, inn = {};
    nodes.forEach(function (n) { out[n.id] = []; inn[n.id] = []; });
    edges.forEach(function (e) {
      if (!byId[e.from] || !byId[e.to]) return;
      out[e.from].push(e);
      inn[e.to].push(e);
    });
    function prop(n, k) {
      if (n.props && n.props[k] != null) return n.props[k];
      var t = DK.typeOf(n.type);
      return t.props && t.props[k] != null ? t.props[k] : (k === 'replicas' ? 1 : undefined);
    }
    function ofType(t) {
      var list = Array.isArray(t) ? t : [t];
      return nodes.filter(function (n) { return list.indexOf(n.type) !== -1; });
    }
    function reachable(fromId, opts) {
      opts = opts || {};
      var seen = {}, stack = [fromId];
      while (stack.length) {
        var id = stack.pop();
        if (seen[id]) continue;
        seen[id] = true;
        (out[id] || []).forEach(function (e) { if (!opts.syncOnly || e.mode !== 'async') stack.push(e.to); });
      }
      return seen;
    }
    // is there a route that visits nodes of these types in this order (other nodes may sit between)?
    function hasPath(types) {
      var starts = ofType(types[0]);
      function from(id, k) {
        if (k === types.length) return true;
        var want = types[k];
        var reach = reachable(id);
        delete reach[id];
        return Object.keys(reach).some(function (rid) {
          var n = byId[rid];
          return (Array.isArray(want) ? want.indexOf(n.type) !== -1 : n.type === want) && from(rid, k + 1);
        });
      }
      return starts.some(function (s) { return from(s.id, 1); });
    }
    function edgeBetween(a, b) {
      return edges.some(function (e) {
        var f = byId[e.from], t = byId[e.to];
        return f && t && (Array.isArray(a) ? a.indexOf(f.type) !== -1 : f.type === a) && (Array.isArray(b) ? b.indexOf(t.type) !== -1 : t.type === b);
      });
    }
    // the longest chain of synchronous calls between nodes of the given types
    function longestSyncChain(types) {
      var memo = {};
      function depth(id, visiting) {
        if (memo[id] != null) return memo[id];
        if (visiting[id]) return 0;
        visiting[id] = true;
        var best = 0;
        (out[id] || []).forEach(function (e) {
          if (e.mode === 'async') return;
          var t = byId[e.to];
          if (types.indexOf(t.type) === -1) return;
          best = Math.max(best, depth(e.to, visiting));
        });
        delete visiting[id];
        memo[id] = best + 1;
        return memo[id];
      }
      var m = 0;
      ofType(types).forEach(function (n) { m = Math.max(m, depth(n.id, {})); });
      return m;
    }
    // nodes that, if they die, cut the users off (no other instance and no sibling doing the same job)
    function singlePoints(types) {
      return ofType(types).filter(function (n) {
        if (prop(n, 'replicas') >= 2) return false;
        // a sibling of the same type behind the same parent counts as a spare
        var parents = (inn[n.id] || []).map(function (e) { return e.from; });
        var spare = parents.some(function (p) {
          return out[p].some(function (e) { return e.to !== n.id && byId[e.to].type === n.type; });
        });
        // a database with a read replica connected to it has a standby
        if (n.type === 'db' && (out[n.id] || []).some(function (e) { return byId[e.to].type === 'replica'; })) spare = true;
        return !spare;
      });
    }
    function cycles() {
      var color = {}, found = [];
      function dfs(id, stack) {
        color[id] = 1;
        stack.push(id);
        (out[id] || []).forEach(function (e) {
          if (color[e.to] === 1) found.push(stack.slice(stack.indexOf(e.to)).concat(e.to));
          else if (!color[e.to]) dfs(e.to, stack);
        });
        stack.pop();
        color[id] = 2;
      }
      nodes.forEach(function (n) { if (!color[n.id]) dfs(n.id, []); });
      return found;
    }
    return { nodes: nodes, edges: edges, byId: byId, out: out, inn: inn, prop: prop, ofType: ofType, reachable: reachable,
      hasPath: hasPath, edgeBetween: edgeBetween, longestSyncChain: longestSyncChain, singlePoints: singlePoints, cycles: cycles };
  };

  /* ------------------------------------------------------------------ simulation */
  /*
   * DK.simulate(design, { rps, seconds, seed, entry, down: { nodeId: true }, slow: { nodeId: 3 },
   *                       timeoutMs, maxWaitMs, hopMs, trace, readShare })
   * Requests arrive at random (a Poisson stream) at the entry node and travel along the edges:
   *   - a load balancer or gateway sends each request to ONE healthy child (round robin)
   *   - a cache or CDN answers a share of requests itself (its hit rate); the rest go on to its children
   *   - a service calls every synchronous child in turn and waits; asynchronous children are told and not waited for
   *   - reads (readShare of requests) to a database with read replicas are spread across the database and its healthy replicas;
   *     writes always go to the database (the primary). Arrows out of a database (to its replicas) show replication, not requests
   * Every node is a queue in front of (replicas × instances) workers. A request that waits too long is turned away.
   * Returns { sent, ok, errors, errorRate, throughput, p50, p95, p99, mean, cost, nodes: { id: { util, handled, failed } }, traces }
   */
  DK.simulate = function (design, o) {
    o = o || {};
    var G = DK.graph(design);
    var R = DK.rng(o.seed == null ? 7 : o.seed);
    var seconds = o.seconds || 20;
    var rps = o.rps == null ? 100 : o.rps;
    var timeout = o.timeoutMs || 2000;
    var maxWait = o.maxWaitMs || 1000;
    var hop = o.hopMs == null ? 1 : o.hopMs;
    var readShare = o.readShare == null ? 0.8 : o.readShare;
    var down = o.down || {}, slow = o.slow || {};
    var entry = o.entry ? G.byId[o.entry] : (G.ofType(['client', 'person'])[0] || G.nodes[0]);
    var st = {};
    G.nodes.forEach(function (n) {
      var t = DK.typeOf(n.type);
      var inst = DK.SCALED[n.type] ? Math.max(1, Math.round(G.prop(n, 'replicas'))) : 1;
      var killed = Math.min(inst, (o.killed && o.killed[n.id]) || 0);
      var cap = n.props && n.props.cap != null ? n.props.cap : t.cap;
      var ms = (n.props && n.props.ms != null ? n.props.ms : t.ms) * (slow[n.id] || 1);
      // workers per instance so that cap = workers / (ms/1000)
      var per = cap > 0 && ms > 0 ? Math.max(1, Math.round(cap * ms / 1000)) : 0;
      var workers = [];
      for (var i = 0; i < (inst - killed) * per; i++) workers.push(0);
      st[n.id] = { n: n, t: t, ms: ms, workers: workers, unlimited: per === 0, busy: 0, handled: 0, failed: 0, rr: 0, inst: inst, live: inst - killed,
        hit: G.prop(n, 'hitRate') };
    });
    var lat = [], sent = 0, ok = 0, errs = 0, traces = [];

    function isDown(id) { return down[id] || (st[id] && !st[id].unlimited && st[id].workers.length === 0); }

    function work(s, t) {
      if (s.unlimited) return { ok: true, t: t + R.exp(s.ms) };
      if (!s.workers.length) return { ok: false, t: t };
      var k = 0;
      for (var i = 1; i < s.workers.length; i++) if (s.workers[i] < s.workers[k]) k = i;
      var start = Math.max(t, s.workers[k]);
      if (start - t > maxWait) return { ok: false, t: t, rejected: true };
      var d = R.exp(s.ms);
      s.workers[k] = start + d;
      s.busy += d;
      return { ok: true, t: start + d };
    }

    function visit(id, t, path, isRead) {
      var s = st[id];
      if (!s || down[id]) { if (s) s.failed++; return { ok: false, t: t + hop }; }
      var w = work(s, t);
      if (path) path.push({ id: id, t0: t, t1: w.t });
      if (!w.ok) { s.failed++; return { ok: false, t: w.t }; }
      s.handled++;
      var now = w.t;
      var kids = G.out[id] || [];
      var sync = kids.filter(function (e) { return e.mode !== 'async'; });
      var type = s.n.type;
      if (!sync.length) return { ok: true, t: now };
      if (type === 'lb' || type === 'gateway' || type === 'dns') {
        // one healthy child, round robin; a load balancer skips children that are down (health checks)
        var healthy = sync.filter(function (e) { return !isDown(e.to); });
        if (!healthy.length) { s.failed++; return { ok: false, t: now }; }
        var pick = healthy[s.rr++ % healthy.length];
        return visit(pick.to, now + hop, path, isRead);
      }
      if (type === 'db' || type === 'replica') return { ok: true, t: now };   // data stores answer; replication arrows are not request paths
      if ((type === 'cache' || type === 'cdn') && R.chance(s.hit == null ? 0.8 : s.hit)) return { ok: true, t: now };
      for (var i = 0; i < sync.length; i++) {
        var to = sync[i].to;
        // a read to a database that has read replicas may be served by any healthy copy
        if (isRead && st[to].n.type === 'db') {
          var copies = [to].concat((G.out[to] || []).filter(function (e) { return st[e.to].n.type === 'replica' && !isDown(e.to); }).map(function (e) { return e.to; }));
          if (isDown(to)) copies = copies.slice(1);
          if (copies.length) to = copies[st[to].rr++ % copies.length];
        }
        var r = visit(to, now + hop, path, isRead);
        if (!r.ok) { return { ok: false, t: r.t }; }
        now = r.t + hop;
      }
      return { ok: true, t: now };
    }

    if (!entry) return { sent: 0, ok: 0, errors: 0, errorRate: 0, throughput: 0, p50: 0, p95: 0, p99: 0, mean: 0, cost: DK.cost(design), nodes: {}, traces: [] };
    var t = 0;
    var end = seconds * 1000;
    var traceEvery = o.trace ? Math.max(1, Math.round(rps * seconds / (o.trace || 200))) : 0;
    while (rps > 0) {
      t += R.exp(1000 / rps);
      if (t > end) break;
      sent++;
      var path = traceEvery && sent % traceEvery === 0 ? [] : null;
      var r = visit(entry.id, t, path, R.chance(readShare));
      var took = r.t - t;
      if (r.ok && took <= timeout) { ok++; lat.push(took); } else errs++;
      if (path) traces.push({ t: t, ok: r.ok && took <= timeout, hops: path });
    }
    lat.sort(function (a, b) { return a - b; });
    function pct(p) { return lat.length ? lat[Math.min(lat.length - 1, Math.floor(p * lat.length))] : 0; }
    var nodes = {};
    Object.keys(st).forEach(function (id) {
      var s = st[id];
      var cap = s.workers.length * seconds * 1000;
      nodes[id] = { util: s.unlimited ? 0 : (cap ? Math.min(1, s.busy / cap) : (s.handled || s.failed ? 1 : 0)), handled: s.handled, failed: s.failed, live: s.live, inst: s.inst };
    });
    var mean = lat.length ? lat.reduce(function (a, b) { return a + b; }, 0) / lat.length : 0;
    return {
      sent: sent, ok: ok, errors: errs, errorRate: sent ? errs / sent : 0, throughput: ok / seconds,
      p50: pct(0.5), p95: pct(0.95), p99: pct(0.99), mean: mean, cost: DK.cost(design), nodes: nodes, traces: traces
    };
  };

  // monthly cost of a design in dollars
  DK.cost = function (design) {
    var G = DK.graph(design);
    return G.nodes.reduce(function (sum, n) {
      var t = DK.typeOf(n.type);
      var inst = DK.SCALED[n.type] ? Math.max(1, Math.round(G.prop(n, 'replicas'))) : 1;
      return sum + (n.props && n.props.cost != null ? n.props.cost : t.cost) * inst;
    }, 0);
  };

  // availability of components in a row (all must work) and side by side (any one is enough)
  DK.serial = function (list) { return list.reduce(function (a, b) { return a * b; }, 1); };
  DK.parallel = function (a, n) { return 1 - Math.pow(1 - a, n); };
  DK.downtime = function (a) {   // per year, as text
    var min = (1 - a) * 365.25 * 24 * 60;
    if (min >= 1440 * 2) return (min / 1440).toFixed(1) + ' days';
    if (min >= 120) return (min / 60).toFixed(1) + ' hours';
    if (min >= 2) return Math.round(min) + ' minutes';
    return Math.round(min * 60) + ' seconds';
  };

  /* ------------------------------------------------------------------ rubric */
  /*
   * A rubric is a list of checks. Each check has text (what is being checked), why (shown when it fails),
   * and ONE of these:
   *   has: 'db' | ['db','replica'], min: 1, max          at least (and at most) this many nodes of these types
   *   path: ['client','service','db']                    a route that visits these types in this order
   *   noPath: [...]                                      no such route
   *   edge: ['service','db'] / noEdge: [...]             a direct arrow between these types (or none)
   *   asyncEdge: ['service','queue']                     a direct arrow that is asynchronous
   *   noSpof: ['service','db']                           none of these is a single point of failure
   *   maxSyncChain: { types: [...], max: 3 }             no synchronous call chain longer than max
   *   noCycles: true                                     no dependency cycles
   *   prop: { type, key, min, max }                      every node of type has props[key] in range
   *   sim: { rps, seconds, seed, p99Max, errorMax, costMax, down, killed }   a simulation must meet targets
   *   test: function (design, G) { return true/false }   anything else
   */
  DK.checkDesign = function (design, rubric) {
    var G = DK.graph(design);
    var items = (rubric || []).map(function (c) {
      var ok = false, detail = '';
      try {
        if (c.has) {
          var n = G.ofType(c.has).length;
          ok = n >= (c.min == null ? 1 : c.min) && (c.max == null || n <= c.max);
        } else if (c.path) ok = G.hasPath(c.path);
        else if (c.noPath) ok = !G.hasPath(c.noPath);
        else if (c.edge) ok = G.edgeBetween(c.edge[0], c.edge[1]);
        else if (c.noEdge) ok = !G.edgeBetween(c.noEdge[0], c.noEdge[1]);
        else if (c.asyncEdge) ok = G.edges.some(function (e) {
          var f = G.byId[e.from], t = G.byId[e.to];
          return f && t && e.mode === 'async' && [].concat(c.asyncEdge[0]).indexOf(f.type) !== -1 && [].concat(c.asyncEdge[1]).indexOf(t.type) !== -1;
        });
        else if (c.noSpof) {
          var sp = G.singlePoints(c.noSpof);
          ok = sp.length === 0;
          if (!ok) detail = 'Single point of failure: ' + sp.map(function (s) { return s.label || DK.typeOf(s.type).label; }).join(', ') + '.';
        } else if (c.maxSyncChain) {
          var len = G.longestSyncChain(c.maxSyncChain.types);
          ok = len <= c.maxSyncChain.max;
          detail = 'Longest chain: ' + len + '.';
        } else if (c.noCycles) {
          var cy = G.cycles();
          ok = cy.length === 0;
          if (!ok) detail = 'Cycle: ' + cy[0].map(function (id) { return G.byId[id].label || id; }).join(' → ') + '.';
        } else if (c.prop) {
          var list = G.ofType(c.prop.type);
          ok = list.length > 0 && list.every(function (nd) {
            var v = G.prop(nd, c.prop.key);
            return v != null && (c.prop.min == null || v >= c.prop.min) && (c.prop.max == null || v <= c.prop.max);
          });
        } else if (c.sim) {
          var r = DK.simulate(design, c.sim);
          ok = (c.sim.p99Max == null || r.p99 <= c.sim.p99Max) && (c.sim.errorMax == null || r.errorRate <= c.sim.errorMax) &&
            (c.sim.costMax == null || r.cost <= c.sim.costMax) && r.sent > 0;
          detail = 'Simulated: p99 ' + Math.round(r.p99) + ' ms, errors ' + (r.errorRate * 100).toFixed(2) + '%, cost $' + Math.round(r.cost) + '/month.';
        } else if (typeof c.test === 'function') ok = !!c.test(design, G);
      } catch (e) { ok = false; detail = e.message; }
      return { ok: ok, text: c.text, why: c.why || '', detail: detail };
    });
    var passed = items.filter(function (i) { return i.ok; }).length;
    return { items: items, passed: passed, total: items.length, ok: items.length > 0 && passed === items.length };
  };

  /* ------------------------------------------------------------------ numbers */
  // "2.5k", "3M", "1,200", "40%" -> numbers
  DK.parseNumber = function (s) {
    if (typeof s === 'number') return s;
    var m = String(s || '').trim().replace(/,/g, '').match(/^(-?[0-9]*\.?[0-9]+)\s*(k|m|b|t|%|thousand|million|billion)?$/i);
    if (!m) return NaN;
    var v = parseFloat(m[1]);
    var u = (m[2] || '').toLowerCase();
    if (u === 'k' || u === 'thousand') v *= 1e3;
    else if (u === 'm' || u === 'million') v *= 1e6;
    else if (u === 'b' || u === 'billion') v *= 1e9;
    else if (u === 't') v *= 1e12;
    else if (u === '%') v /= 100;
    return v;
  };
  DK.inRange = function (v, ex) {
    if (isNaN(v)) return false;
    if (ex.range) return v >= ex.range[0] && v <= ex.range[1];
    var tol = ex.tolerance == null ? 0.25 : ex.tolerance;
    return Math.abs(v - ex.answer) <= Math.abs(ex.answer) * tol;
  };
  DK.fmt = function (v) {
    var a = Math.abs(v);
    if (a >= 1e9) return +(v / 1e9).toPrecision(3) + 'B';
    if (a >= 1e6) return +(v / 1e6).toPrecision(3) + 'M';
    if (a >= 1e4) return +(v / 1e3).toPrecision(3) + 'k';
    return String(+v.toPrecision(3));
  };
})(typeof window !== 'undefined' ? window : globalThis);
