/* linux.js: a real, small Linux machine inside the page (v86, tools/devops-linux).
   OPSLINUX.start(progress) → Promise       loads the machine and wakes it from a saved state
   OPSLINUX.reset(script)   → Promise       back to the saved state, then runs a set-up script as root
   OPSLINUX.run(script)     → Promise<{code, out}>   runs a script as root, out of sight
   OPSLINUX.type(text), OPSLINUX.onOutput = fn(Uint8Array)   the learner's own terminal */
(function () {
  'use strict';
  var vm = null, state = null, starting = null, agent = '', waiting = null, held = [], timer = 0;
  var L = window.OPSLINUX = { PARTS: 3, onOutput: null, up: false };

  function buf(u) { return u.buffer.slice(u.byteOffset, u.byteOffset + u.length); }
  function b64(s) { var u = new TextEncoder().encode(s), o = ''; for (var i = 0; i < u.length; i++) o += String.fromCharCode(u[i]); return btoa(o); }
  function unb64(s) { var r = atob(s), u = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return new TextDecoder().decode(u); }

  L.start = function (progress) {
    return starting || (starting = Promise.all([
      OPSBINARY.script('vendor/libv86.js'), OPSBINARY.script('vendor/xterm.js'),
      OPSBINARY.load('v86', 1), OPSBINARY.load('linux', L.PARTS, progress)
    ]).then(function (r) {
      state = r[3];
      return new Promise(function (ok, no) {
        var wasm = buf(r[2]);
        vm = new window.V86({
          wasm_fn: function (imports) { return WebAssembly.instantiate(wasm, imports).then(function (w) { return w.instance.exports; }); },
          memory_size: 160 * 1048576, vga_memory_size: 2 * 1048576, uart1: true,
          disable_keyboard: true, disable_mouse: true, disable_speaker: true, net_device: { type: 'none' },
          initial_state: { buffer: buf(state) }, autostart: true
        });
        vm.add_listener('serial0-output-byte', function (b) {
          held.push(b);
          if (!timer) timer = setTimeout(flush, 8);
        });
        vm.add_listener('serial1-output-byte', function (b) {
          if (b !== 10) { agent += String.fromCharCode(b); return; }
          var m = /@(\d+) ?(\S*)/.exec(agent);
          agent = '';
          if (m && waiting) { var w = waiting; waiting = null; w({ code: +m[1], out: unb64(m[2]) }); }
        });
        vm.add_listener('emulator-started', function () { L.up = true; ok(); });
        setTimeout(function () { if (!L.up) no(new Error('The machine did not wake up.')); }, 30000);
      });
    }).catch(function (e) { starting = null; throw e; }));
  };
  function flush() {
    timer = 0;
    var u = new Uint8Array(held);
    held = [];
    if (L.onOutput) L.onOutput(u);
  }
  var queue = Promise.resolve();
  L.run = function (script) {
    return (queue = queue.then(function () {
      return new Promise(function (ok, no) {
        var t = setTimeout(function () { waiting = null; no(new Error('The machine is busy. Press Reset to start again.')); }, 25000);
        waiting = function (r) { clearTimeout(t); ok(r); };
        vm.serial_send_bytes(1, new TextEncoder().encode(b64(script) + '\n'));
      });
    }, function () { queue = Promise.resolve(); return L.run(script); }));
  };
  L.reset = function (script) {
    waiting = null; agent = ''; held = []; queue = Promise.resolve();
    return vm.restore_state(buf(state)).then(function () {
      held = [];
      return script ? L.run(script) : { code: 0, out: '' };
    });
  };
  L.type = function (text) { if (vm) vm.serial_send_bytes(0, new TextEncoder().encode(text)); };
  L.resize = function (rows, cols) { return L.run('stty -F /dev/ttyS0 rows ' + rows + ' cols ' + cols); };
  L.pause = function () { if (vm && L.up) { vm.stop(); } };
  L.resume = function () { if (vm && L.up) { vm.run(); } };
})();
