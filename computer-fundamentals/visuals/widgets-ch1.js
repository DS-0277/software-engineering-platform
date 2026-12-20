/*
 * Computer Fundamentals course, chapter 1 widgets (How a Computer Works).
 */
(function () {
  'use strict';

  /* -------------------------------------------------- 1.1 inside the box (3D, pull apart) */
  reg('pc-explode-3d', function (host) {
    var C = CFV.C;
    var PARTS = [
      { id: 'cpu', name: 'CPU (processor)', col: C.persimmon, job: 'Follows the program\'s instructions, billions per second.', like: 'The brain, or a very fast cook following a recipe.', spec: '4 to 24 cores, 3 to 5.5 GHz', ch: 'Chapter 4' },
      { id: 'cooler', name: 'CPU cooler', col: C.brass, job: 'A heat sink and fan that carry the CPU\'s heat away so it does not slow down or shut off.', like: 'A radiator for the brain.', spec: 'Removes 65 to 250 watts of heat', ch: 'Chapter 4' },
      { id: 'ram', name: 'RAM (memory)', col: C.lake, job: 'Fast, temporary workspace for running programs and open files. Emptied at power-off.', like: 'Your desk: quick to reach, cleared every evening.', spec: '8 to 64 GB, DDR4 or DDR5', ch: 'Chapter 6' },
      { id: 'gpu', name: 'GPU (graphics card)', col: C.rose, job: 'Draws the screen and runs thousands of small calculations at once (games, video, AI).', like: 'A huge team of painters working on one picture together.', spec: 'Thousands of small cores, 8 to 24 GB of its own VRAM', ch: 'Chapter 5' },
      { id: 'ssd', name: 'SSD (storage)', col: C.plum, job: 'Keeps the operating system, apps and files when the power is off.', like: 'The filing cabinet.', spec: '256 GB to 4 TB, 3 to 14 GB/s (NVMe)', ch: 'Chapter 7' },
      { id: 'board', name: 'Motherboard', col: C.board, job: 'Connects every part: sockets, slots, wiring (buses), the chipset and the firmware that starts the computer.', like: 'The city\'s roads and power lines.', spec: 'ATX, micro-ATX or mini-ITX sizes', ch: 'Chapter 8' },
      { id: 'ports', name: 'Ports', col: C.slate, job: 'Sockets for USB, display, network and audio cables.', like: 'The doors and windows of the house.', spec: 'USB-C, USB-A, HDMI, DisplayPort, Ethernet, audio', ch: 'Chapter 8' },
      { id: 'psu', name: 'Power supply (PSU)', col: C.walnut, job: 'Turns mains electricity into the steady 12, 5 and 3.3 volts the parts need.', like: 'The kitchen\'s gas and water supply.', spec: '450 to 1,000 watts', ch: 'Chapter 8' },
      { id: 'fan', name: 'Case fan', col: C.teal, job: 'Pulls cool air in and pushes warm air out of the case.', like: 'Opening a window.', spec: '120 or 140 mm', ch: 'Chapter 17' }
    ];
    var info = el('div');
    var btns = el('div', { class: 'cf-timeline' });
    host.appendChild(btns);
    var S = scene3d(host, { distance: 24, lookY: 1, height: 400, rotX: 0.62, rotY: -0.6, hint: 'Drag to turn · click a part to name it' });
    var sl = el('div');
    host.appendChild(sl);
    host.appendChild(info);
    var t = 0, goal = 0.35, sel = null, objs = {}, base = {}, dir = {}, labs = {};
    var slider = SD.slider(sl, { label: 'Pull it apart', min: 0, max: 100, value: 35, fmt: function (v) { return v + '%'; } }, function (v) { goal = v / 100; });
    function grp(id) { var g = new S.THREE.Group(); S.root.add(g); objs[id] = g; return g; }
    function add(g, m) { S.root.remove(m); g.add(m); return m; }
    if (S) {
      var T = S.THREE;
      // the case (an outline) and its floor
      var caseBox = CFV.edges(S, 15, 6, 10, 0x8a6b48, 0.5); caseBox.position.set(-1, 2.7, 0);
      var g;
      g = grp('board'); add(g, S.box(10, 0.25, 8, C.board));
      for (var i = 0; i < 6; i++) { var tr = add(g, S.box(6, 0.02, 0.06, 0xc9a06b)); tr.position.set(0.5, 0.14, -3 + i * 0.5); }
      g = grp('cpu'); var cpu = add(g, S.box(1.7, 0.22, 1.7, C.persimmon)); cpu.position.y = 0.24; var lid = add(g, S.box(1.3, 0.06, 1.3, 0xe7c9a0)); lid.position.y = 0.38;
      g.position.set(-1.2, 0, -1.3);
      g = grp('cooler'); var sink = add(g, S.box(2.1, 1.1, 2.1, C.brass)); sink.position.y = 1.05;
      for (var f = 0; f < 7; f++) { var fin = add(g, S.box(2.15, 1.0, 0.04, 0xd8b98a)); fin.position.set(0, 1.05, -0.9 + f * 0.3); }
      var fanTop = add(g, CFV.cyl(S, 0.85, 0.2, 0x6b5a48)); fanTop.position.y = 1.72;
      g.position.set(-1.2, 0, -1.3);
      g = grp('ram'); [0, 0.45].forEach(function (dx) { var st = add(g, S.box(0.18, 1.3, 4.2, C.lake)); st.position.set(dx, 0.78, 0); for (var c = 0; c < 4; c++) { var ch = add(g, S.box(0.22, 0.4, 0.7, 0x2f5f8a)); ch.position.set(dx, 0.75, -1.5 + c * 1); } });
      g.position.set(1.6, 0, -1.4);
      g = grp('gpu'); var card = add(g, S.box(6.4, 0.7, 1.7, C.rose)); card.position.y = 0.95;
      [-1.5, 1.5].forEach(function (x) { var fan = add(g, CFV.cyl(S, 0.65, 0.08, 0x7a4258)); fan.position.set(x, 0.56, 0); });
      var brk = add(g, S.box(0.1, 1.4, 1.9, 0x9a8f80)); brk.position.set(-3.2, 1.0, 0);
      g.position.set(-0.6, 0, 2.2);
      g = grp('ssd'); var ssd = add(g, S.box(2.4, 0.08, 0.7, C.plum)); ssd.position.y = 0.2; var lbl = add(g, S.box(1.4, 0.02, 0.5, 0xe8dcc6)); lbl.position.set(0.2, 0.25, 0);
      g.position.set(2.2, 0, 0.6);
      g = grp('ports'); var io = add(g, S.box(0.35, 1.2, 3.2, C.slate)); io.position.y = 0.75;
      [-1.1, -0.5, 0.1, 0.7, 1.2].forEach(function (z, k) { var p = add(g, S.box(0.4, 0.22, 0.38, [C.lake, C.lake, C.mustard, C.moss, C.rose][k])); p.position.set(-0.05, 0.6 + (k % 2) * 0.35, z); });
      g.position.set(-5.1, 0, -2.3);
      g = grp('psu'); var psu = add(g, S.box(3.2, 2, 2.6, C.walnut)); psu.position.y = 1.0; var grille = add(g, CFV.cyl(S, 0.9, 0.06, 0x4a3324)); grille.position.y = 2.02;
      g.position.set(-6.6, 0, 2.6);
      g = grp('fan'); var ring = add(g, S.box(0.25, 2.2, 2.2, C.teal)); ring.position.y = 2.6; var hub = add(g, CFV.cyl(S, 0.9, 0.28, 0x2f7a70)); hub.rotation.z = Math.PI / 2; hub.position.y = 2.6;
      g.position.set(6.3, 0, -1.6);
      var DIRS = { board: [0, -0.6, 0], cpu: [0, 2.2, 0], cooler: [0, 5.2, 0], ram: [2.2, 3.4, -1.2], gpu: [0, 2.6, 3.6], ssd: [3.2, 2.2, 1.2], ports: [-3, 1, -2], psu: [-3.2, 0.6, 2.2], fan: [3, 1, -1] };
      PARTS.forEach(function (p) {
        base[p.id] = objs[p.id].position.clone(); dir[p.id] = new T.Vector3(DIRS[p.id][0], DIRS[p.id][1], DIRS[p.id][2]);
        labs[p.id] = S.label(p.name.replace(/ \(.*\)/, ''), [0, 0, 0], 'cf-lab');
        labs[p.id].follow = objs[p.id]; labs[p.id].offset = p.id === 'board' ? new T.Vector3(4.2, 0.3, -3.4) : new T.Vector3(0, p.id === 'cooler' ? 2.2 : 1.6, 0);
      });
      S.onFrame(function () {
        t += (goal - t) * 0.12;
        PARTS.forEach(function (p) { objs[p.id].position.copy(base[p.id]).addScaledVector(dir[p.id], t); });
        caseBox.material.opacity = 0.5 * (1 - Math.min(1, t * 1.4));
        if (objs.fan) objs.fan.children[1].rotation.x += 0.08;
        if (objs.cooler) objs.cooler.children[objs.cooler.children.length - 1].rotation.y += 0.1;
      });
      CFV.picker(S, PARTS.map(function (p) { return { obj: objs[p.id], id: p.id }; }), pick);
    }
    var bmap = {};
    PARTS.forEach(function (p) {
      var b = el('button', { type: 'button', text: p.name.replace(/ \(.*\)/, ''), style: '--cfc:' + CFV.hex(p.col), onclick: function () { pick(sel === p.id ? null : p.id); } });
      bmap[p.id] = b; btns.appendChild(b);
    });
    function pick(id) {
      sel = id;
      PARTS.forEach(function (p) {
        bmap[p.id].classList.toggle('on', p.id === id);
        if (objs[p.id]) CFV.fade(objs[p.id], !id || p.id === id ? 1 : 0.22);
        if (labs[p.id]) labs[p.id].node.classList.toggle('on', p.id === id);
      });
      if (!id) { info.innerHTML = '<div class="w-note">Click a part in the scene or a button above. Slide "Pull it apart" to separate the parts.</div>'; return; }
      if (goal < 0.3) { goal = 0.5; slider.set(50); }
      var p = PARTS.filter(function (x) { return x.id === id; })[0];
      CFV.card(info, { title: p.name, color: CFV.hex(p.col), rows: [['What it does', esc(p.job)], ['Think of it as', esc(p.like)], ['Typical today', esc(p.spec)], ['Learn more in', p.ch]] });
    }
    pick(null);
  });

  /* -------------------------------------------------- 1.2 one keypress (3D story) */
  reg('keypress-story', function (host) {
    var C = CFV.C, A = ['you', 'kbd', 'irq', 'drv', 'app', 'ram', 'gpu', 'screen', 'ssd'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        you: { label: 'Your finger', kind: 'crowd', x: -9, z: -2, scale: 0.4 },
        kbd: { label: 'Keyboard chip', kind: 'box', x: -6, z: -2, color: C.mustard, scale: 0.6 },
        irq: { label: 'Interrupt', kind: 'lb', x: -3, z: -2, color: C.rose, scale: 0.65 },
        drv: { label: 'OS keyboard driver', kind: 'hex', x: 0, z: -2, color: C.lake, scale: 0.7 },
        app: { label: 'Text editor', kind: 'hex', x: 3, z: -2, color: C.persimmon, scale: 0.8 },
        ram: { label: 'RAM', kind: 'db', x: 3, z: 2, color: C.teal, scale: 0.6 },
        gpu: { label: 'GPU', kind: 'box', x: 6, z: -2, color: C.plum, scale: 0.65 },
        screen: { label: 'Screen', kind: 'slab', x: 9, z: -2, color: C.moss, scale: 0.6 },
        ssd: { label: 'SSD', kind: 'db', x: 7, z: 2.4, color: C.walnut, scale: 0.6 }
      },
      links: [['you', 'kbd'], ['kbd', 'irq'], ['irq', 'drv'], ['drv', 'app'], ['app', 'ram'], ['app', 'gpu'], ['gpu', 'screen'], ['ram', 'ssd']],
      stats: [{ id: 'step', label: 'Step', icon: '🔁' }, { id: 'where', label: 'Where the letter is', icon: '📍' }, { id: 'time', label: 'Time so far', icon: '⏱' }],
      steps: [
        { title: 'Input: the key closes', tag: 'INPUT', show: A, state: { kbd: 'work', irq: 'dim', drv: 'dim', app: 'dim', ram: 'dim', gpu: 'dim', screen: 'dim', ssd: 'dim' },
          badges: { kbd: 'scan code 0x0E' }, flows: [{ path: ['you', 'kbd'], rate: 1.2 }],
          stats: { step: 'input', where: 'a scan code in the keyboard', time: '~1 ms' },
          html: '<p>A tiny chip inside the keyboard (running its own firmware) scans the grid of keys, sees that K closed, and sends a <b>scan code</b> over USB or Bluetooth. It is a number for the key\'s position, not yet a letter.</p>' },
        { title: 'An interrupt', tag: 'INPUT', show: A, state: { irq: 'hot', drv: 'dim', app: 'dim', ram: 'dim', gpu: 'dim', screen: 'dim', ssd: 'dim' },
          badges: { irq: '"something happened!"' }, flows: [{ path: ['kbd', 'irq'], kind: 'evt', rate: 1.4 }],
          stats: { step: 'input', where: 'arriving at the computer', time: '~2 ms' },
          html: '<p>The arriving data raises an <b>interrupt</b>: the CPU pauses what it is doing for a moment and runs a small piece of the operating system to handle it. (Chapter 9 explains interrupts.)</p>' },
        { title: 'The driver turns it into a letter', tag: 'PROCESS', show: A, state: { drv: 'work', app: 'dim', ram: 'dim', gpu: 'dim', screen: 'dim', ssd: 'dim' },
          badges: { drv: 'scan code → "k"' }, flows: [{ path: ['irq', 'drv', 'app'], rate: 1.1 }],
          stats: { step: 'process', where: '"k" in the OS', time: '~2 ms' },
          html: '<p>The keyboard <b>driver</b> uses your keyboard layout to turn the scan code into the letter "k" (on a French keyboard, the same key might mean something else) and hands it to the app whose window has focus.</p>' },
        { title: 'The app changes the document in RAM', tag: 'PROCESS + STORE', show: A, state: { app: 'work', ram: 'new', gpu: 'dim', screen: 'dim', ssd: 'dim' },
          badges: { app: 'insert "k" at the cursor', ram: 'document (unsaved)' }, flows: [{ path: ['app', 'ram'], rate: 1.2, reply: true }],
          stats: { step: 'process, store', where: ['RAM only', 'warn'], time: '~3 ms' },
          html: '<p>The editor inserts "k" into its copy of the document, which lives in <b>RAM</b>. Nothing has touched the SSD. If the power failed now, the letter would be gone.</p>' },
        { title: 'Output: pixels on the screen', tag: 'OUTPUT', show: A, state: { app: 'pass', gpu: 'work', screen: 'new', ssd: 'dim' },
          badges: { gpu: 'draw the "k" glyph', screen: 'next refresh' }, flows: [{ path: ['app', 'gpu', 'screen'], rate: 1.3 }],
          stats: { step: 'output', where: 'RAM, and on screen', time: '~10 to 20 ms' },
          html: '<p>The app asks for the line to be redrawn. The GPU turns the letter\'s shape from the font into pixels, and the screen shows the new picture on its next refresh (60 to 144 times a second).</p>' },
        { title: 'Save: from RAM to storage', tag: 'STORE', show: A, state: { app: 'work', ram: 'pass', ssd: 'new', gpu: 'dim', screen: 'dim', kbd: 'dim', irq: 'dim', drv: 'dim' },
          badges: { ssd: 'notes.txt saved', ram: 'copy kept' }, flows: [{ path: ['app', 'ram', 'ssd'], rate: 1.1 }],
          stats: { step: 'store (for good)', where: ['RAM and SSD', 'ok'], time: 'when you press Save' },
          html: '<p>Only when you press <b>Save</b> (or autosave runs) does the app ask the operating system to write the document to the SSD. Now it survives a power cut.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.2 memory vs storage */
  reg('ram-vs-storage', function (host) {
    var power = true, ram = 'Dear Sam,\nThanks for the', ssd = 'Dear Sam,', auto = false, timer = null;
    var wrap = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px' });
    var ta = el('textarea', { class: 'cf-input', rows: 6, 'aria-label': 'The document in RAM', style: 'font-family:var(--mono);resize:vertical' });
    var ssdBox = el('pre', { class: 'cf-out', style: 'min-height:130px;margin:0;white-space:pre-wrap;background:#3a2f25' });
    var ramHead = el('div', { style: 'font:700 14px var(--sans);color:#2f6d8f;margin-bottom:4px' });
    wrap.appendChild(el('div', {}, [ramHead, ta]));
    wrap.appendChild(el('div', {}, [el('div', { style: 'font:700 14px var(--sans);color:#6b4a33;margin-bottom:4px', text: '💾 SSD (storage): notes.txt, kept with the power off' }), ssdBox]));
    host.appendChild(el('div', { class: 'w-note', text: 'Type in the document, then try Save, Cut the power and Turn on. The app opens the file from the SSD when the computer starts.' }));
    host.appendChild(wrap);
    var row = el('div', { class: 'w-row', style: 'margin-top:8px;gap:8px;flex-wrap:wrap' });
    var saveB = el('button', { type: 'button', class: 'btn small primary', text: 'Save', onclick: save });
    var autoB = el('button', { type: 'button', class: 'ww-choice', text: 'Autosave every 3 s: off', onclick: function () { auto = !auto; autoB.classList.toggle('on', auto); autoB.textContent = 'Autosave every 3 s: ' + (auto ? 'on' : 'off'); if (timer) clearInterval(timer); timer = auto ? setInterval(function () { if (!host.isConnected) { clearInterval(timer); return; } if (power && ram !== ssd) save(); }, 3000) : null; } });
    var cutB = el('button', { type: 'button', class: 'btn small', text: '⚡ Cut the power', onclick: function () { if (!power) return; var lost = Math.max(0, ram.length - common(ram, ssd)); power = false; ram = ''; msg.innerHTML = lost ? '<b style="color:#a3442f">Power cut! RAM was wiped. ' + lost + ' unsaved character' + (lost === 1 ? '' : 's') + ' lost.</b> The SSD still has the saved version.' : '<b>Power cut.</b> RAM was wiped, but everything had been saved.'; paint(); } });
    var onB = el('button', { type: 'button', class: 'btn small', text: 'Turn on', onclick: function () { if (power) return; power = true; ram = ssd; msg.innerHTML = 'The computer starts and the app <b>copies</b> notes.txt from the SSD into RAM. Keep typing.'; paint(); } });
    [saveB, autoB, cutB, onB].forEach(function (b) { row.appendChild(b); });
    host.appendChild(row);
    var msg = el('div', { class: 'ww-panel', style: 'margin-top:8px' });
    host.appendChild(msg);
    function common(a, b) { var i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; }
    function save() { if (!power) return; ssd = ram; msg.innerHTML = 'Saved: the app asked the operating system to write the RAM copy to the SSD.'; paint(); }
    ta.addEventListener('input', function () { ram = ta.value; paint(true); });
    function paint(typing) {
      if (!typing) ta.value = power ? ram : '';
      ta.disabled = !power;
      ta.placeholder = power ? '' : '(no power: RAM is empty)';
      var dirty = power && ram !== ssd;
      ramHead.textContent = '🧠 RAM (memory): the open document' + (power ? (dirty ? ', unsaved changes ●' : ', saved ✓') : ', no power');
      ramHead.style.color = dirty ? '#a3442f' : '#2f6d8f';
      ssdBox.textContent = ssd || '(empty)';
    }
    msg.innerHTML = 'The document is open: a copy of notes.txt sits in RAM, and you have typed a bit more since the last save.';
    paint();
  });

  /* -------------------------------------------------- 1.3 the parts and buses (3D story) */
  reg('von-neumann-story', function (host) {
    var C = CFV.C, A = ['cu', 'alu', 'reg', 'abus', 'dbus', 'mem', 'io'];
    DK.story(host, {
      layout: 'screen', height: 380,
      nodes: {
        cu: { label: 'Control unit', kind: 'hex', x: -7, z: -2.6, color: C.persimmon, scale: 0.7 },
        alu: { label: 'ALU', kind: 'hex', x: -7, z: 1, color: C.mustard, scale: 0.7 },
        reg: { label: 'Registers PC IR ACC', kind: 'box', x: -3.6, z: -0.8, color: C.rose, scale: 0.55 },
        abus: { label: 'Address bus', kind: 'queue', x: 0.4, z: -2.6, color: C.lake, scale: 0.7 },
        dbus: { label: 'Data bus', kind: 'queue', x: 0.4, z: 1, color: C.teal, scale: 0.7 },
        mem: { label: 'Memory: code + data', kind: 'db', x: 5, z: -0.8, color: C.moss, scale: 0.85 },
        io: { label: 'Input / output', kind: 'box', x: 5, z: 3.4, color: C.plum, scale: 0.6 }
      },
      links: [['cu', 'reg'], ['alu', 'reg'], ['reg', 'abus'], ['reg', 'dbus'], ['abus', 'mem'], ['dbus', 'mem'], ['dbus', 'io']],
      stats: [{ id: 'op', label: 'Doing', icon: '⚙️' }, { id: 'addr', label: 'Address bus', icon: '📮' }, { id: 'data', label: 'Data bus', icon: '📦' }],
      steps: [
        { title: 'Fetch: ask for the next instruction', tag: 'FETCH', show: A, state: { cu: 'work', alu: 'dim', io: 'dim' },
          badges: { reg: 'PC = 04' }, flows: [{ path: ['reg', 'abus', 'mem'], rate: 1.2 }],
          stats: { op: 'fetch', addr: '04', data: '–' },
          html: '<p>The control unit puts the program counter\'s value (04) on the <b>address bus</b> and signals "read" on the control lines.</p>' },
        { title: 'The instruction comes back', tag: 'FETCH', show: A, state: { mem: 'work', alu: 'dim', io: 'dim' },
          badges: { mem: 'cell 04 = 307', reg: 'IR = 307, PC = 05' }, flows: [{ path: ['mem', 'dbus', 'reg'], rate: 1.2, kind: 'evt' }],
          stats: { op: 'fetch', addr: '04', data: '307 (ADD 07)' },
          html: '<p>Memory answers on the <b>data bus</b> with the number in cell 04: 307. It lands in the instruction register, and the PC moves on to 05.</p>' },
        { title: 'Decode and fetch the data', tag: 'DECODE', show: A, state: { cu: 'work', io: 'dim' },
          badges: { cu: '3 = ADD, address 07' }, flows: [{ path: ['reg', 'abus', 'mem'], rate: 1.2 }, { path: ['mem', 'dbus', 'reg'], rate: 1.2, kind: 'evt' }],
          stats: { op: 'decode, read operand', addr: '07', data: '25' },
          html: '<p>The control unit splits 307 into "ADD" and "cell 07", then uses the <b>same buses</b> again to read the data in cell 07. Code and data travel the same road.</p>' },
        { title: 'Execute in the ALU', tag: 'EXECUTE', show: A, state: { alu: 'work', abus: 'dim', dbus: 'dim', mem: 'dim', io: 'dim' },
          badges: { alu: '17 + 25 = 42', reg: 'ACC = 42' }, flows: [{ path: ['reg', 'alu'], rate: 1.4, reply: true }],
          stats: { op: 'execute', addr: '–', data: '–' },
          html: '<p>The ALU adds the accumulator (17) and the value from memory (25). The result, 42, goes back into the accumulator. Then the cycle starts again at cell 05.</p>' },
        { title: 'Input and output share the system', tag: 'I/O', show: A, state: { io: 'work', alu: 'dim' },
          badges: { io: 'keyboard, screen, SSD' }, flows: [{ path: ['io', 'dbus', 'reg'], rate: 0.8, kind: 'evt' }],
          stats: { op: 'IN / OUT', addr: 'device', data: 'a value' },
          html: '<p>Devices hang off the same buses. An <code>IN</code> instruction brings a value from a device into the CPU; <code>OUT</code> sends one out.</p>' },
        { title: 'The bottleneck', tag: 'BOTTLENECK', show: A, state: { abus: 'hot', dbus: 'hot', cu: 'check', alu: 'check' },
          badges: { cu: 'waiting…', alu: 'waiting…', mem: '~80 ns per trip' }, flows: [{ path: ['reg', 'abus', 'mem'], rate: 3 }, { path: ['mem', 'dbus', 'reg'], rate: 3, kind: 'evt' }],
          stats: { op: 'waiting for memory', addr: ['busy', 'bad'], data: ['busy', 'bad'] },
          html: '<p>Every instruction and every piece of data must cross the same buses. A modern CPU could run hundreds of instructions in the time one trip to memory takes, so it waits. Caches (Chapter 4) keep a copy of busy memory right next to the CPU.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 1.3 the toy computer, step by step */
  var TOY_PROGRAMS = [
    { name: 'Add two numbers', inputs: '19, 23', src: '      IN          // ACC = first input\n      STORE a     // keep it in cell a\n      IN          // ACC = second input\n      ADD a       // ACC = ACC + a\n      OUT         // print ACC\n      HALT\na     DAT 0' },
    { name: 'Countdown', inputs: '3', src: '      IN\n      STORE n\nloop  LOAD n\n      JZ done     // leave when n is 0\n      OUT\n      SUB one\n      STORE n\n      JUMP loop   // go round again\ndone  HALT\nn     DAT 0\none   DAT 1' },
    { name: 'Larger of two', inputs: '12, 30', src: '      IN\n      STORE a\n      IN\n      STORE b\n      SUB a       // ACC = b - a\n      JNEG showA  // negative means a is larger\n      LOAD b\n      OUT\n      HALT\nshowA LOAD a\n      OUT\n      HALT\na     DAT 0\nb     DAT 0' },
    { name: 'Multiply', inputs: '6, 4', src: '      IN\n      STORE a\n      IN\n      STORE b\nloop  LOAD b      // add a, b times\n      JZ done\n      SUB one\n      STORE b\n      LOAD total\n      ADD a\n      STORE total\n      JUMP loop\ndone  LOAD total\n      OUT\n      HALT\na     DAT 0\nb     DAT 0\ntotal DAT 0\none   DAT 1' }
  ];
  reg('toy-machine', function (host) {
    var K = window.CFKIT;
    var tabs = el('div'), src = el('textarea', { class: 'cf-input mono', rows: 7, spellcheck: 'false', 'aria-label': 'Toy computer program' });
    var inp = el('input', { type: 'text', class: 'cf-input mono', 'aria-label': 'Input numbers', style: 'max-width:220px' });
    var memEl = el('div', { class: 'cf-mem' }), cells = [];
    for (var i = 0; i < 100; i++) { var c = el('div', { class: 'cf-cell', html: '<i>' + (i < 10 ? '0' : '') + i + '</i><span>000</span>' }); cells.push(c); memEl.appendChild(c); }
    var phaseEl = el('div', { class: 'cf-phase', html: '<span>Fetch</span><span>Decode</span><span>Execute</span>' });
    var regs = {}, regBox = el('div', { class: 'cf-regs' });
    regBox.appendChild(phaseEl);
    [['pc', 'PC (program counter)'], ['ir', 'IR (instruction)'], ['acc', 'ACC (accumulator)']].forEach(function (r) { var b = el('b', { text: '0' }); var d = el('div', { class: 'cf-reg' }, [el('span', { text: r[1] }), b]); regs[r[0]] = { box: d, val: b }; regBox.appendChild(d); });
    var note = el('div', { class: 'ww-panel', style: 'font-size:14px;margin:0' });
    var out = el('div', { class: 'cf-out' });
    regBox.appendChild(note); regBox.appendChild(el('small', { text: 'Output', style: 'color:#7c5a33' })); regBox.appendChild(out);
    host.appendChild(tabs);
    host.appendChild(el('div', { style: 'display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin:6px 0' }, [src, el('label', { style: 'font-size:13px;color:#7c5a33' }, ['Inputs', inp])]));
    var row = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;margin:6px 0' });
    var bLoad = el('button', { type: 'button', class: 'btn small', text: 'Load program', onclick: load });
    var bPhase = el('button', { type: 'button', class: 'btn small primary', text: 'Next phase ▸', onclick: function () { phase(); } });
    var bStep = el('button', { type: 'button', class: 'btn small', text: 'Whole instruction ▸▸', onclick: function () { if (st && !st.halted) { do { phase(); } while (st && !st.halted && st.ph !== 0); } } });
    var bRun = el('button', { type: 'button', class: 'btn small', text: 'Run to the end', onclick: function () { var n = 0; while (st && !st.halted && n++ < 3000) phase(true); paint(); } });
    [bLoad, bPhase, bStep, bRun].forEach(function (b) { row.appendChild(b); });
    host.appendChild(row);
    host.appendChild(el('div', { class: 'cf-tm' }, [el('div', {}, [memEl, el('div', { class: 'cf-legend', html: '<span><i style="background:#e3ecd6;border:1px solid #b9cc98"></i>instruction</span><span><i style="background:#e1edf2;border:1px solid #a9c7d3"></i>data</span><span><i style="background:#fbf3e4;box-shadow:0 0 0 2px #c8611f"></i>PC points here</span><span><i style="background:#fbe3a8"></i>read</span><span><i style="background:#f6c3b0"></i>written</span>' })]), regBox]));
    var st = null;
    SD.tabs(tabs, TOY_PROGRAMS.map(function (p) { return p.name; }), function (k) { src.value = TOY_PROGRAMS[k].src; inp.value = TOY_PROGRAMS[k].inputs; load(); });
    function load() {
      var prog;
      try { prog = K.assemble(src.value); } catch (e) { note.innerHTML = '<b style="color:#a3442f">' + esc(e.message) + '</b>'; st = null; return; }
      var inputs = inp.value.split(/[\s,]+/).filter(Boolean).map(Number);
      st = { mem: prog.memory, size: prog.size, kinds: [], pc: 0, ir: 0, acc: 0, ph: 0, halted: false, inputs: inputs, outputs: [], read: -1, write: -1, op: null, a: 0, steps: 0 };
      // mark code and data cells: cells reached by straight-line flow or jumps are code, DAT rows are data
      var lines = src.value.split('\n').map(function (l) { return l.replace(/(\/\/|;|#).*$/, '').trim(); }).filter(Boolean);
      lines.forEach(function (l, k) { st.kinds[k] = /(^|\s)DAT(\s|$)/i.test(l) ? 'data' : 'code'; });
      note.innerHTML = 'Program loaded into cells 00 to ' + (prog.size - 1 < 10 ? '0' : '') + (prog.size - 1) + '. Press <b>Next phase</b> to fetch the first instruction.';
      paint();
    }
    function phase(quiet) {
      if (!st || st.halted) return;
      st.read = -1; st.write = -1;
      var names = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT'];
      function wrap(v) { return v > 999 ? v - 1999 : v < -999 ? v + 1999 : v; }
      if (st.ph === 0) {
        st.ir = st.mem[st.pc]; st.read = st.pc;
        note.innerHTML = '<b>Fetch:</b> copy cell ' + pad(st.pc) + ' (' + st.ir + ') into the IR, then add 1 to the PC.';
        st.pc = (st.pc + 1) % 100; st.ph = 1;
      } else if (st.ph === 1) {
        st.op = names[Math.floor(st.ir / 100)]; st.a = st.ir % 100;
        if (st.ir < 0 || !st.op) { note.innerHTML = '<b style="color:#a3442f">' + st.ir + ' is not an instruction. The program ran into its data.</b>'; st.halted = true; if (!quiet) paint(); return; }
        note.innerHTML = '<b>Decode:</b> ' + st.ir + ' → first digit ' + Math.floor(st.ir / 100) + ' = <b>' + st.op + '</b>' + (/HALT|IN|OUT/.test(st.op) ? '' : ', address <b>' + pad(st.a) + '</b>') + '. ' + esc(K.describe[st.op]) + '.';
        st.ph = 2;
      } else {
        var a = st.a, msg = '';
        switch (st.op) {
          case 'HALT': st.halted = true; msg = 'Stop. The program is finished.'; break;
          case 'LOAD': st.acc = st.mem[a]; st.read = a; msg = 'ACC = cell ' + pad(a) + ' = ' + st.acc; break;
          case 'STORE': st.mem[a] = st.acc; st.write = a; msg = 'cell ' + pad(a) + ' = ACC = ' + st.acc; break;
          case 'ADD': st.read = a; st.acc = wrap(st.acc + st.mem[a]); msg = 'ACC + cell ' + pad(a) + ' (' + st.mem[a] + ') = ' + st.acc; break;
          case 'SUB': st.read = a; st.acc = wrap(st.acc - st.mem[a]); msg = 'ACC − cell ' + pad(a) + ' (' + st.mem[a] + ') = ' + st.acc; break;
          case 'JUMP': st.pc = a; msg = 'PC = ' + pad(a) + ': the next instruction comes from there'; break;
          case 'JZ': if (st.acc === 0) { st.pc = a; msg = 'ACC is 0, so jump: PC = ' + pad(a); } else msg = 'ACC is ' + st.acc + ', not 0: no jump'; break;
          case 'JNEG': if (st.acc < 0) { st.pc = a; msg = 'ACC is negative, so jump: PC = ' + pad(a); } else msg = 'ACC is not negative: no jump'; break;
          case 'IN': if (!st.inputs.length) { msg = 'No input left! Add more numbers to Inputs.'; st.halted = true; } else { st.acc = st.inputs.shift(); msg = 'ACC = input ' + st.acc; } break;
          case 'OUT': st.outputs.push(st.acc); msg = 'Output ' + st.acc; break;
        }
        st.steps++;
        note.innerHTML = '<b>Execute:</b> ' + esc(msg) + (st.halted ? ' <br><small>' + st.steps + ' instructions run.</small>' : '');
        st.ph = 0;
        if (st.steps > 2000) { st.halted = true; note.innerHTML = '<b style="color:#a3442f">Stopped after 2,000 instructions: an endless loop?</b>'; }
      }
      if (!quiet) paint();
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function paint() {
      if (!st) return;
      cells.forEach(function (c, k) {
        c.lastChild.textContent = (st.mem[k] < 0 ? '-' : '') + ('00' + Math.abs(st.mem[k])).slice(-3);
        c.className = 'cf-cell' + (k < st.size ? ' ' + (st.kinds[k] || 'code') : '') + (k === st.pc && !st.halted ? ' pc' : '') + (k === st.read ? ' read' : '') + (k === st.write ? ' write' : '');
        c.title = K.disassemble(st.mem[k]);
      });
      regs.pc.val.textContent = pad(st.pc); regs.ir.val.textContent = st.ir + (st.ph ? '' : ''); regs.acc.val.textContent = st.acc;
      regs.ir.box.classList.toggle('flash', st.ph === 1); regs.pc.box.classList.toggle('flash', st.ph === 1 || (st.ph === 0 && /JUMP|JZ|JNEG/.test(st.op || '')));
      regs.acc.box.classList.toggle('flash', st.ph === 0 && /LOAD|ADD|SUB|IN/.test(st.op || ''));
      var spans = phaseEl.querySelectorAll('span');
      spans.forEach(function (s, k) { s.classList.toggle('on', !st.halted && k === (st.ph + 2) % 3 && st.steps + st.ph > 0); });
      out.textContent = st.outputs.length ? st.outputs.join('  ') : ' ';
      bPhase.disabled = bStep.disabled = bRun.disabled = st.halted;
    }
  });

  /* -------------------------------------------------- 1.4 timeline */
  reg('history-timeline', function (host) {
    var ERA = { mech: ['Mechanical', '#a87a4a'], tube: ['Vacuum tubes', '#c96f8a'], chip: ['Transistors and chips', '#d9703c'], pc: ['Personal computers', '#3f9a8f'], net: ['Web and mobile', '#4f86b8'], now: ['Today', '#8a5a9a'] };
    var EV = [
      ['1804', 'mech', 'Jacquard\'s loom', 'Punched cards control which threads lift, so a loom can weave any pattern. Programs made of holes.'],
      ['1837', 'mech', 'Babbage\'s Analytical Engine', 'Designed with a mill (processor), a store (memory) and card programs. Never finished, but every idea of a computer was there.'],
      ['1843', 'mech', 'Ada Lovelace\'s program', 'Her notes include steps for the Engine to compute Bernoulli numbers, and the insight that it could handle music and symbols too.'],
      ['1890', 'mech', 'Hollerith\'s tabulator', 'Punched-card machines count the US census. His company later becomes IBM.'],
      ['1936', 'tube', 'Turing\'s universal machine', 'Alan Turing shows that one simple machine can carry out any procedure written as steps.'],
      ['1943', 'tube', 'Colossus', 'British code-breaking machine with about 2,000 vacuum tubes.'],
      ['1945', 'tube', 'ENIAC', 'About 18,000 tubes, 30 tonnes, programmed by moving cables. The same year, von Neumann describes the stored-program design.'],
      ['1948', 'tube', 'Manchester Baby', 'The first computer to run a program stored in its own memory.'],
      ['1947', 'chip', 'The transistor', 'Bell Labs builds a tiny semiconductor switch. No glass, no heat, no burnouts.'],
      ['1958', 'chip', 'The integrated circuit', 'Kilby (1958) and Noyce (1959) put many transistors on one chip.'],
      ['1971', 'chip', 'Intel 4004', 'The first commercial microprocessor: a CPU on one chip, about 2,300 transistors.'],
      ['1975', 'pc', 'Altair 8800', 'A kit computer that starts the home computer craze. Microsoft\'s first product is a language for it.'],
      ['1977', 'pc', 'Apple II', 'A ready-made home computer with colour graphics.'],
      ['1981', 'pc', 'IBM PC', 'Its open design is copied by many makers: the start of "PC compatibles" and MS-DOS.'],
      ['1984', 'pc', 'Macintosh', 'Brings windows, icons and a mouse to a mass-market computer. Windows 1.0 follows in 1985.'],
      ['1991', 'net', 'Linux and the Web', 'Linus Torvalds releases the Linux kernel; Tim Berners-Lee\'s World Wide Web goes public.'],
      ['2007', 'net', 'iPhone', 'A full computer with a touchscreen in your pocket. Android phones follow in 2008.'],
      ['2006', 'net', 'Cloud computing', 'Renting computers by the hour over the internet becomes normal (Amazon Web Services launches its main services).'],
      ['2020', 'now', 'Apple M1', 'Phone-style "system on a chip" designs move into laptops, with 16 billion transistors.'],
      ['2020s', 'now', 'AI accelerators', 'Chips with over 100 billion transistors are built mainly to train and run AI models.']
    ];
    EV.sort(function (a, b) { return parseInt(a[0], 10) - parseInt(b[0], 10); });
    var row = el('div', { class: 'cf-timeline' }), card = el('div'), legend = el('div', { class: 'cf-legend' });
    legend.innerHTML = Object.keys(ERA).map(function (k) { return '<span><i style="background:' + ERA[k][1] + '"></i>' + ERA[k][0] + '</span>'; }).join('');
    host.appendChild(legend); host.appendChild(row); host.appendChild(card);
    var nav = el('div', { class: 'w-row', style: 'gap:6px;margin-top:6px' });
    var cur = 0, btns = [];
    nav.appendChild(el('button', { type: 'button', class: 'btn small', text: '← Earlier', onclick: function () { show(Math.max(0, cur - 1)); } }));
    nav.appendChild(el('button', { type: 'button', class: 'btn small primary', text: 'Later →', onclick: function () { show(Math.min(EV.length - 1, cur + 1)); } }));
    host.appendChild(nav);
    EV.forEach(function (e, i) { var b = el('button', { type: 'button', text: e[0], style: '--cfc:' + ERA[e[1]][1], title: e[2], onclick: function () { show(i); } }); btns.push(b); row.appendChild(b); });
    function show(i) {
      cur = i; var e = EV[i];
      btns.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      btns[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      card.innerHTML = '<div class="cf-card" style="--cfc:' + ERA[e[1]][1] + ';margin-top:6px"><small>' + esc(e[0]) + ' · ' + ERA[e[1]][0] + '</small><b style="font-size:18px">' + esc(e[2]) + '</b><p style="margin:6px 0 0">' + esc(e[3]) + '</p></div>';
    }
    show(0);
  });

  /* -------------------------------------------------- 1.4 Moore's law in 3D */
  reg('moore-3d', function (host) {
    var C = CFV.C;
    var CH = [
      ['Intel 4004', 1971, 2300, C.walnut], ['Intel 8086', 1978, 29000, C.brass], ['Intel 386', 1985, 275000, C.mustard], ['Pentium', 1993, 3100000, C.persimmon],
      ['Pentium 4', 2000, 42000000, C.rose], ['Core 2 Duo', 2006, 291000000, C.plum], ['Core i7 (2011)', 2011, 1160000000, C.lake], ['Apple A11', 2017, 4300000000, C.teal],
      ['Apple M1', 2020, 16000000000, C.moss], ['Apple M3 Max', 2023, 92000000000, C.mustard], ['NVIDIA B200', 2024, 208000000000, C.persimmon]
    ];
    var tabs = el('div'), info = el('div', { class: 'ww-panel' });
    host.appendChild(tabs);
    var S = scene3d(host, { distance: 30, lookY: 3, height: 380, rotX: 0.32, rotY: -0.35, hint: 'Drag to turn · click a bar' });
    var btnRow = el('div', { class: 'cf-timeline' });
    host.appendChild(btnRow); host.appendChild(info);
    var log = true, bars = [], ghosts = [], labs = [], sel = CH.length - 1, H = 10;
    function hLog(n) { return Math.max(0.15, (Math.log10(n) - 3) / (Math.log10(3e11) - 3) * H); }
    function hLin(n) { return Math.max(0.04, n / 2.1e11 * H); }
    function moore(y) { return 2300 * Math.pow(2, (y - 1971) / 2); }
    if (S) {
      var floor = S.box(24, 0.1, 4, 0xb08d62); floor.position.set(0, -0.05, 0);
      CH.forEach(function (c, i) {
        var x = -11 + i * 2.2;
        var b = S.box(1.3, 1, 1.3, c[3]); b.position.set(x, 0.5, 0); bars.push(b);
        var g = S.sphere(0.18, 0x5e3d24); g.position.set(x, 1, 1.1); ghosts.push(g);
        var L = S.label(c[0].replace('Intel ', '').replace('Apple ', '').replace('NVIDIA ', ''), [x, 0, 0], 'cf-lab'); L.follow = b; L.offset = new S.THREE.Vector3(0, 0, 0); labs.push(L);
        var yl = S.label(String(c[1]), [x, -0.4, 1.4], 'cf-lab');
      });
      CFV.picker(S, CH.map(function (c, i) { return { obj: bars[i], id: i }; }), function (i) { pick(i); });
      var cur = CH.map(function () { return 0.1; }), gcur = CH.map(function () { return 0.1; });
      S.onFrame(function () {
        CH.forEach(function (c, i) {
          var goal = log ? hLog(c[2]) : hLin(c[2]);
          var gg = log ? hLog(moore(c[1])) : hLin(moore(c[1]));
          cur[i] += (goal - cur[i]) * 0.1; gcur[i] += (gg - gcur[i]) * 0.1;
          bars[i].scale.y = cur[i]; bars[i].position.y = cur[i] / 2;
          ghosts[i].position.y = gcur[i];
          labs[i].offset.y = cur[i] / 2 + 0.6;
        });
      });
    }
    var bb = CH.map(function (c, i) { var b = el('button', { type: 'button', text: c[1] + ' ' + c[0], style: '--cfc:' + CFV.hex(c[3]), onclick: function () { pick(i); } }); btnRow.appendChild(b); return b; });
    SD.tabs(tabs, ['Logarithmic scale (each step ×10)', 'Linear scale'], function (k) { log = k === 0; pick(sel); });
    function pick(i) {
      sel = i; var c = CH[i], m = moore(c[1]);
      bb.forEach(function (b, k) { b.classList.toggle('on', k === i); });
      labs.forEach(function (L, k) { L.node.classList.toggle('on', k === i); });
      bars.forEach(function (b, k) { CFV.fade(b, k === i ? 1 : 0.55); });
      info.innerHTML = '<b>' + esc(c[0]) + '</b> (' + c[1] + '): <b>' + c[2].toLocaleString('en-US') + '</b> transistors. Moore\'s law from the 4004 predicts ' + Math.round(m).toLocaleString('en-US') + ' (the brown dot), so the real chip is <b>' + (c[2] / m).toFixed(2) + '×</b> the prediction.' +
        (log ? '' : '<br><small>On a linear scale, every chip before about 2015 is too small to see. That is why these charts use a logarithmic scale.</small>');
    }
    pick(sel);
  });

  /* -------------------------------------------------- 1.5 the abstraction stack in 3D */
  reg('abstraction-stack-3d', function (host) {
    var C = CFV.C;
    var L = [
      ['Physics', C.walnut, 'Electrons and voltages', 'Charge flows through silicon; a voltage near 0 V means 0, near about 1 V means 1.'],
      ['Transistors', C.brass, 'Billions of tiny switches', 'Transistors switch on and off, billions of times a second, as the voltages change.'],
      ['Logic gates', C.mustard, 'AND, OR, NOT', 'Gates combine bits: an AND gate in an adder decides whether to carry a 1.'],
      ['Circuits', C.persimmon, 'Adders, registers, memory cells', 'An adder computes a memory address; a register holds the byte being written.'],
      ['CPU (microarchitecture)', C.rose, 'Pipelines, caches, cores', 'The CPU fetches, decodes and executes the instructions, keeping hot data in its cache.'],
      ['Instruction set', C.plum, 'Machine instructions', 'MOV, ADD, CMP, JNE, CALL… millions of machine instructions carry out the save.'],
      ['Operating system', C.lake, 'Processes, files, memory, drivers', 'The OS finds free blocks on the SSD, updates the file system and calls the storage driver.'],
      ['Language runtime', C.teal, 'Python, JavaScript, libraries', 'The runtime turns writeFile("notes.txt") into a system call to the OS.'],
      ['Application', C.moss, 'Your text editor', 'The editor turns the document into bytes and asks to write them to notes.txt.'],
      ['You', C.sky, 'A button that says Save', 'You click Save. That is all you need to know.']
    ];
    var S = scene3d(host, { distance: 25, lookY: 4.5, height: 400, rotX: 0.38, rotY: 0.6, hint: 'Drag to turn · click a layer' });
    var card = el('div'), nav = el('div', { class: 'w-row', style: 'gap:6px;margin-top:6px;align-items:center' });
    host.appendChild(nav); host.appendChild(card);
    var slabs = [], labs = [], cur = L.length - 1, lift = L.map(function () { return 0; });
    if (S) {
      L.forEach(function (l, i) {
        var w = 9 - i * 0.45;
        var s = S.box(w, 0.7, w * 0.62, l[1]); s.position.set(0, i * 0.95, 0); slabs.push(s);
        var lab = S.label(l[0], [0, 0, 0], 'cf-lab'); lab.follow = s; lab.offset = new S.THREE.Vector3(w / 2 + 0.2, 0, w * 0.31); labs.push(lab);
      });
      CFV.picker(S, slabs.map(function (s, i) { return { obj: s, id: i }; }), function (i) { show(i); });
      S.onFrame(function () {
        slabs.forEach(function (s, i) { var g = i === cur ? 0.6 : 0; lift[i] += (g - lift[i]) * 0.15; s.position.x = lift[i] * 1.6; s.position.y = i * 0.95 + lift[i] * 0.3; });
      });
    }
    var back = el('button', { type: 'button', class: 'btn small', text: '↑ Up a layer', onclick: function () { show(Math.min(L.length - 1, cur + 1)); } });
    var next = el('button', { type: 'button', class: 'btn small primary', text: '↓ Down a layer', onclick: function () { show(Math.max(0, cur - 1)); } });
    var pos = el('span', { style: 'font-size:13.5px;color:#7c5a33' });
    nav.appendChild(back); nav.appendChild(next); nav.appendChild(pos);
    function show(i) {
      cur = i; var l = L[i];
      labs.forEach(function (lb, k) { lb.node.classList.toggle('on', k === i); });
      slabs.forEach(function (s, k) { CFV.fade(s, k === i ? 1 : 0.6); });
      pos.textContent = 'Layer ' + (i + 1) + ' of ' + L.length + ' (counting from the bottom)';
      card.innerHTML = '<div class="cf-card" style="--cfc:' + CFV.hex(l[1]) + ';margin-top:6px"><small>' + esc(l[2]) + '</small><b style="font-size:18px">' + esc(l[0]) + '</b><p style="margin:6px 0 0"><b>When you click Save:</b> ' + esc(l[3]) + '</p></div>';
      back.disabled = i === L.length - 1; next.disabled = i === 0;
    }
    show(cur);
  });
})();
