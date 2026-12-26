/* Chapter 10: routing. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };
  var num = function (a) { return a.split('.').reduce(function (n, x) { return n * 256 + (+x); }, 0); }, okIp = function (a) { return /^(\d{1,3}\.){3}\d{1,3}$/.test(a) && a.split('.').every(function (x) { return +x < 256; }); };

  KTLAB.custom('longest-match', function (box) {
    var T = [['0.0.0.0', 0, 'to the provider', 'S*'], ['10.0.0.0', 8, 'to R2', 'S'], ['10.20.0.0', 16, 'to R3', 'O'], ['10.20.5.0', 24, 'to R4', 'O'], ['10.20.5.128', 25, 'to R2', 'S'], ['192.168.10.0', 24, 'out of g0/0', 'C']], a = '10.20.5.200';
    var inp = el('input', { type: 'text', value: a, spellcheck: 'false', class: 'cn-inp', 'aria-label': 'Target address', oninput: function () { if (okIp(inp.value.trim())) { a = inp.value.trim(); draw(); } else out.innerHTML = '<p class="hb-note bad">Four numbers from 0 to 255 with dots between them.</p>'; } }), out = el('div', { 'aria-live': 'polite' });
    box.appendChild(el('label', { class: 'cn-lab' }, [el('span', { text: 'Target' }), inp]));
    box.appendChild(el('div', { class: 'kl-row' }, ['10.20.5.200', '10.20.5.9', '10.20.77.1', '10.99.1.1', '192.168.10.40', '8.8.8.8'].map(function (x) { return el('button', { type: 'button', class: 'btn small', text: x, onclick: function () { a = inp.value = x; draw(); } }); }))); box.appendChild(out);
    function draw() {
      var b = num(a).toString(2).padStart(32, '0'), fit = T.filter(function (r) { return num(r[0]).toString(2).padStart(32, '0').slice(0, r[1]) === b.slice(0, r[1]); }), best = fit.reduce(function (x, y) { return y[1] > x[1] ? y : x; }), h = '<div class="cn-routes">';
      T.forEach(function (r) {
        var rb = num(r[0]).toString(2).padStart(32, '0'), n = 0; while (n < r[1] && rb[n] === b[n]) n++; var ok = n === r[1], cl = r === best ? 'wins' : ok ? 'fit' : 'no', bar = '';
        for (var i = 0; i < 32; i++) bar += '<i class="' + (i >= r[1] ? 'x' : i < n ? 'y' : 'n') + '"></i>';
        h += '<div class="' + cl + '"><b>' + r[0] + '/' + r[1] + '</b><span>' + r[2] + '</span><div class="cn-match" aria-hidden="true">' + bar + '</div><em>' + (r === best ? 'wins' : ok ? 'fits, but shorter' : 'differs at bit ' + (n + 1)) + '</em></div>';
      });
      out.innerHTML = h + '</div><p class="hb-note"><b>' + a + '</b> fits to ' + fit.length + (fit.length === 1 ? ' line' : ' lines') + '. The longest prefix is /' + best[1] + ', so the packet goes ' + best[2] + '.</p>';
    }
    draw();
  });

  HARBOUR.steps('there-and-back', { tabs: [
    { tab: 'Way back missing', intro: 'Anna in 192.168.10.0 pings the server in 192.168.20.0. R1 has a route, R2 doesn\'t.', cols: ['Anna', 'R1', 'R2', 'Server'], steps: [
      ['Anna', 'R1', 'Ping to 192.168.20.80', 'Far away, so Anna sends it to her gateway.'], ['R1', 'R2', 'Known: over 10.0.12.2', 'The static route on R1 does its job.'], ['R2', 'Server', 'Directly connected', 'The packet arrives. The way there is all right.'], ['Server', 'R2', 'Answer to 192.168.10.10', 'The server has answered at once.'], ['R2', 'R2', '192.168.10.0? Unknown', 'No line fits, and there is no default route. R2 throws the answer away. Anna waits and sees nothing.', 'bad']] },
    { tab: 'Both ways there', intro: 'Now R2 knows: 192.168.10.0/24 over 10.0.12.1.', cols: ['Anna', 'R1', 'R2', 'Server'], steps: [
      ['Anna', 'R1', 'Ping to 192.168.20.80', 'Far away, so Anna sends it to her gateway.'], ['R1', 'R2', 'Known: over 10.0.12.2', 'As before.'], ['R2', 'Server', 'Directly connected', 'It arrives, as before.'], ['Server', 'R2', 'Answer to 192.168.10.10', 'The server sends it to its gateway, R2.'], ['R2', 'R1', 'Known: over 10.0.12.1', 'The new line.'], ['R1', 'Anna', 'Directly connected', 'The answer is there.']] }
  ] });

  KT3D.lab('second-box-3d', { set: 'layout', view: V, actors: Object.assign({
    anna: R.at('t_laptop', -4, 1.6, 'persimmon', 'Anna, gateway .1', ['Anna\'s laptop', 'It only knows one gateway: 192.168.10.1']), r1: R.at('t_sigbox', -1.1, -0.5, 'teal', 'R1, .2', ['R1', 'Own address .2, priority 110'], { s: 0.9 }), r2: R.at('t_sigbox', 1.2, 2.4, 'plum', 'R2, .3', ['R2', 'Own address .3, priority 100'], { s: 0.9 }), badge: R.at('t_card', -2.4, 0.3, 'mustard', '.1, on duty', ['The virtual address', 'Whoever has this sign looks after 192.168.10.1 and its MAC address.'], { s: 0.9 }), net: R.at('t_cloud', 4, 1, 'lake', 'the rest', ['Core and internet'])
  }, R.line({ a: [-4, 1.6], r: [-1.1, -0.5], s: [1.2, 2.4], n: [4, 1] }, [['a', 'r', 'teal'], ['a', 's', 'plum'], ['r', 'n', 'teal'], ['s', 'n', 'plum']]), R.train('w', { x: -2.8, z: 1.4, vis: 0 })), scenes: [
    { tab: 'R1 fails', start: ['R1 is on duty', 'R2 listens. Every three seconds, R1 says: I\'m still here.'], steps: [
      { t: 'Everyday life', p: 'Anna sends to .1, and R1 takes care of it.', do: Object.assign({ r1: { idle: 'glow' } }, R.go('w', { x: 1.4, z: 0.3 }, { W: { vis: 1 }, P: { vis: 1, tag: 'over R1', tone: 'teal' }, L: { vis: 1 } })) },
      { t: 'Power cut at R1', p: 'It falls silent. For ten seconds, packets get lost.', do: Object.assign({ r1: { idle: '', tint: 'dark', tag: 'R1, off', tone: 'red' }, badge: { idle: 'shake', tag: '.1, nobody', tone: 'red' } }, R.go('w', { x: -2.6, z: 1.7 }, { P: { tag: 'lost', tone: 'red' } })), pop: ['red', 'Flow broken: the gateway is silent', 'R2 hasn\'t heard anything for ten seconds. Now it acts.', 'next', 'Go on'] },
      { t: 'R2 takes over', p: 'It takes the sign: address .1 and the virtual MAC. It tells the switch so at once.', do: { badge: { idle: 'glow', x: -0.3, z: 3.2, tag: '.1, on duty', tone: 'mustard' }, r2: { idle: 'glow' }, w: { vis: 0 }, wP: { vis: 0 }, wL: { vis: 0 } } },
      { t: 'Anna doesn\'t notice', p: 'Her gateway is still .1. The packets go over R2.', do: Object.assign({ badge: { idle: '' } }, R.go('w', { x: 2.9, z: 2.3 }, { W: { vis: 1 }, P: { vis: 1, tag: 'over R2', tone: 'plum' }, L: { vis: 1 } })) }
    ] },
    { tab: 'On duty, but cut off', set: { track_r_n: { vis: 0 } }, start: ['The line behind R1 is broken', 'R1 itself is fine. So it goes on saying: I\'m still here.'], steps: [
      { t: 'Into the dead end', p: 'Anna\'s packets reach R1 and go no further.', do: Object.assign({ r1: { idle: 'shake', tag: 'R1, no way out', tone: 'red' } }, R.go('w', { x: 0.6, z: 0.1 }, { W: { vis: 1 }, P: { vis: 1, tag: 'where to?', tone: 'red' }, L: { vis: 1 } })), pop: ['red', 'Flow broken: on duty without a way out', 'R1 has to watch its own line. The setting is called track.', 'next', 'Switch it on'] },
      { t: 'Lower the priority', p: '110 minus 20 are 90. R2 has 100.', do: { r1: { idle: '', tag: 'R1, now 90', tone: 'mustard' }, r2: { idle: 'glow', tag: 'R2, 100', tone: 'plum' }, w: { vis: 0 }, wP: { vis: 0 }, wL: { vis: 0 } } },
      { t: 'Handover', p: 'R2 has preempt switched on and takes the sign.', do: Object.assign({ badge: { x: -0.3, z: 3.2, idle: 'glow' } }, R.go('w', { x: 2.9, z: 2.3 }, { W: { vis: 1 }, P: { vis: 1, tag: 'over R2', tone: 'plum' }, L: { vis: 1 } })) }
    ] }
  ] });

  var box = function (n, x, z, t) { return R.at('t_sigbox', x, z, t, n, [n, 'A router. It only sees its direct neighbours.'], { s: 0.82 }); };
  KT3D.lab('news-3d', { set: 'layout', view: V, actors: Object.assign({
    a: box('A', -3.8, 0.4, 'teal'), b: box('B', -1.2, 1.9, 'mustard'), c: box('C', 1.4, 0.4, 'plum'), farm: R.at('t_cottage', 4, 1.7, 'persimmon', 'workshop', ['The workshop network', 'It is connected to C.'], { s: 0.9 }),
    l1: R.at('t_letter', 0.6, 1.9, 'cream', 'news', null, { vis: 0, s: 1.25 }), m1: R.at('t_board', -3.4, 2.7, 'oak', 'map of A', null, { vis: 0, s: 0.75 }), m2: R.at('t_board', -0.6, 3.5, 'oak', 'map of B', null, { vis: 0, s: 0.75 }), m3: R.at('t_board', 2, 2.7, 'oak', 'map of C', null, { vis: 0, s: 0.75 })
  }, R.line({ pa: [-3.8, 0.4], pb: [-1.2, 1.9], pc: [1.4, 0.4], pf: [4, 1.7] }, [['pa', 'pb'], ['pb', 'pc'], ['pc', 'pf', 'persimmon']])), scenes: [
    { tab: 'Hearsay', start: ['Distance vector', 'C has the workshop next to it. The others know nothing about it yet.'], steps: [
      { t: 'C tells B', p: '"I can reach the workshop: one router."', do: { l1: { vis: 1, x: 0.2, z: 2.2, tag: 'workshop: 1', tone: 'plum' }, c: { idle: 'glow' } } },
      { t: 'B notes it down', p: 'One more router: me. So for the others it is two.', do: { c: { idle: '' }, b: { idle: 'glow', tag: 'B: over C, 1', tone: 'mustard' }, l1: { x: -2.6, z: 2.2, tag: 'workshop: 2', tone: 'mustard' } } },
      { t: 'A believes it', p: 'A knows: over B, two. It has never heard of C.', do: { b: { idle: '' }, a: { idle: 'glow', tag: 'A: over B, 2', tone: 'teal' }, l1: { vis: 0 } } }
    ] },
    { tab: 'A map for all', start: ['Link state', 'Now everybody tells everybody about its own links, and nothing else.'], steps: [
      { t: 'C describes itself', p: '"I am connected to B and to the workshop." This note goes unchanged to everybody.', do: { l1: { vis: 1, x: 0.2, z: 2.2, tag: 'C: B, workshop', tone: 'plum' }, c: { idle: 'glow' } } },
      { t: 'Passed on as it is', p: 'B doesn\'t work anything out. It only passes the note on.', do: { c: { idle: '' }, b: { idle: 'glow' }, l1: { x: -2.6, z: 2.2, tag: 'C: B, workshop', tone: 'plum' } } },
      { t: 'The same map everywhere', p: 'Out of all the notes, each router draws the same map, and works out its own shortest ways.', do: { b: { idle: '' }, l1: { vis: 0 }, m1: { vis: 1, idle: 'glow' }, m2: { vis: 1, idle: 'glow' }, m3: { vis: 1, idle: 'glow' } } }
    ] },
    { tab: 'Bad news in circles', set: { a: { tag: 'A: over B, 2' }, b: { tag: 'B: over C, 1' } }, start: ['Hearsay, without precautions', 'Everything works. Then the line between B and C breaks.'], steps: [
      { t: 'The line breaks', p: 'B notices: the workshop is gone.', do: { track_pb_pc: { vis: 0 }, b: { idle: 'shake', tag: 'B: gone', tone: 'red' } } },
      { t: 'A means well', p: '"I can reach the workshop, two routers away." A doesn\'t know that its way leads over B itself.', do: { b: { idle: '' }, l1: { vis: 1, x: -2.6, z: 2.2, tag: 'workshop: 3', tone: 'teal' }, a: { idle: 'glow' } } },
      { t: 'B believes it', p: 'So over A, it is three. Now A hears four from B, B hears five from A...', do: { a: { idle: 'shake', tag: 'A: over B, 4', tone: 'red' }, b: { idle: 'shake', tag: 'B: over A, 3', tone: 'red' }, l1: { tag: '4, 5, 6, 7 ...', tone: 'red' } }, pop: ['red', 'Flow broken: counting to infinity', 'Packets run back and forth between A and B, and the number grows up to 16. Only then does everybody believe that the way is gone.', 'next', 'Stop this'] },
      { t: 'Split horizon', p: 'The simple rule against it: never tell a neighbour what you have learned from it. A stays silent, and B announces at once: 16, unreachable.', do: { a: { idle: '', tag: 'A: gone', tone: 'moss' }, b: { idle: '', tag: 'B: gone', tone: 'moss' }, l1: { tag: 'workshop: 16', tone: 'moss' } } }
    ] }
  ] });

  KTINFO.sheet('route-triage', { title: 'Follow the packet', sub: 'From router to router, there and back.', c: 'teal', blocks: [
    { path: [
      ['Who answers last?', '`traceroute TARGET`', 'There, or right behind it, is the fault', 'teal'],
      ['Which line counts there?', '`show ip route TARGET`', 'None, wrong next hop, or too precise a line', 'mustard'],
      ['Is the next hop reachable?', '`ping NEXT-HOP`', 'Typing error, or the link is down', 'moss'],
      ['Does the packet arrive?', 'a capture at the target', 'If yes: the way back is missing', 'persimmon'],
      ['And the way back?', 'the same from the other side', 'Every router needs a way to the sender', 'plum']
    ] },
    { title: 'Signs', head: ['You see', 'Think of'], table: [['Network unreachable', 'No line on the router that reports it'], ['Two addresses in turn', 'A loop: two routers point at each other'], ['Only stars after a certain router', 'No way back, or a firewall'], ['Some addresses of a network work', 'The mask of the route is wrong'], ['One single address doesn\'t work', 'A more precise line leads elsewhere']] },
    { note: 'After the repair, also remove what is wrong. Old routes come back to bite you months later.' }
  ] });
})();
