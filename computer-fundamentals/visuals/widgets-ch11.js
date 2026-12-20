/*
 * Computer Fundamentals course, chapter 11 widgets (A tour of operating systems).
 */
(function () {
  'use strict';
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: function () { fn(); } }); }
  function svgOpen(w, h, label) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;display:block;background:#f6ead6;border:1.5px solid #dfc39a;border-radius:12px" role="img" aria-label="' + label + '">';
  }
  function row() { return el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }); }

  /* -------------------------------------------------- 11.1 six systems, three kernels, in 3D */
  reg('os-stack-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 19, lookY: 1.6, height: 360, rotX: 0.3, rotY: -0.35, hint: 'Drag to turn. Click a stack, or pick a kernel below.' });
    var ctr = row(), out = el('div');
    host.insertBefore(ctr, host.firstChild); host.appendChild(out);
    var K = { NT: ['Windows NT kernel', C.persimmon], XNU: ['XNU kernel (Darwin)', C.plum], LNX: ['Linux kernel', C.teal] };
    var OS = [
      { id: 'win', name: 'Windows', k: 'NT', mid: 'Win32, .NET, DirectX', top: 'Start menu, taskbar, Explorer', col: C.lake, apps: '.exe programs' },
      { id: 'mac', name: 'macOS', k: 'XNU', mid: 'Cocoa / AppKit, Metal', top: 'Dock, menu bar, Finder', col: C.rose, apps: '.app bundles' },
      { id: 'ios', name: 'iOS', k: 'XNU', mid: 'UIKit, SwiftUI', top: 'Home screen of icons', col: C.mustard, apps: 'App Store apps (.ipa)' },
      { id: 'lin', name: 'Linux desktop', k: 'LNX', mid: 'GNU tools, glibc, GTK or Qt', top: 'GNOME or KDE Plasma', col: C.moss, apps: 'Packages (.deb, .rpm, Flatpak)' },
      { id: 'and', name: 'Android', k: 'LNX', mid: 'Android Runtime (ART), Bionic', top: 'Home screen, Google Play', col: C.sky, apps: '.apk / app bundles' },
      { id: 'cro', name: 'ChromeOS', k: 'LNX', mid: 'Chromium, Linux libraries', top: 'Browser-centred desktop', col: C.oak, apps: 'Web apps, Android apps, Linux apps' }
    ];
    var groups = {};
    if (S) {
      var floor = S.box(20, 0.2, 5, 0xb09872); floor.position.set(0, -0.2, 0);
      OS.forEach(function (o, i) {
        var g = new S.THREE.Group(), x = -7.5 + i * 3;
        var k = S.box(2.4, 1.0, 2.4, K[o.k][1]); k.position.set(0, 0.5, 0); g.add(k);
        var m = S.box(2.2, 0.9, 2.2, 0xa88d6a); m.position.set(0, 1.5, 0); g.add(m);
        var t = S.box(2.0, 0.8, 2.0, o.col); t.position.set(0, 2.4, 0); g.add(t);
        g.position.set(x, 0, 0); S.root.add(g); groups[o.id] = g;
        S.label(o.name, [x - 0.9, 3.25, 1.0], 'cf-lab');
      });
      CFV.picker(S, OS.map(function (o) { return { obj: groups[o.id], id: o.id }; }), function (id) { show(id); });
    }
    function highlight(k) {
      OS.forEach(function (o) { var g = groups[o.id]; if (!g) return; CFV.fade(g, !k || o.k === k ? 1 : 0.22); g.position.y = k && o.k === k ? 0.6 : 0; });
    }
    function show(id) {
      var o = OS.filter(function (x) { return x.id === id; })[0];
      highlight(o.k);
      var same = OS.filter(function (x) { return x.k === o.k && x.id !== o.id; }).map(function (x) { return x.name; });
      CFV.card(out, { title: o.name, color: CFV.hex(o.col), rows: [['What you see (top)', esc(o.top)], ['Libraries (middle)', esc(o.mid)], ['Kernel (bottom)', esc(K[o.k][0])], ['Apps come as', esc(o.apps)], ['Shares its kernel with', same.length ? esc(same.join(', ')) : 'nothing else here']] });
    }
    Object.keys(K).forEach(function (k) {
      ctr.appendChild(btn(K[k][0], function () {
        highlight(k);
        var who = OS.filter(function (o) { return o.k === k; }).map(function (o) { return o.name; });
        CFV.card(out, { title: K[k][0], color: CFV.hex(K[k][1]), html: '<small>Raised and solid: every system here built on this kernel. They share the bottom layer, but their libraries and apps are different, so apps still cannot move between them.</small>', rows: [['Systems', esc(who.join(', '))]] });
      }));
    });
    ctr.appendChild(btn('Show all', function () { highlight(null); out.innerHTML = ''; CFV.card(out, { title: 'Bottom: kernel. Middle: libraries. Top: what you see.', color: '#c8611f', html: '<small>Orange = Windows NT, purple = XNU (Apple), teal = Linux. Click any stack.</small>' }); }));
    CFV.card(out, { title: 'Bottom: kernel. Middle: libraries. Top: what you see.', color: '#c8611f', html: '<small>Orange = Windows NT, purple = XNU (Apple), teal = Linux. Click any stack.</small>' });
  });

  /* -------------------------------------------------- 11.1 the family tree on a timeline */
  reg('family-timeline', function (host) {
    var N = [
      ['unix', 'Unix', 1971, 0, null, 0, 'Written at Bell Labs by Ken Thompson and Dennis Ritchie. Its ideas (one file tree, users, processes, pipes, a shell) shaped almost everything after it.'],
      ['bsd', 'BSD', 1978, 1, 'unix', 0, 'Berkeley\'s version of Unix. FreeBSD and OpenBSD still run servers, routers and parts of game consoles.'],
      ['next', 'NeXTSTEP', 1989, 1, 'bsd', 0, 'Steve Jobs\' company NeXT built it on Mach and BSD. Apple bought NeXT in 1997.'],
      ['osx', 'Mac OS X / macOS', 2001, 1, 'next', 0, 'NeXTSTEP grew into Mac OS X, built on Darwin and the XNU kernel. Renamed macOS in 2016.'],
      ['ios', 'iOS', 2007, 2, 'osx', 0, 'The iPhone\'s system: the same Darwin base as macOS with a touch interface. iPadOS, watchOS, tvOS and visionOS followed.'],
      ['linux', 'Linux', 1991, 3, 'unix', 1, 'Linus Torvalds wrote a new kernel inspired by Unix (dashed line: same ideas, no shared code). With GNU tools it became a full system.'],
      ['ubuntu', 'Ubuntu', 2004, 3, 'linux', 0, 'A friendly distribution built on Debian. Common on desktops, servers and in the cloud.'],
      ['android', 'Android', 2008, 4, 'linux', 0, 'Google\'s phone system on the Linux kernel, with its own runtime and apps. Runs most of the world\'s phones.'],
      ['chrome', 'ChromeOS', 2011, 5, 'linux', 0, 'Google\'s browser-centred laptop system, also on the Linux kernel.'],
      ['dos', 'MS-DOS', 1981, 6, null, 0, 'Microsoft\'s text-based system for the IBM PC. Not Unix at all.'],
      ['w95', 'Windows 95/98', 1995, 6, 'dos', 0, 'The consumer Windows line, still built on DOS. It ended with Windows ME in 2000.'],
      ['nt', 'Windows NT', 1993, 7, null, 0, 'A new kernel designed by Dave Cutler\'s team at Microsoft, for reliability and security.'],
      ['xp', 'Windows XP', 2001, 7, 'nt', 0, 'The first consumer Windows on the NT kernel; the DOS line joined here (dashed).'],
      ['w11', 'Windows 11', 2021, 7, 'xp', 0, 'Still the NT kernel, like every modern Windows.']
    ];
    var EXTRA = [['w95', 'xp']];
    var pick = 'unix', pic = el('div'), out = el('div');
    host.appendChild(pic); host.appendChild(out);
    var X = function (y) { return 40 + (y - 1968) * 10.2; }, Y = function (r) { return 46 + r * 34; };
    var CO = ['#8b6b4a', '#8a5a9a', '#8a5a9a', '#8a5a9a', '#c96f8a', '#3f9a8f', '#3f9a8f', '#3f9a8f', '#3f9a8f', '#d9703c', '#d9703c', '#d9703c', '#d9703c', '#d9703c'];
    function byId(id) { return N.filter(function (n) { return n[0] === id; })[0]; }
    function paint() {
      var s = svgOpen(640, 330, 'Operating system family tree');
      for (var yr = 1970; yr <= 2020; yr += 10) s += '<line x1="' + X(yr) + '" x2="' + X(yr) + '" y1="22" y2="300" stroke="#e5d3b3"/><text x="' + X(yr) + '" y="318" text-anchor="middle" style="font:600 10.5px var(--mono);fill:#7c5a33">' + yr + '</text>';
      function edge(a, b, dashed) { s += '<path d="M' + X(a[2]) + ' ' + Y(a[3]) + ' C' + (X(a[2]) + 30) + ' ' + Y(a[3]) + ' ' + (X(b[2]) - 30) + ' ' + Y(b[3]) + ' ' + X(b[2]) + ' ' + Y(b[3]) + '" fill="none" stroke="#9c7b55" stroke-width="2"' + (dashed ? ' stroke-dasharray="5 5"' : '') + '/>'; }
      N.forEach(function (n) { if (n[4]) edge(byId(n[4]), n, n[5]); });
      EXTRA.forEach(function (e) { edge(byId(e[0]), byId(e[1]), 1); });
      N.forEach(function (n, i) {
        var on = n[0] === pick, x = X(n[2]), y = Y(n[3]), end = n[2] > 2009;
        s += '<g data-n="' + n[0] + '" style="cursor:pointer"><circle cx="' + x + '" cy="' + y + '" r="' + (on ? 10 : 7) + '" fill="' + CO[i] + '" stroke="' + (on ? '#3b2a1a' : '#fbf3e4') + '" stroke-width="2"/>';
        s += '<text x="' + Math.min(Math.max(x, 40), 600) + '" y="' + (y - 13) + '" text-anchor="middle" style="font:' + (on ? 800 : 700) + ' 11.5px var(--sans);fill:#3b2a1a">' + n[1] + '</text></g>';
      });
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('g[data-n]').forEach(function (g) { g.addEventListener('click', function () { pick = g.getAttribute('data-n'); paint(); }); });
      var n = byId(pick), line = [], cur = n;
      while (cur) { line.push(cur[1]); cur = cur[4] ? byId(cur[4]) : null; }
      CFV.card(out, { title: n[1] + ' (' + n[2] + ')', color: CO[N.indexOf(n)], html: '<small>' + esc(n[6]) + '</small>', rows: [['Line of descent', esc(line.join(' ← '))]] });
    }
    paint();
  });

  /* -------------------------------------------------- 11.2 the main folders on each system */
  reg('folder-map', function (host) {
    var T = {
      Windows: [[0, 'C:\\', 'The system drive. Other drives get other letters (D:, E:).'], [1, 'Windows', 'The operating system itself. Never delete or move anything here.', 1], [2, 'System32', 'Core programs and drivers (despite the name, 64-bit ones).', 1], [1, 'Program Files', 'Installed 64-bit apps. Needs administrator rights to change.'], [1, 'Program Files (x86)', 'Older 32-bit apps.'], [1, 'ProgramData', 'Hidden. Settings and data shared by all users.'], [1, 'Users', 'One folder per person.'], [2, 'ada', 'Ada\'s home: what %USERPROFILE% points to.'], [3, 'Desktop, Documents, Downloads', 'Your own files. Back these up.'], [3, 'AppData', 'Hidden. Each app\'s settings and caches for Ada. Roaming, Local and LocalLow inside.']],
      macOS: [[0, '/', 'The root of the one and only tree. No drive letters.'], [1, 'Applications', 'Apps for everyone (.app bundles).'], [1, 'System', 'The OS, on a sealed read-only volume. Even an admin cannot change it.', 1], [1, 'Library', 'Settings and support files for all users.'], [1, 'Users', 'One home folder per person.'], [2, 'ada  (~)', 'Ada\'s home folder. ~ is shorthand for it.'], [3, 'Desktop, Documents, Downloads', 'Your own files. Time Machine backs them up.'], [3, 'Library', 'Hidden. Ada\'s app settings, caches and support files.'], [1, 'Volumes', 'Every other drive appears here, such as /Volumes/USB.'], [1, 'usr, bin, etc', 'Unix programs and settings, hidden from Finder.', 1]],
      Linux: [[0, '/', 'The root. Every disk is mounted somewhere inside this one tree.'], [1, 'home', 'Users\' home folders.'], [2, 'ada  (~)', 'Ada\'s files, plus hidden dotfiles such as .bashrc and .config.'], [1, 'root', 'The root (administrator) user\'s home.'], [1, 'etc', 'System-wide settings, as plain text files.', 1], [1, 'usr', 'Installed programs (/usr/bin) and libraries (/usr/lib).'], [1, 'var', 'Changing data: logs in /var/log, caches, databases.'], [1, 'tmp', 'Temporary files, often wiped at reboot.'], [1, 'dev', 'Devices shown as files: /dev/sda is the first disk.'], [1, 'proc', 'Live kernel information as files: try cat /proc/cpuinfo.'], [1, 'media, mnt', 'Where USB drives and other disks get mounted.']]
    };
    var sys = 'Windows', sel = 0, t1 = el('div'), pic = el('div'), out = el('div');
    host.appendChild(t1); host.appendChild(pic); host.appendChild(out);
    function paint() {
      var L = T[sys], s = svgOpen(640, 30 + L.length * 30, sys + ' folders');
      L.forEach(function (r, i) {
        var x = 24 + r[0] * 30, y = 18 + i * 30, on = i === sel;
        if (r[0]) s += '<path d="M' + (x - 18) + ' ' + (y - 14) + ' V' + (y + 11) + ' H' + (x - 4) + '" fill="none" stroke="#cdb48c" stroke-width="1.5"/>';
        s += '<g data-i="' + i + '" style="cursor:pointer"><rect x="' + x + '" y="' + y + '" width="' + (r[1].length * 8.2 + 40) + '" height="24" rx="8" fill="' + (on ? '#d9703c' : r[3] ? '#e8c9b8' : '#efe2ca') + '" stroke="#cdb48c"/>';
        s += '<text x="' + (x + 10) + '" y="' + (y + 16.5) + '" style="font:700 12px var(--mono);fill:' + (on ? '#fbf3e4' : '#3b2a1a') + '">📁 ' + esc(r[1]) + '</text></g>';
      });
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('g[data-i]').forEach(function (g) { g.addEventListener('click', function () { sel = +g.getAttribute('data-i'); paint(); }); });
      var path = [], d = L[sel][0];
      for (var i = sel; i >= 0; i--) if (L[i][0] === d) { path.unshift(L[i][1].split('  ')[0]); d--; }
      var full = sys === 'Windows' ? path.join('\\').replace('\\\\', '\\') : ('/' + path.slice(1).join('/'));
      CFV.card(out, { title: full, color: L[sel][3] ? '#a0402a' : '#3f9a8f', html: '<small>' + esc(L[sel][2]) + (L[sel][3] ? ' <b style="color:#a0402a">System area: look, don\'t touch.</b>' : '') + '</small>' });
    }
    SD.tabs(t1, ['Windows', 'macOS', 'Linux'], function (i) { sys = ['Windows', 'macOS', 'Linux'][i]; sel = 0; paint(); });
  });

  /* -------------------------------------------------- 11.3 inside a Mac app bundle */
  reg('app-bundle', function (host) {
    var open = false, gone = false, sel = -1;
    var ctr = row(), pic = el('div'), out = el('div');
    host.appendChild(ctr); host.appendChild(pic); host.appendChild(out);
    var F = [
      [0, 'Notes.app', 'What Finder shows as one app icon is really a folder.'],
      [1, 'Contents', 'Everything lives inside Contents.'],
      [2, 'Info.plist', 'A small settings file: the app\'s name, version, icon, and which file to run. macOS reads it before launching.'],
      [2, 'MacOS', 'The folder with the actual program.'],
      [3, 'Notes', 'The executable: machine code in Mach-O format. On Apple silicon it contains ARM code (a "universal" app holds Intel code too).'],
      [2, 'Resources', 'Pictures, sounds, the icon and the interface text in every language.'],
      [3, 'AppIcon.icns', 'The icon shown in Finder and the Dock.'],
      [3, 'en.lproj, fr.lproj, ja.lproj', 'Translations: macOS picks the folder matching your language.'],
      [2, 'Frameworks', 'Libraries the app brings with it.'],
      [2, '_CodeSignature', 'The developer\'s digital signature. Gatekeeper checks it, so any change to the bundle is detected.']
    ];
    var LEFT = ['~/Library/Containers/com.example.notes', '~/Library/Preferences/com.example.notes.plist', '~/Library/Caches/com.example.notes'];
    function paint() {
      var vis = open ? F : F.slice(0, 1), H = 40 + vis.length * 30 + (gone ? 120 : 0), s = svgOpen(640, Math.max(H, 120), 'Inside an app bundle');
      if (!gone) vis.forEach(function (r, i) {
        var x = 20 + r[0] * 34, y = 16 + i * 30, on = i === sel, isFolder = i === 0 || [1, 3, 5, 8, 9].indexOf(i) >= 0;
        if (r[0]) s += '<path d="M' + (x - 20) + ' ' + (y - 14) + ' V' + (y + 11) + ' H' + (x - 4) + '" fill="none" stroke="#cdb48c" stroke-width="1.5"/>';
        s += '<g data-i="' + i + '" style="cursor:pointer"><rect x="' + x + '" y="' + y + '" width="' + (r[1].length * 8 + 46) + '" height="24" rx="8" fill="' + (on ? '#8a5a9a' : i === 0 ? '#e9c7d3' : '#efe2ca') + '" stroke="#cdb48c"/><text x="' + (x + 10) + '" y="' + (y + 16.5) + '" style="font:700 12px var(--mono);fill:' + (on ? '#fbf3e4' : '#3b2a1a') + '">' + (i === 0 ? '🗒 ' : isFolder ? '📁 ' : '📄 ') + esc(r[1]) + '</text></g>';
      });
      else {
        s += '<text x="20" y="32" style="font:700 13px var(--sans);fill:#3b2a1a">🗑 Notes.app is in the Trash. But these were left behind in Ada\'s Library:</text>';
        LEFT.forEach(function (l, i) { s += '<rect x="20" y="' + (48 + i * 32) + '" width="420" height="24" rx="8" fill="#f1d9c4" stroke="#cdb48c"/><text x="30" y="' + (64 + i * 32) + '" style="font:700 12px var(--mono);fill:#6b4423">' + esc(l) + '</text>'; });
      }
      pic.innerHTML = s + '</svg>';
      pic.querySelectorAll('g[data-i]').forEach(function (g) { g.addEventListener('click', function () { sel = +g.getAttribute('data-i'); if (sel === 0) open = true; paint(); }); });
      if (gone) CFV.card(out, { title: 'Uninstalled, mostly', color: '#c96f8a', html: '<small>Dragging an app to the Trash removes the bundle. Its settings and caches stay in ~/Library, so reinstalling remembers your settings. Delete them too if you want a clean slate, or use the app\'s own uninstaller if it has one.</small>' });
      else if (sel >= 0) CFV.card(out, { title: F[sel][1], color: '#8a5a9a', html: '<small>' + esc(F[sel][2]) + '</small>' });
      else CFV.card(out, { title: 'One icon, many files', color: '#8a5a9a', html: '<small>Press "Show Package Contents" (or click the app) to look inside, then click any item.</small>' });
    }
    ctr.appendChild(btn('Show Package Contents', function () { open = true; gone = false; paint(); }, true));
    ctr.appendChild(btn('Drag to the Trash', function () { gone = true; paint(); }));
    ctr.appendChild(btn('Reset', function () { open = false; gone = false; sel = -1; paint(); }));
    paint();
  });

  /* -------------------------------------------------- 11.4 a package manager resolving dependencies */
  reg('apt-sim', function (host) {
    var REPO = { libc: [], zlib: ['libc'], ssl: ['libc'], ffmpeg: ['libc', 'zlib'], qt: ['libc', 'zlib'], gtk: ['libc', 'zlib'], curl: ['ssl', 'zlib'], python3: ['libc', 'ssl', 'zlib'], libvlc: ['ffmpeg', 'libc'], gimp: ['gtk', 'libc', 'zlib'], git: ['curl', 'libc', 'zlib'], vlc: ['libvlc', 'qt'] };
    var SIZE = { libc: 3.1, zlib: 0.2, ssl: 2.4, ffmpeg: 9.8, qt: 22.5, gtk: 7.6, curl: 0.9, python3: 6.2, libvlc: 4.1, gimp: 21.0, git: 8.7, vlc: 3.3 };
    var APPS = ['vlc', 'gimp', 'git', 'python3'];
    var inst, manual, flash = [], log = [];
    function reset() { inst = { libc: 1 }; manual = {}; flash = []; log = ['$ # a fresh system with only libc installed']; }
    var lvl = {}; function L(p) { if (lvl[p] == null) lvl[p] = REPO[p].length ? 1 + Math.max.apply(null, REPO[p].map(L)) : 0; return lvl[p]; }
    Object.keys(REPO).forEach(L);
    var POS = {}, rows = {};
    Object.keys(REPO).forEach(function (p) { (rows[lvl[p]] = rows[lvl[p]] || []).push(p); });
    Object.keys(rows).forEach(function (r) { rows[r].forEach(function (p, i) { POS[p] = [320 + (i - (rows[r].length - 1) / 2) * 112, 270 - r * 56]; }); });
    var ctr = row(), ctr2 = row(), pic = el('div'), term = el('div', { style: 'background:#3a2c20;color:#f1dfc0;font:12.5px/1.5 var(--mono);border-radius:12px;padding:10px 14px;height:150px;overflow:auto;border:2px solid #6b4f36;margin-top:8px' }), stats = el('div');
    host.appendChild(ctr); host.appendChild(ctr2); host.appendChild(pic); host.appendChild(stats); host.appendChild(term);
    function order(p) { var out = [], seen = {}; (function v(x) { if (seen[x] || inst[x]) return; seen[x] = 1; REPO[x].forEach(v); out.push(x); })(p); return out; }
    APPS.forEach(function (a) {
      ctr.appendChild(btn('apt install ' + a, function () {
        log.push('$ sudo apt install ' + a);
        if (inst[a]) { log.push(a + ' is already the newest version.'); manual[a] = 1; flash = []; paint(); return; }
        var o = order(a), mb = o.reduce(function (t, p) { return t + SIZE[p]; }, 0);
        log.push('The following NEW packages will be installed: ' + o.join(' '));
        log.push('Need to get ' + mb.toFixed(1) + ' MB. Checking signatures... OK');
        o.forEach(function (p) { inst[p] = 1; log.push('Setting up ' + p + ' ...'); });
        manual[a] = 1; flash = o; paint();
      }, true));
    });
    APPS.forEach(function (a) {
      ctr2.appendChild(btn('apt remove ' + a, function () {
        log.push('$ sudo apt remove ' + a);
        if (!inst[a]) log.push('Package ' + a + ' is not installed.');
        else { delete inst[a]; delete manual[a]; log.push('Removing ' + a + ' ...'); }
        flash = []; paint();
      }));
    });
    ctr2.appendChild(btn('apt autoremove', function () {
      log.push('$ sudo apt autoremove');
      var need = { libc: 1 }; (function mark() { var changed = false; Object.keys(inst).forEach(function (p) { if (manual[p] || need[p]) REPO[p].forEach(function (d) { if (inst[d] && !need[d]) { need[d] = 1; changed = true; } }); }); if (changed) mark(); })();
      Object.keys(manual).forEach(function (m) { need[m] = 1; });
      var gone = Object.keys(inst).filter(function (p) { return !need[p]; });
      if (!gone.length) log.push('0 to remove.'); else { gone.forEach(function (p) { delete inst[p]; }); log.push('Removing no-longer-needed packages: ' + gone.join(' ')); }
      flash = []; paint();
    }));
    ctr2.appendChild(btn('Reset', function () { reset(); paint(); }));
    function paint() {
      var s = svgOpen(640, 320, 'Package dependency graph');
      Object.keys(REPO).forEach(function (p) { REPO[p].forEach(function (d) { var a = POS[p], b = POS[d], on = inst[p] && inst[d]; s += '<line x1="' + a[0] + '" y1="' + (a[1] + 12) + '" x2="' + b[0] + '" y2="' + (b[1] - 12) + '" stroke="' + (on ? '#3f9a8f' : '#dcc7a4') + '" stroke-width="' + (on ? 2 : 1.2) + '"/>'; }); });
      Object.keys(REPO).forEach(function (p) {
        var a = POS[p], i = inst[p], f = flash.indexOf(p) >= 0, isApp = APPS.indexOf(p) >= 0 || p === 'vlc';
        s += '<rect x="' + (a[0] - 46) + '" y="' + (a[1] - 13) + '" width="92" height="26" rx="13" fill="' + (f ? '#d9703c' : i ? (manual[p] ? '#4f86b8' : '#3f9a8f') : '#efe2ca') + '" stroke="' + (isApp ? '#8a5a9a' : '#cdb48c') + '" stroke-width="' + (isApp ? 2 : 1) + '"/><text x="' + a[0] + '" y="' + (a[1] + 4.5) + '" text-anchor="middle" style="font:700 11.5px var(--mono);fill:' + (i ? '#fbf3e4' : '#8b7355') + '">' + p + '</text>';
      });
      s += '<text x="14" y="312" style="font:600 10.5px var(--sans);fill:#7c5a33">blue = you asked for it   teal = pulled in as a dependency   orange = just installed   arrows point to what a package needs</text>';
      pic.innerHTML = s + '</svg>';
      var n = Object.keys(inst).length, mb = Object.keys(inst).reduce(function (t, p) { return t + SIZE[p]; }, 0);
      SD.stats(stats, [['Packages installed', n], ['You asked for', Object.keys(manual).length], ['Disk used', mb.toFixed(1) + ' MB']]);
      term.innerHTML = log.slice(-40).map(function (l) { return '<div' + (l[0] === '$' ? ' style="color:#9fd3c7"' : '') + '>' + esc(l) + '</div>'; }).join('');
      term.scrollTop = term.scrollHeight;
    }
    reset(); paint();
  });

  /* -------------------------------------------------- 11.5 app sandboxes on a phone, in 3D */
  reg('phone-sandbox-3d', function (host) {
    var C = CFV.C, S = scene3d(host, { distance: 14, lookY: 0.6, height: 360, rotX: 0.55, rotY: -0.35, hint: 'Drag to turn. Pick what an app tries to do.' });
    var ctr = row(), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.insertBefore(ctr, host.firstChild); host.appendChild(stats); host.appendChild(note);
    var APPS = [['Chat', C.teal, -1.6, -1.6], ['Maps', C.lake, 1.6, -1.6], ['Torch', C.mustard, -1.6, 1.4], ['Bank', C.plum, 1.6, 1.4]];
    var RES = { camera: [-5.2, 0.6, -2.2, C.rose, 'Camera'], location: [5.2, 0.6, -2.2, C.moss, 'Location'], contacts: [-5.2, 0.6, 2.2, C.persimmon, 'Contacts'] };
    var ball = null, walls = {}, busy = false, ok = 0, blocked = 0;
    if (S) {
      var body = S.box(6.4, 0.3, 7.4, 0x5c4a3a); body.position.set(0, -0.15, 0);
      var screen = S.box(5.9, 0.05, 6.9, 0x9c8a74); screen.position.set(0, 0.03, 0);
      APPS.forEach(function (a) {
        var b = S.box(1.2, 0.5, 1.2, a[1]); b.position.set(a[2], 0.3, a[3]);
        var w = CFV.edges(S, 2.6, 1.4, 2.5, 0x6b4a33, 0.9); w.position.set(a[2], 0.7, a[3]); walls[a[0]] = w;
        S.label(a[0], [a[2] - 0.5, 1.6, a[3] + 0.6], 'cf-lab');
      });
      Object.keys(RES).forEach(function (k) { var r = RES[k], s = S.sphere(0.55, r[3]); s.position.set(r[0], r[1], r[2]); S.label(r[4], [r[0] - 0.6, r[1] + 1.0, r[2]], 'cf-lab'); });
      ball = S.sphere(0.22, 0xfbf3e4); ball.position.set(-1.6, 0.9, -1.6); ball.visible = false;
    }
    function at(app) { var a = APPS.filter(function (x) { return x[0] === app; })[0]; return [a[2], 0.9, a[3]]; }
    function paint(msg) { SD.stats(stats, [['Requests allowed', ok, 'ok'], ['Requests blocked', blocked, blocked ? 'bad' : null]]); if (msg) note.innerHTML = msg; }
    function run(from, to, allowed, msg1, msg2) {
      if (busy) return; busy = true;
      paint(msg1);
      if (!S || !ball) { if (allowed) ok++; else blocked++; paint(msg2); busy = false; return; }
      var p = at(from); ball.visible = true; ball.position.set(p[0], p[1], p[2]); ball.material.color.setHex(0xfbf3e4);
      var w = walls[from];
      var dx = to[0] - p[0], dz = to[2] - p[2], len = Math.hypot(dx, dz) || 1;
      var edge = [p[0] + dx / len * 1.25, 0.9, p[2] + dz / len * 1.25];
      S.moveTo(ball, edge[0], edge[1], edge[2], 600).then(function () {
        if (!allowed) {
          ball.material.color.setHex(0xb5482f); if (w) w.material.color.setHex(0xb5482f);
          blocked++; paint(msg2);
          return new Promise(function (r) { setTimeout(r, 700); }).then(function () { if (w) w.material.color.setHex(0x6b4a33); return S.moveTo(ball, p[0], p[1], p[2], 500); });
        }
        ball.material.color.setHex(0x6fbf73);
        return S.moveTo(ball, to[0], to[1] + 0.2, to[2], 800).then(function () { ok++; paint(msg2); return S.moveTo(ball, p[0], p[1], p[2], 800); });
      }).then(function () { ball.visible = false; busy = false; });
    }
    ctr.appendChild(btn('Torch reads Chat\'s messages', function () { run('Torch', at('Chat'), false, 'Torch tries to open Chat\'s private folder...', 'Blocked by the sandbox. Each app is a separate user with its own private folder; no permission can unlock another app\'s data.'); }, true));
    ctr.appendChild(btn('Maps asks for location (you allow while using)', function () { run('Maps', RES.location, true, 'Maps asks: "Allow Maps to use your location?" You choose "While using the app".', 'Allowed: Maps gets your location, but only while it is on screen. Stop using it and the permission no longer applies.'); }));
    ctr.appendChild(btn('Torch asks for contacts (you deny)', function () { run('Torch', RES.contacts, false, 'Torch asks: "Allow Torch to access your contacts?" A torch does not need contacts, so you tap "Don\'t allow".', 'Denied. The OS refuses every attempt to read contacts. The torch still works, because it never needed them.'); }));
    ctr.appendChild(btn('Chat uses the camera (allowed earlier)', function () { run('Chat', RES.camera, true, 'You start a video call in Chat, which you allowed to use the camera last week.', 'Allowed, and a green dot appears at the top of the screen so you always know the camera is on.'); }));
    ctr.appendChild(btn('Bank reads its own data', function () { run('Bank', [1.6, 0.9, 2.0], true, 'The bank app reads the login token it stored earlier, inside its own sandbox.', 'Always allowed: an app can use its own folder freely. Only crossing the walls needs permission.'); }));
    paint('Each box is an app; the outline around it is its sandbox. Coloured balls outside are things that need a permission. Pick a request.');
  });

  /* -------------------------------------------------- 11.5 battery and background work */
  reg('battery-sim', function (host) {
    var apps = 15, screenH = 4, push = false, doze = false;
    var sl = el('div'), t1 = el('div'), pic = el('div'), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(sl); host.appendChild(t1); host.appendChild(pic); host.appendChild(stats); host.appendChild(note);
    SD.slider(sl, { label: 'Apps that check for new messages', min: 0, max: 30, step: 1, value: apps }, function (v) { apps = v; paint(); });
    SD.slider(sl, { label: 'Screen-on time per day', min: 0, max: 10, step: 0.5, value: screenH, fmt: function (v) { return v + ' h'; } }, function (v) { screenH = v; paint(); });
    var tg = row(); t1.appendChild(tg);
    var bPush = btn('', function () { push = !push; paint(); }), bDoze = btn('', function () { doze = !doze; paint(); });
    tg.appendChild(bPush); tg.appendChild(bDoze);
    function paint() {
      bPush.textContent = (push ? '✓ ' : '') + 'Push notifications (one shared connection)';
      bDoze.textContent = (doze ? '✓ ' : '') + 'Deep sleep when the screen is off (Doze)';
      bPush.classList.toggle('primary', push); bDoze.classList.toggle('primary', doze);
      var BAT = 15, base = 0.05, screenW = 1.4;
      var wakesPerHour = push ? 2 : apps * 12, wakeJ = 10;
      if (doze) wakesPerHour = push ? 1 : Math.min(wakesPerHour, 4);
      var offW = base + wakesPerHour * wakeJ / 3600, onW = screenW + base + (push ? 2 : apps * 12) * wakeJ / 3600;
      var perDay = onW * screenH + offW * (24 - screenH), hours = BAT / (perDay / 24);
      var parts = [['Screen', screenW * screenH, '#d9703c'], ['Waking up to check', (push ? 2 : apps * 12) * wakeJ / 3600 * screenH + wakesPerHour * wakeJ / 3600 * (24 - screenH), '#c96f8a'], ['Idle', base * 24, '#3f9a8f']];
      var s = svgOpen(640, 130, 'Where the battery goes'), x = 30, tot = parts.reduce(function (a, p) { return a + p[1]; }, 0), scale = 580 / Math.max(tot, BAT);
      s += '<rect x="30" y="30" width="' + (BAT * scale) + '" height="44" rx="10" fill="none" stroke="#8b7355" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (30 + BAT * scale) + '" y="22" text-anchor="end" style="font:700 11px var(--sans);fill:#7c5a33">one full battery (15 Wh)</text>';
      parts.forEach(function (p) { var w = p[1] * scale; s += '<rect x="' + x + '" y="34" width="' + Math.max(0, w) + '" height="36" fill="' + p[2] + '"/>'; x += w; });
      parts.forEach(function (p, i) { s += '<rect x="' + (30 + i * 215) + '" y="100" width="14" height="14" rx="3" fill="' + p[2] + '"/><text x="' + (50 + i * 215) + '" y="112" style="font:600 11px var(--sans);fill:#3b2a1a">' + p[0] + ': ' + p[1].toFixed(1) + ' Wh/day</text>'; });
      pic.innerHTML = s + '</svg>';
      SD.stats(stats, [['Energy used per day', perDay.toFixed(1) + ' Wh'], ['Battery lasts about', hours >= 48 ? (hours / 24).toFixed(1) + ' days' : hours.toFixed(0) + ' hours', hours < 24 ? 'bad' : 'ok'], ['Radio wake-ups per hour (screen off)', Math.round(wakesPerHour)]]);
      note.innerHTML = push ? 'With push, Apple\'s or Google\'s server holds one connection for all apps and wakes the phone only when a message really arrives. The screen is now the main cost.' : 'Each app wakes the radio every 5 minutes to ask "anything new?", and each wake keeps the radio on for seconds. Turn on push and Doze to see why phones forbid this.';
    }
    paint();
  });

  /* -------------------------------------------------- 11.6 the same task on five systems */
  reg('same-task', function (host) {
    var SYS = [['Windows', '#4f86b8'], ['macOS', '#c96f8a'], ['Linux', '#6f8f3e'], ['Android', '#3f9a8f'], ['iOS', '#d9a53b']];
    var TASKS = {
      'Force-quit a frozen app': ['Ctrl + Shift + Esc, then End task', '⌘ + ⌥ + Esc, then Force Quit', 'System Monitor, or kill PID / xkill', 'Recent apps, swipe it away; or Settings → Apps → Force stop', 'Swipe up and pause, then swipe the app up'],
      'Take a screenshot': ['Win + Shift + S (part) or PrtScn', '⌘ + Shift + 3 (all) or 4 (part)', 'PrtScn (GNOME opens a screenshot tool)', 'Power + Volume down', 'Side button + Volume up'],
      'Install an app': ['Microsoft Store, winget, or the maker\'s installer', 'App Store, a .dmg, or Homebrew', 'Software centre, apt / dnf, or Flatpak', 'Google Play (or sideload an .apk)', 'App Store (alternative stores in the EU)'],
      'See what uses the battery or CPU': ['Task Manager; Settings → System → Power', 'Activity Monitor (CPU and Energy tabs)', 'top / htop, or System Monitor', 'Settings → Battery', 'Settings → Battery'],
      'Update the system': ['Settings → Windows Update', 'System Settings → General → Software Update', 'sudo apt update && sudo apt upgrade (or the update tool)', 'Settings → System → Software update', 'Settings → General → Software Update'],
      'Encrypt the storage': ['BitLocker / Device encryption', 'FileVault', 'LUKS, chosen when installing', 'On by default', 'On by default (with a passcode)'],
      'Open a command line': ['Windows Terminal (PowerShell)', 'Terminal (zsh)', 'Terminal (bash), often Ctrl + Alt + T', 'Not built in (apps like Termux)', 'Not available to users'],
      'Find a lost device': ['Settings → Find my device', 'Find My', 'Not built in', 'Find My Device', 'Find My']
    };
    var names = Object.keys(TASKS), t1 = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;margin:6px 0' }), grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-top:6px' });
    host.appendChild(t1); host.appendChild(grid);
    var bs = names.map(function (n, i) { var b = btn(n, function () { show(i); }); t1.appendChild(b); return b; });
    function show(i) {
      bs.forEach(function (b, k) { b.classList.toggle('primary', k === i); });
      grid.innerHTML = SYS.map(function (s, k) { return '<div class="cf-card" style="--cfc:' + s[1] + ';margin:0"><b>' + s[0] + '</b><div style="font-size:13.5px;margin-top:4px">' + esc(TASKS[names[i]][k]) + '</div></div>'; }).join('');
    }
    show(0);
  });

  /* -------------------------------------------------- 11.6 will this file name work everywhere? */
  reg('portability-check', function (host) {
    var a = 'notes: draft.txt', b = '';
    var presets = [['notes: draft.txt', ''], ['Logo.png', 'logo.png'], ['report.', ''], ['CON.txt', ''], ['photo?.jpg', ''], ['holiday photos 2026.jpg', ''], ['café.txt', '']];
    var ctr = el('div', { class: 'w-row', style: 'gap:6px;flex-wrap:wrap;margin:6px 0' }), form = row(), out = el('div');
    var ia = el('input', { type: 'text', 'aria-label': 'File name', value: a, style: 'flex:1;min-width:180px;font:13px var(--mono);padding:7px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    var ib = el('input', { type: 'text', 'aria-label': 'Another file already in the folder', placeholder: 'another file already in the folder (optional)', style: 'flex:1;min-width:180px;font:13px var(--mono);padding:7px 10px;border-radius:10px;border:1.5px solid #cdb48c;background:#fbf0dc;color:#3b2a1a' });
    form.appendChild(ia); form.appendChild(ib);
    host.appendChild(ctr); host.appendChild(form); host.appendChild(out);
    presets.forEach(function (p) { ctr.appendChild(btn(p[0] + (p[1] ? ' + ' + p[1] : ''), function () { ia.value = p[0]; ib.value = p[1]; paint(); })); });
    ia.addEventListener('input', paint); ib.addEventListener('input', paint);
    function check(os, n, other) {
      if (!n) return [0, 'empty name'];
      if (os === 'Windows') {
        var bad = n.match(/[\\/:*?"<>|]/); if (bad) return [0, 'the character ' + bad[0] + ' is not allowed'];
        if (/[ .]$/.test(n)) return [0, 'Windows silently drops a trailing space or dot'];
        if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(n)) return [0, n.split('.')[0].toUpperCase() + ' is a reserved device name from the DOS days'];
      } else if (os === 'macOS') {
        if (/[/:]/.test(n)) return [0, '/ and : are not allowed in Finder names'];
      } else if (/\//.test(n)) return [0, '/ is the only forbidden character, and this has one'];
      if (other) {
        var same = os === 'Linux' ? n === other : n.toLowerCase() === other.toLowerCase();
        if (same && n !== other) return [0, 'clashes with ' + other + ': this system ignores case, so they are the same file'];
        if (same) return [0, 'a file with exactly this name already exists'];
        if (n.toLowerCase() === other.toLowerCase()) return [1, 'fine here, but it differs from ' + other + ' only by case: copying the folder to Windows or a Mac will clash'];
      }
      if (/[^\x00-\x7f]/.test(n)) return [1, 'fine; accented letters work, but very old tools may mangle them'];
      if (/ /.test(n)) return [1, 'fine, but spaces need quotes in the terminal: "' + n + '"'];
      return [1, 'fine'];
    }
    function paint() {
      var n = ia.value, o = ib.value.trim();
      var rows = ['Windows', 'macOS', 'Linux'].map(function (os) { var r = check(os, n, o); return [os, '<span style="color:' + (r[0] ? '#3f7a4a' : '#a0402a') + ';font-weight:800">' + (r[0] ? '✓ ' : '✗ ') + '</span>' + esc(r[1])]; });
      var allOk = ['Windows', 'macOS', 'Linux'].every(function (os) { return check(os, n, o)[0]; });
      CFV.card(out, { title: allOk ? 'Portable: safe on all three' : 'Not portable', color: allOk ? '#3f9a8f' : '#c96f8a', rows: rows, html: '<small>Safest habit: letters, digits, - and _, with one dot before the extension.</small>' });
    }
    paint();
  });
})();
