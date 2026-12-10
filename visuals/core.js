/*
 * Visuals toolkit: small helpers shared by every widget and diagram.
 *   VIS.widgets[name] = function (host) { ... }   interactive things
 *   VIS.diagrams[name] = function () { return '<svg>...</svg>'; }   pictures
 * visuals/visuals.js says which one appears in which lesson.
 */
(function () {
  var VIS = window.VIS = { widgets: {}, diagrams: {}, list: [] };

  // reg('name', fn)  /  dg('name', fn)
  window.reg = function (name, fn) { VIS.widgets[name] = fn; };
  window.dg = function (name, fn) { VIS.diagrams[name] = fn; };

  // el('div', { class: 'x', text: 'hi', onclick: fn }, [children])
  window.el = function (tag, props, kids) {
    var n = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'style') n.setAttribute('style', v);
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) {
      if (c == null) return;
      n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return n;
  };

  window.esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  // a small code box
  window.codeBox = function (text) {
    return el('pre', { class: 'w-code', text: text });
  };

  /*
   * Drag and drop that works with a mouse, a finger, AND a plain click
   * (click a chip, then click where it goes).
   *   chips: array of chip elements; zones: array of drop-zone elements
   *   onDrop(chip, zone) is called when a chip is released over a zone
   */
  window.makeDnd = function (chips, zones, onDrop) {
    var picked = null;

    function unpick() {
      if (picked) picked.classList.remove('picked');
      picked = null;
      zones.forEach(function (z) { z.classList.remove('armed'); });
    }
    function zoneAt(x, y, ghost) {
      if (ghost) ghost.style.display = 'none';
      var t = document.elementFromPoint(x, y);
      if (ghost) ghost.style.display = '';
      for (var i = 0; i < zones.length; i++) if (t && zones[i].contains(t)) return zones[i];
      return null;
    }

    chips.forEach(function (chip) { attach(chip); });
    zones.forEach(function (z) {
      z.addEventListener('click', function () {
        if (picked) { var c = picked; unpick(); onDrop(c, z); }
      });
    });

    function attach(chip) {
      chip.classList.add('chip');
      chip.setAttribute('tabindex', '0');
      chip.setAttribute('role', 'button');
      var start = null, ghost = null, moved = false;

      chip.addEventListener('pointerdown', function (e) {
        if (chip.classList.contains('locked')) return;
        start = { x: e.clientX, y: e.clientY };
        moved = false;
        chip.setPointerCapture(e.pointerId);
      });
      chip.addEventListener('pointermove', function (e) {
        if (!start) return;
        if (!moved && Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) < 6) return;
        if (!moved) {
          moved = true;
          unpick();
          ghost = chip.cloneNode(true);
          ghost.classList.add('ghost');
          ghost.style.width = chip.offsetWidth + 'px';
          document.body.appendChild(ghost);
          chip.classList.add('dragging');
        }
        ghost.style.left = (e.clientX - ghost.offsetWidth / 2) + 'px';
        ghost.style.top = (e.clientY - ghost.offsetHeight / 2) + 'px';
        var over = zoneAt(e.clientX, e.clientY, ghost);
        zones.forEach(function (z) { z.classList.toggle('over', z === over); });
      });
      function finish(e) {
        if (!start) return;
        var wasMoved = moved;
        start = null;
        zones.forEach(function (z) { z.classList.remove('over'); });
        if (ghost) {
          var z = zoneAt(e.clientX, e.clientY, ghost);
          ghost.remove(); ghost = null;
          chip.classList.remove('dragging');
          if (z) onDrop(chip, z);
        }
        if (!wasMoved && e.type === 'pointerup') toggle();
      }
      chip.addEventListener('pointerup', finish);
      chip.addEventListener('pointercancel', function () {
        start = null;
        if (ghost) { ghost.remove(); ghost = null; }
        chip.classList.remove('dragging');
      });
      chip.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
      function toggle() {
        if (chip.classList.contains('locked')) return;
        if (picked === chip) { unpick(); return; }
        unpick();
        picked = chip;
        chip.classList.add('picked');
        zones.forEach(function (z) { z.classList.add('armed'); });
      }
    }
  };

  // a "reset" row used by many widgets
  window.resetBtn = function (fn, label) {
    return el('button', { class: 'btn small', type: 'button', text: label || 'Start again', onclick: fn });
  };

  /* ---------- tiny SVG helpers for diagrams ---------- */
  window.D = {
    svg: function (w, h, inner) {
      return '<svg class="dg" viewBox="0 0 ' + w + ' ' + h + '" role="img" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path d="M0 0 L10 5 L0 10 z" fill="#4f46e5"/></marker></defs>' + inner + '</svg>';
    },
    box: function (x, y, w, h, label, cls, sub) {
      var t = '<rect class="b ' + (cls || '') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>';
      if (sub) {
        t += '<text class="t" x="' + (x + w / 2) + '" y="' + (y + h / 2 - 6) + '">' + esc(label) + '</text>';
        t += '<text class="s" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 20) + '">' + esc(sub) + '</text>';
      } else {
        t += '<text class="t" x="' + (x + w / 2) + '" y="' + (y + h / 2 + 7) + '">' + esc(label) + '</text>';
      }
      return t;
    },
    arrow: function (x1, y1, x2, y2, label, dash) {
      var t = '<line class="a' + (dash ? ' dash' : '') + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" marker-end="url(#ah)"/>';
      if (label) t += '<text class="l" x="' + ((x1 + x2) / 2) + '" y="' + ((y1 + y2) / 2 - 10) + '">' + esc(label) + '</text>';
      return t;
    },
    text: function (x, y, label, cls) {
      return '<text class="' + (cls || 't') + '" x="' + x + '" y="' + y + '">' + esc(label) + '</text>';
    }
  };
})();
