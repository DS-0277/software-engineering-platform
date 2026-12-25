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
  // the machine's own usermod lacks a library: this stand-in does the part the lessons use (usermod -aG group,group user)
  var FIX = "printf '#!/bin/sh\\nprintf \"\\\\033[H\\\\033[2J\"\\n' > /usr/bin/clear; chmod 755 /usr/bin/clear\ncat > /usr/sbin/usermod <<'X'\n#!/bin/bash\n[ $(id -u) = 0 ] || { echo 'usermod: Permission denied.'; exit 1; }\nadd=0; while getopts ':aG:' o; do case $o in a) add=1;; G) G=$OPTARG;; *) echo 'usermod: this small machine only knows -aG'; exit 2;; esac; done; shift $((OPTIND-1)); U=$1\nid \"$U\" >/dev/null 2>&1 || { echo \"usermod: user '$U' does not exist\"; exit 6; }\nfor g in ${G//,/ }; do grep -q \"^$g:\" /etc/group || { echo \"usermod: group '$g' does not exist\"; exit 6; }; done\nawk -F: -v OFS=: -v u=\"$U\" -v want=\"$G\" -v add=$add 'BEGIN{n=split(want,a,\",\");for(i=1;i<=n;i++)w[a[i]]=1}{m=split($4,b,\",\");s=\"\";has=0;for(i=1;i<=m;i++){if(b[i]==u){has=1;if(!add&&!($1 in w))continue}s=s (s==\"\"?\"\":\",\") b[i]}if(($1 in w)&&!has)s=s (s==\"\"?\"\":\",\") u;$4=s;print}' /etc/group > /etc/group.new && cat /etc/group.new > /etc/group && rm /etc/group.new\nX\nchmod 755 /usr/sbin/usermod\n";
  L.reset = function (script) {
    waiting = null; agent = ''; held = []; queue = Promise.resolve();
    return vm.restore_state(buf(state)).then(function () {
      held = [];
      return L.run(FIX + (script || ''));
    });
  };
  L.type = function (text) { if (vm) vm.serial_send_bytes(0, new TextEncoder().encode(text)); };
  L.resize = function (rows, cols) { return L.run('stty -F /dev/ttyS0 rows ' + rows + ' cols ' + cols); };
  L.pause = function () { if (vm && L.up) { vm.stop(); } };
  L.resume = function () { if (vm && L.up) { vm.run(); } };
})();
