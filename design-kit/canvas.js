/*
 * design-kit/canvas.js — the design canvas: put components on a board and connect them.
 *
 *   var cv = DK.canvas(host, {
 *     design: {...},            // starting design (copied)
 *     palette: ['client', 'service', 'db'],   // which components the learner may add
 *     readOnly: false,          // true: just show the design (reference answers, diagrams)
 *     height: 360,
 *     onChange: function (design) {},
 *     onNodeClick: function (node) {}         // readOnly only: click a box (used by labs and clickable diagrams)
 *   });
 *   cv.get()  cv.set(design)  cv.setStatus({ id: { util: 0.7, down: true, mark: 'ok'|'bad' } })  cv.el
 *
 * Works with a mouse, a finger and the keyboard: click a component in the palette to add it,
 * drag boxes to move them, select a box to connect, rename, change replicas or delete it.
 */
(function () {
  'use strict';
  var DK = window.DK;
  var NS = 'http://www.w3.org/2000/svg';
  var W = 900, NW = 132, NH = 56;

  function s(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var ICON = { person: '👤', screen: '🖥', box: '▢', globe: '🌐', diamond: '⇄', rack: '▤', cube: '⚡', cylinder: '🛢', tube: '✉', bucket: '🗄' };
  DK.icon = function (type) { return ICON[DK.typeOf(type).shape] || '▢'; };

  DK.canvas = function (host, opts) {
    opts = opts || {};
    var design = DK.clone(opts.design);
    var H = opts.height || 360;
    var ro = !!opts.readOnly;
    var selected = null, selEdge = null, connectFrom = null, status = {};
    var wrap = el('div', { class: 'dk-canvas' + (ro ? ' ro' : '') });
    host.appendChild(wrap);

    // palette
    var pal = null;
    if (!ro) {
      pal = el('div', { class: 'dk-palette', role: 'toolbar', 'aria-label': 'Components you can add' });
      pal.appendChild(el('span', { class: 'dk-pal-label', text: 'Add:' }));
      (opts.palette || Object.keys(DK.TYPES)).forEach(function (t) {
        var ty = DK.typeOf(t);
        pal.appendChild(el('button', { type: 'button', class: 'dk-pal-btn', title: ty.desc, style: '--c:' + ty.color, onclick: function () { addNode(t); } },
          [el('span', { class: 'ico', text: DK.icon(t) }), ty.label]));
      });
      wrap.appendChild(pal);
    }

    var svg = s('svg', { class: 'dk-board', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': opts.ariaLabel || 'System design diagram' });
    svg.appendChild(s('defs', {}, [
      s('marker', { id: 'dkah', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, [s('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#4b5374' })]),
      s('marker', { id: 'dkah2', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, [s('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#4f46e5' })]),
      s('pattern', { id: 'dkgrid', width: 30, height: 30, patternUnits: 'userSpaceOnUse' }, [s('path', { d: 'M30 0 L0 0 0 30', fill: 'none', stroke: '#e3e6f5', 'stroke-width': 1 })])
    ]));
    svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#dkgrid)', class: 'dk-bg' }));
    var gEdges = s('g'), gNodes = s('g');
    svg.appendChild(gEdges);
    svg.appendChild(gNodes);
    wrap.appendChild(svg);

    var tools = el('div', { class: 'dk-tools', 'aria-live': 'polite' });
    if (!ro) wrap.appendChild(tools);
    if (!ro && !design.nodes.length) emptyHint();

    function emptyHint() { tools.innerHTML = ''; tools.appendChild(el('span', { class: 'w-note', text: 'Click a component above to add it. Drag boxes to move them. Select a box to connect it to another.' })); }

    function changed() { draw(); if (opts.onChange) opts.onChange(DK.clone(design)); }
    function nextId(type) { var i = 1; while (design.nodes.some(function (n) { return n.id === type + i; })) i++; return type + i; }
    function addNode(type) {
      var n = design.nodes.length;
      var x = 30 + (n % 5) * 170, y = 30 + Math.floor(n / 5) * 90;
      while (design.nodes.some(function (o) { return Math.abs(o.x - x) < 40 && Math.abs(o.y - y) < 30; })) { x += 24; y += 18; }
      var node = { id: nextId(type), type: type, x: Math.min(W - NW - 10, x), y: Math.min(H - NH - 10, y) };
      var ty = DK.typeOf(type);
      if (ty.props) node.props = JSON.parse(JSON.stringify(ty.props));
      design.nodes.push(node);
      select(node.id);
      changed();
    }
    function nodeById(id) { for (var i = 0; i < design.nodes.length; i++) if (design.nodes[i].id === id) return design.nodes[i]; return null; }
    function labelOf(n) { return n.label || DK.typeOf(n.type).label; }
    function center(n) { return { x: n.x + NW / 2, y: n.y + NH / 2 }; }
    function edgePoint(n, toward) {   // where a line leaves the box
      var c = center(n), dx = toward.x - c.x, dy = toward.y - c.y;
      if (!dx && !dy) return c;
      var sx = (NW / 2) / Math.abs(dx || 1e-9), sy = (NH / 2) / Math.abs(dy || 1e-9);
      var k = Math.min(sx, sy);
      return { x: c.x + dx * k, y: c.y + dy * k };
    }

    function draw() { drawEdges(); drawNodes(); }
    function drawEdges() {
      gEdges.innerHTML = '';
      design.edges.forEach(function (e, i) {
        var a = nodeById(e.from), b = nodeById(e.to);
        if (!a || !b) return;
        var p = edgePoint(a, center(b)), q = edgePoint(b, center(a));
        var on = selEdge === i;
        var line = s('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: 'dk-edge' + (e.mode === 'async' ? ' async' : '') + (on ? ' sel' : ''), 'marker-end': on ? 'url(#dkah2)' : 'url(#dkah)' });
        var hit = s('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: 'dk-edge-hit' });
        var g = s('g', { class: 'dk-edge-g' }, [line, hit]);
        if (e.label) g.appendChild(s('text', { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 - 7, class: 'dk-edge-label' }, [e.label]));
        if (!ro) hit.addEventListener('click', function (ev) { ev.stopPropagation(); selectEdge(i); });
        gEdges.appendChild(g);
      });
    }
    function drawNodes() {
      gNodes.innerHTML = '';
      design.nodes.forEach(function (n) {
        var ty = DK.typeOf(n.type);
        var stt = status[n.id] || {};
        var reps = DK.SCALED[n.type] ? Math.max(1, Math.round((n.props && n.props.replicas) || 1)) : 1;
        var g = s('g', { class: 'dk-node' + (selected === n.id ? ' sel' : '') + (connectFrom === n.id ? ' from' : '') + (stt.down ? ' down' : '') + (stt.mark ? ' ' + stt.mark : ''),
          transform: 'translate(' + n.x + ',' + n.y + ')', tabindex: (ro && !opts.onNodeClick) ? null : 0, role: 'button', 'aria-label': labelOf(n) + (reps > 1 ? ', ' + reps + ' replicas' : '') });
        if (reps > 1) {
          g.appendChild(s('rect', { x: 8, y: -8, width: NW, height: NH, rx: 10, class: 'dk-stack' }));
          g.appendChild(s('rect', { x: 4, y: -4, width: NW, height: NH, rx: 10, class: 'dk-stack' }));
        }
        g.appendChild(s('rect', { x: 0, y: 0, width: NW, height: NH, rx: 10, class: 'dk-box', style: 'stroke:' + ty.color }));
        g.appendChild(s('rect', { x: 0, y: 0, width: 8, height: NH, rx: 4, fill: ty.color }));
        if (stt.util != null && !stt.down) {
          var u = Math.max(0, Math.min(1, stt.util));
          var col = u < 0.6 ? '#10b981' : u < 0.85 ? '#f59e0b' : '#ef4444';
          g.appendChild(s('rect', { x: 14, y: NH - 9, width: (NW - 22), height: 5, rx: 2.5, fill: '#e5e7f2' }));
          g.appendChild(s('rect', { x: 14, y: NH - 9, width: (NW - 22) * u, height: 5, rx: 2.5, fill: col }));
        }
        g.appendChild(s('text', { x: 24, y: 24, class: 'dk-ico' }, [DK.icon(n.type)]));
        var name = labelOf(n);
        g.appendChild(s('text', { x: 40, y: 24, class: 'dk-name' }, [name.length > 14 ? name.slice(0, 13) + '…' : name]));
        g.appendChild(s('text', { x: 40, y: 41, class: 'dk-sub' }, [stt.down ? 'DOWN' : stt.note || (reps > 1 ? '× ' + reps : (n.label ? ty.label : ''))]));
        g.appendChild(s('title', {}, [name + ' — ' + ty.desc]));
        attachNode(g, n);
        gNodes.appendChild(g);
      });
    }

    function svgPoint(ev) {
      var r = svg.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
    }
    function attachNode(g, n) {
      var drag = null;
      g.addEventListener('pointerdown', function (ev) {
        if (ro) return;
        ev.stopPropagation();
        var p = svgPoint(ev);
        drag = { dx: p.x - n.x, dy: p.y - n.y, moved: false, sx: ev.clientX, sy: ev.clientY };
        g.setPointerCapture(ev.pointerId);
      });
      g.addEventListener('pointermove', function (ev) {
        if (!drag) return;
        if (!drag.moved && Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) < 5) return;
        drag.moved = true;
        var p = svgPoint(ev);
        n.x = Math.max(0, Math.min(W - NW, Math.round(p.x - drag.dx)));
        n.y = Math.max(0, Math.min(H - NH, Math.round(p.y - drag.dy)));
        g.setAttribute('transform', 'translate(' + n.x + ',' + n.y + ')');
        drawEdges();
      });
      g.addEventListener('pointerup', function () {
        if (!drag) return;
        var moved = drag.moved;
        drag = null;
        if (moved) changed(); else clickNode(n);
      });
      g.addEventListener('click', function (ev) { if (ro) { ev.stopPropagation(); clickNode(n); } });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); clickNode(n); }
        else if (!ro && (ev.key === 'Delete' || ev.key === 'Backspace')) { ev.preventDefault(); removeNode(n.id); }
        else if (!ro && /^Arrow/.test(ev.key)) {
          ev.preventDefault();
          var step = ev.shiftKey ? 30 : 10;
          if (ev.key === 'ArrowLeft') n.x = Math.max(0, n.x - step);
          if (ev.key === 'ArrowRight') n.x = Math.min(W - NW, n.x + step);
          if (ev.key === 'ArrowUp') n.y = Math.max(0, n.y - step);
          if (ev.key === 'ArrowDown') n.y = Math.min(H - NH, n.y + step);
          changed();
          focusNode(n.id);
        }
      });
    }
    function focusNode(id) {
      var idx = design.nodes.findIndex(function (n) { return n.id === id; });
      var g = gNodes.children[idx];
      if (g && g.focus) g.focus();
    }
    function clickNode(n) {
      if (ro) { if (opts.onNodeClick) opts.onNodeClick(n); return; }
      if (connectFrom && connectFrom !== n.id) {
        var exists = design.edges.some(function (e) { return e.from === connectFrom && e.to === n.id; });
        if (!exists) design.edges.push({ from: connectFrom, to: n.id });
        var from = connectFrom;
        connectFrom = null;
        selected = null;
        selEdge = design.edges.findIndex(function (e) { return e.from === from && e.to === n.id; });
        changed();
        showEdgeTools();
        return;
      }
      select(n.id);
    }
    function select(id) {
      selected = id;
      selEdge = null;
      connectFrom = null;
      draw();
      showNodeTools();
    }
    function selectEdge(i) {
      selEdge = i;
      selected = null;
      connectFrom = null;
      draw();
      showEdgeTools();
    }
    function removeNode(id) {
      design.nodes = design.nodes.filter(function (n) { return n.id !== id; });
      design.edges = design.edges.filter(function (e) { return e.from !== id && e.to !== id; });
      selected = null;
      changed();
      emptyHint();
    }
    function showNodeTools() {
      tools.innerHTML = '';
      var n = nodeById(selected);
      if (!n) { emptyHint(); return; }
      var ty = DK.typeOf(n.type);
      tools.appendChild(el('b', { text: labelOf(n) + ': ' }));
      tools.appendChild(el('button', { type: 'button', class: 'btn small primary', text: '→ Connect to…', onclick: function () {
        connectFrom = n.id; draw();
        tools.innerHTML = '';
        tools.appendChild(el('span', { class: 'w-note', text: 'Now click the box that "' + labelOf(n) + '" sends requests or data to.' }));
        tools.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Cancel', onclick: function () { select(n.id); } }));
      } }));
      if (DK.SCALED[n.type]) {
        var reps = Math.max(1, Math.round((n.props && n.props.replicas) || 1));
        var setReps = function (v) { n.props = n.props || {}; n.props.replicas = Math.max(1, Math.min(20, v)); changed(); showNodeTools(); };
        tools.appendChild(el('span', { class: 'dk-rep' }, [
          el('button', { type: 'button', class: 'btn small', 'aria-label': 'Fewer replicas', text: '−', onclick: function () { setReps(reps - 1); } }),
          el('span', { text: ' ' + reps + ' replica' + (reps > 1 ? 's' : '') + ' ' }),
          el('button', { type: 'button', class: 'btn small', 'aria-label': 'More replicas', text: '+', onclick: function () { setReps(reps + 1); } })
        ]));
      }
      tools.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Rename', onclick: function () {
        var v = prompt('Name for this ' + ty.label.toLowerCase() + ':', labelOf(n));
        if (v != null) { n.label = v.trim() || undefined; changed(); showNodeTools(); }
      } }));
      tools.appendChild(el('button', { type: 'button', class: 'btn small danger', text: 'Delete', onclick: function () { removeNode(n.id); } }));
      tools.appendChild(el('span', { class: 'w-note dk-desc', text: ty.desc }));
    }
    function showEdgeTools() {
      tools.innerHTML = '';
      var e = design.edges[selEdge];
      if (!e) { emptyHint(); return; }
      var a = nodeById(e.from), b = nodeById(e.to);
      tools.appendChild(el('b', { text: labelOf(a) + ' → ' + labelOf(b) + ': ' }));
      tools.appendChild(el('button', { type: 'button', class: 'btn small', text: e.mode === 'async' ? 'Make it synchronous (waits for an answer)' : 'Make it asynchronous (fire and forget)', onclick: function () {
        e.mode = e.mode === 'async' ? undefined : 'async'; changed(); showEdgeTools();
      } }));
      tools.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reverse', onclick: function () { var t = e.from; e.from = e.to; e.to = t; changed(); showEdgeTools(); } }));
      tools.appendChild(el('button', { type: 'button', class: 'btn small danger', text: 'Delete arrow', onclick: function () { design.edges.splice(selEdge, 1); selEdge = null; changed(); emptyHint(); } }));
    }
    svg.addEventListener('pointerdown', function () {
      if (ro) return;
      if (selected || selEdge != null || connectFrom) { selected = null; selEdge = null; connectFrom = null; draw(); emptyHint(); }
    });

    draw();
    return {
      el: wrap, svg: svg,
      get: function () { return DK.clone(design); },
      set: function (d) { design = DK.clone(d); selected = null; selEdge = null; connectFrom = null; draw(); if (!ro) emptyHint(); },
      setStatus: function (st) { status = st || {}; draw(); }
    };
  };
})();
