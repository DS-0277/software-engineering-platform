/*
 * machines.js: machine images and first starts. `packer` bakes an image out of a *.pkr.hcl file, `cloud-init` checks
 * user data, and every harbour_server in the cloud becomes a machine that can be reached (w.servers, w.http).
 *   opts.images: { 'img-web-1': { pkgs: ['nginx'], files: {...} } }   baked images that exist already
 */
(function () {
  'use strict';
  var OPS = window.OPS, fail = OPS.fail, flags = OPS.flags;
  OPS.onNew(function (w, o) { w.cloud.images = OPS.clone(o.images || {}); w.onCloud = function () { boot(w); }; boot(w); });

  // a machine for every server in the cloud; machines whose server is gone disappear
  function boot(w) {
    var C = w.cloud.objs; Object.keys(w.servers).forEach(function (n) { var c = w.servers[n].cid; if (c && !C[c]) delete w.servers[n]; });
    Object.keys(C).forEach(function (id) {
      var a = C[id].attrs; if (C[id].type !== 'harbour_server' || Object.keys(w.servers).some(function (n) { return w.servers[n].cid === id; })) return;
      var n = w.servers[a.name] ? a.name + '-' + id.slice(-4) : a.name, im = w.cloud.images[a.image] || {}, S = OPS.newServer(w, n, { ip: a.private_ip || '10.20.9.' + (OPS.hash(id) % 200 + 10), pkgs: im.pkgs }); S.cid = id; S.pub = a.public_ip; S.image = a.image;
      Object.assign(S.files, OPS.clone(im.files || {})); Object.keys(im.users || {}).forEach(function (u) { S.users[u] = im.users[u]; }); if (S.pkgs.nginx) S.live = null; if (a.user_data) first(w, S, a.user_data);
    });
  }
  OPS.bootServers = boot;
  // cloud-init: what happens at the first start, and only then
  function first(w, S, t) {
    S.ci = { status: 'done', log: [] }; if (/^#!/.test(t)) { t.split('\n').slice(1).forEach(function (l) { l = l.trim(); if (!l || l[0] === '#') return; run(w, S, l); }); return; }
    if (!/^#cloud-config/.test(t)) { S.ci = { status: 'done', log: ["WARNING: Unhandled non-multipart (text/x-not-multipart) userdata: '" + t.slice(0, 20) + "...'"] }; return; }
    var y, e = check(t); if (e.length) { S.ci = { status: 'error', log: e }; } try { y = OPS.yamlAll(t)[0] || {}; } catch (x) { return; }
    OPS.list(y.packages).forEach(function (p) { OPS.srvInstall(S, String(p)); }); OPS.list(y.write_files).forEach(function (f) { if (f && f.path) S.files[f.path] = String(f.content || ''); }); OPS.list(y.users).forEach(function (u) { if (u && u.name) S.users[u.name] = { uid: 1001, keys: u.ssh_authorized_keys }; });
    OPS.list(y.runcmd).forEach(function (c) { run(w, S, Array.isArray(c) ? c.join(' ') : String(c)); }); if (S.pkgs.nginx) S.live = null;
  }
  function run(w, S, l) {
    l = l.replace(/^sudo /, ''); var m; if ((m = /^apt(?:-get)?\s+(?:-\S+\s+)*install\s+(.*)$/.exec(l))) return m[1].split(/\s+/).forEach(function (p) { if (p[0] !== '-') OPS.srvInstall(S, p); }); if (/^apt(-get)?\s/.test(l)) return;
    if ((m = /^echo\s+["']?(.*?)["']?\s*>\s*(\/\S+)$/.exec(l))) { S.files[m[2]] = m[1] + '\n'; return; } if ((m = /^systemctl\s+(?:enable --now|start|restart|reload|enable)\s+(\S+)/.exec(l))) { m = m[1].replace(/\.service$/, ''); if (S.svc[m] === undefined) S.ci && S.ci.log.push('Failed to start ' + m + '.service: Unit ' + m + '.service not found.'); else { S.svc[m] = true; S.live = null; } return; }
    var r = OPS.srvRun(S, w, l); if (r && r.failed && S.ci) S.ci.log.push(l + ': failed');
  }
  function check(t) {
    var e = [], y, K = 'packages package_update package_upgrade write_files runcmd bootcmd users hostname timezone ssh_authorized_keys ssh_pwauth ntp final_message locale growpart power_state swap'.split(' '); if (!/^#cloud-config\s*$/m.test(t.split('\n')[0])) return ['Cloud config schema errors: format-l1.c1: File None needs to begin with "#cloud-config"'];
    try { y = OPS.yamlAll(t)[0]; } catch (x) { return ['Cloud config schema errors: format: File None is not valid YAML. ' + (x.message || x.msg || '')]; } if (!y || typeof y !== 'object') return e; Object.keys(y).forEach(function (k) { if (K.indexOf(k) < 0) e.push("Cloud config schema errors: Additional properties are not allowed ('" + k + "' was unexpected)"); }); ['packages', 'write_files', 'runcmd'].forEach(function (k) { if (y[k] !== undefined && !Array.isArray(y[k])) e.push('Cloud config schema errors: ' + k + ': ' + JSON.stringify(y[k]) + " is not of type 'array'"); }); return e;
  }
  OPS.cloudConfigCheck = check;
  OPS.command('cloud-init', function (a, io, w) { var f = flags(a, { c: 'config-file' }); if (f._[0] !== 'schema' || !f['config-file']) fail('(This console knows cloud-init schema --config-file FILE. On a server: ssh NAME "cloud-init status")'); var t = w.read(f['config-file']); if (t === null) fail('Error: Config file ' + f['config-file'] + ' does not exist'); var e = check(t); if (e.length) fail('Error:\n' + e.join('\n')); io.out('Valid schema ' + f['config-file'] + '\n'); });

  /* ---------------------------------------------- packer */
  function blocks(t) { var o = [], re = /^[ \t]*(source|build|provisioner|variable|packer|locals|post-processor)((?:\s+"[^"]*")*)\s*\{/gm, m; while ((m = re.exec(t))) { var d = 1, i = re.lastIndex; while (i < t.length && d) { var c = t[i]; if (c === '"') { i++; while (i < t.length && t[i] !== '"') { if (t[i] === '\\') i++; i++; } } else if (c === '{') d++; else if (c === '}') d--; i++; } o.push({ kind: m[1], names: (m[2].match(/"([^"]*)"/g) || []).map(function (x) { return x.slice(1, -1); }), body: t.slice(re.lastIndex, i - 1), open: d > 0 }); if (m[1] !== 'build') re.lastIndex = i; } return o; }
  function str(b, k, V) { var m = new RegExp('^\\s*' + k + '\\s*=\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|var\\.(\\w+))', 'm').exec(b); if (!m) return null; if (m[2]) return V[m[2]] === undefined ? null : V[m[2]]; return m[1].replace(/\$\{var\.(\w+)\}/g, function (_, v) { return V[v] === undefined ? '' : V[v]; }).replace(/\\"/g, '"').replace(/\\n/g, '\n'); }
  function load(w, f, io) {
    var F = f._[1] || '.', L = /\.hcl$/.test(F) ? [F] : w.tree(F).filter(function (p) { return /\.pkr\.hcl$/.test(p); }), t = L.map(function (p) { var x = w.read(p); if (x === null) fail('Error: Could not find template ' + p); return x; }).join('\n').replace(/^\s*#.*$/gm, ''); if (!t) fail('Error: Could not find any config file in ' + F); var B = blocks(t), V = {}, bad = []; if (B.some(function (b) { return b.open; })) bad.push('Unclosed configuration block');
    B.filter(function (b) { return b.kind === 'variable'; }).forEach(function (b) { V[b.names[0]] = str(b.body, 'default', {}); }); [].concat(f['var'] || []).forEach(function (x) { var i = x.indexOf('='); if (V[x.slice(0, i)] === undefined) bad.push('Undefined -var variable: ' + x.slice(0, i)); V[x.slice(0, i)] = x.slice(i + 1); }); Object.keys(V).forEach(function (k) { if (V[k] === null) bad.push('Unset variable "' + k + '": A used variable must be set or have a default value'); });
    var S = B.filter(function (b) { return b.kind === 'source'; }), bl = B.filter(function (b) { return b.kind === 'build'; })[0]; if (!S.length) bad.push('No source block found'); if (!bl) bad.push('No build block found');
    var P = B.filter(function (b) { return b.kind === 'provisioner'; }).map(function (b) { var ty = b.names[0], p = { type: ty }; if (ty === 'shell') { var m = /inline\s*=\s*\[([\s\S]*?)\]\s*$/m.exec(b.body); p.inline = m ? (m[1].match(/"((?:[^"\\]|\\.)*)"/g) || []).map(function (x) { return x.slice(1, -1).replace(/\\"/g, '"').replace(/\$\{var\.(\w+)\}/g, function (_, v) { return V[v] === undefined ? '' : V[v]; }); }) : []; var sc = str(b.body, 'script', V); if (sc) { var q = w.read(sc); if (q === null) bad.push("Bad script '" + sc + "': no such file or directory"); else p.inline = q.split('\n').filter(function (l) { return l.trim() && l[0] !== '#'; }); } } else if (ty === 'file') { p.source = str(b.body, 'source', V); p.dest = str(b.body, 'destination', V); if (!p.source || w.read(p.source) === null) bad.push("Bad source '" + p.source + "': no such file or directory"); } else if (ty === 'ansible') { p.play = str(b.body, 'playbook_file', V); if (!p.play || w.read(p.play) === null) bad.push('playbook_file: ' + p.play + ' is invalid: no such file or directory'); } else bad.push('Unknown provisioner type "' + ty + '"'); return p; });
    var s = S[0]; if (s) { s.image = str(s.body, 'image_name', V); s.from = str(s.body, 'source_image', V); if (!s.image) bad.push('image_name must be specified'); if (!s.from) bad.push('source_image must be specified'); if (bl && !new RegExp('source\\.' + s.names.join('\\.')).test(bl.body)) bad.push('Unknown source ' + s.names.join('.')); } if (bad.length) fail(bad.map(function (x) { return 'Error: ' + x + '\n'; }).join('\n')); return { src: s, P: P };
  }
  OPS.command('packer', function (a, io, w) {
    var f = flags(a.map(function (x) { return x.replace(/^-(?=[a-z]\w)/, '--'); }), {}, ['force']), c = f._[0]; if (c === 'version' || f.version) return void io.out('Packer v1.15.4\n'); if (c === 'init') { io.out('Installed plugin github.com/harbour-cloud/harbour v1.3.0 in "~/.config/packer/plugins"\n'); w.packerInit = true; return; } if (c === 'fmt') return; if (c !== 'validate' && c !== 'build') fail('Usage: packer <init|fmt|validate|build> .');
    var B = load(w, f, io), n = B.src.names.join('.'), id = 'img-' + B.src.image; if (!w.packerInit) fail('Error: Missing plugins\n\nThe following plugins are required, but not installed:\n* github.com/harbour-cloud/harbour >= 1.3.0\n\nDid you run packer init for this project ?'); if (c === 'validate') return void io.out('The configuration is valid.\n'); function say(t) { io.out(t.replace(/\n$/, '').replace(/^/gm, '    ' + n + ': ') + '\n'); }
    if (w.cloud.images[id] && !f.force) fail('==> ' + n + ': Error: an image named ' + id + ' already exists\nBuild \'' + n + "' errored: name conflict"); io.out(n + ': output will be in this color.\n\n==> ' + n + ': Creating a temporary server from ' + B.src.from + '...\n==> ' + n + ': Waiting for SSH...\n'); var base = w.cloud.images[B.src.from] || {}, tmp = 'packer-' + OPS.hex(id, 6), S = OPS.newServer(w, tmp, { ip: '10.20.9.250', pkgs: base.pkgs }); Object.assign(S.files, OPS.clone(base.files || {})); w.tick(30);
    function stop(why) { delete w.servers[tmp]; io.err('==> ' + n + ': ' + why + '\n==> ' + n + ': Cleaning up: the temporary server is deleted\nBuild \'' + n + "' errored after 1 minute: " + why + '\n\n==> Builds finished but no artifacts were created.\n'); return 1; }
    for (var i = 0; i < B.P.length; i++) {
      var p = B.P[i]; io.out('==> ' + n + ': Provisioning with ' + (p.type === 'shell' ? 'shell script' : p.type) + '...\n'); if (p.type === 'file') { S.files[p.dest] = w.read(p.source); say(p.source + ' => ' + p.dest); }
      if (p.type === 'shell') for (var j = 0; j < p.inline.length; j++) { var l = p.inline[j]; say(l); if (/^(sudo )?(false|exit 1)/.test(l)) return stop('Script exited with non-zero exit status: 1'); S.ci = { log: [] }; run(w, S, l); if (S.ci.log.length) return stop('Script exited with non-zero exit status: 1 (' + S.ci.log[0] + ')'); }
      if (p.type === 'ansible') { var inv = '.packer-inventory'; w.write(inv, 'default ansible_host=' + S.ip + '\n'); S.name = 'default'; w.servers['default'] = S; var out = '', code = OPS.commands['ansible-playbook'](['-i', inv, p.play], { out: function (t) { out += t; }, err: function (t) { out += t; } }, w); delete w.files[w.path(inv)]; delete w.servers['default']; say(out); if (code) return stop('Error executing Ansible: Non-zero exit status: exit status ' + code); }
    }
    w.tick(60); w.cloud.images[id] = { pkgs: Object.keys(S.pkgs), files: OPS.clone(S.files), users: OPS.clone(S.users), from: B.src.from, at: w.now }; delete w.servers[tmp]; io.out('==> ' + n + ': Stopping the server, saving the image...\n==> ' + n + ': Deleting the temporary server...\nBuild \'' + n + "' finished after 2 minutes 10 seconds.\n\n==> Builds finished. The artifacts of successful builds are:\n--> " + n + ': Image: ' + id + '\n');
  });
  // the load balancer of the cloud hands requests on to the servers behind it
  OPS.route(function (w, r) { var C = (w.cloud || {}).objs || {}, L = null; Object.keys(C).forEach(function (i) { var o = C[i]; if (o.type === 'harbour_load_balancer' && (o.attrs.ip === r.host || o.attrs.name === r.host)) L = o.attrs; }); if (!L) return null; var ln = OPS.list(L.listener).filter(function (x) { return +x.port === (+r.port || 80); })[0]; if (!ln) return { error: 'refused' }; var up = OPS.list(L.server_ids).map(function (id) { return Object.keys(w.servers).map(function (n) { return w.servers[n]; }).filter(function (S) { return S.cid === id; })[0]; }).filter(function (S) { return S && !S.down && S.svc.nginx; }); if (!up.length) return { status: 503, body: '503 Service Unavailable: no healthy server\n' }; w.lbTurn = (w.lbTurn || 0) + 1; return w.http(Object.assign({}, r, { host: up[w.lbTurn % up.length].ip, port: ln.target_port })); });
})();
