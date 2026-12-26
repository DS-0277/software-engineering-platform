/* Chapter 12: BGP and how the internet fits together. */
(function () {
  'use strict';
  var R = RAILWAY, V = { dist: 12.4, pitch: 0.54, y: 0.95, z: 0.75 };

  KT3D.lab('great-map-3d', { set: 'layout', view: V, actors: Object.assign({
    birch: R.at('t_office', -4.2, 1.7, 'teal', 'Birch, AS64500', ['Birch & Co.', 'A small network. It pays a provider for transit.'], { s: 0.75 }), pa: R.at('t_yard', -1.9, -0.3, 'persimmon', 'provider, 64501', ['A regional provider', 'It sells transit to Birch and buys transit from the giant.']), ix: R.at('t_turntable', 0.3, 2.8, 'mustard', 'exchange point', ['Internet exchange point', 'A shared switch. Whoever is connected can exchange packets with all the others.'], { s: 0.85 }), big: R.at('t_tower', 1.5, -0.5, 'plum', 'giant, 64503', ['A Tier 1 network', 'It reaches everything and pays nobody.'], { s: 0.8 }), shop: R.at('t_office', 4.2, 1.7, 'lake', 'web shop, 64510', ['The web shop', 'It buys transit from the giant, and is connected to the exchange point.'], { s: 0.75 }), bill: R.at('t_card', -0.2, 0.9, 'cream', 'bill', null, { vis: 0 })
  }, R.line({ b: [-4.2, 1.7], p: [-1.9, -0.3], i: [0.3, 2.8], g: [1.5, -0.5], s: [4.2, 1.7] }, [['b', 'p', 'teal'], ['p', 'g', 'plum'], ['g', 's', 'plum'], ['p', 'i', 'mustard'], ['i', 's', 'mustard']]), R.train('w', { x: -3.6, z: 1.9, vis: 0 })), scenes: [
    { tab: 'Over the giant', set: { track_p_i: { vis: 0 }, track_i_s: { vis: 0 }, ix: { vis: 0 } }, start: ['From Birch to the web shop', 'Without an exchange point, there is only one way: up and down again.'], steps: [
      { t: 'To the provider', p: 'Birch pays it: that is transit.', do: R.go('w', { x: -2.4, z: 0.9 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to the web shop', tone: 'teal' }, L: { vis: 1 } }) },
      { t: 'Up to the giant', p: 'The provider doesn\'t know the web shop. So it passes the packet on to the one it pays itself.', do: Object.assign({ bill: { vis: 1, tag: 'provider pays', tone: 'plum' } }, R.go('w', { x: 0.2, z: 0.4 }, { P: { tag: 'over 64503', tone: 'plum' } })) },
      { t: 'And down again', p: 'The web shop is a customer of the giant. So both ends pay the one in the middle.', do: Object.assign({ shop: { idle: 'glow' } }, R.go('w', { x: 3.3, z: 1.6 })) }
    ] },
    { tab: 'Over the exchange point', start: ['A shared switch in the city', 'The provider and the web shop are both connected to it.'], steps: [
      { t: 'To the provider', p: 'The first step is the same.', do: R.go('w', { x: -2.4, z: 0.9 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to the web shop', tone: 'teal' }, L: { vis: 1 } }) },
      { t: 'Straight across', p: 'This is peering: free of charge for both, and the way is shorter.', do: Object.assign({ ix: { idle: 'glow' } }, R.go('w', { x: -0.5, z: 2.2 }, { P: { tag: 'peering', tone: 'mustard' } })) },
      { t: 'There', p: 'The giant earns nothing from it. That is exactly why exchange points are so popular.', do: Object.assign({ ix: { idle: '' }, shop: { idle: 'glow' } }, R.go('w', { x: 3.1, z: 2.5 })) }
    ] }
  ] });

  HARBOUR.steps('bgp-session', { tabs: [
    { tab: 'It works', intro: 'R1 (AS64500) and the provider (AS64501). Both have typed in the other one.', cols: ['R1', 'Provider'], steps: [
      ['R1', 'Provider', 'TCP connection to port 179', 'First a normal connection, as for a website.'], ['R1', 'Provider', 'OPEN: I\'m AS64500', 'Name, number, how long we wait for signs of life.'], ['Provider', 'R1', 'OPEN: I\'m AS64501', 'The number is the expected one.'], ['R1', 'Provider', 'KEEPALIVE', 'Agreed. The state is now Established.'], ['Provider', 'R1', 'UPDATE: 203.0.113.0/24, path 64501 64510', 'One message for each path. Later only changes.'], ['R1', 'Provider', 'UPDATE: 198.51.100.0/24, path 64500', 'And the other way round.'], ['R1', 'Provider', 'KEEPALIVE every 60 seconds', 'Three missing ones end the session. Then all routes from it are gone.']] },
    { tab: 'Wrong number', intro: 'R1 expects AS64510. But the provider has 64501.', cols: ['R1', 'Provider'], steps: [
      ['R1', 'Provider', 'TCP connection to port 179', 'This still works.'], ['Provider', 'R1', 'OPEN: I\'m AS64501', 'That isn\'t what I was told.', 'bad'], ['R1', 'Provider', 'NOTIFICATION: wrong AS', 'R1 hangs up and tries again later. The log says so: "peer in wrong AS".', 'bad']] },
    { tab: 'Nobody answers', intro: 'The provider hasn\'t typed in R1 yet, or a filter is in the way.', cols: ['R1', 'Provider'], steps: [
      ['R1', 'Provider', 'TCP connection to port 179', 'No answer, or a refusal.', 'bad'], ['R1', 'Provider', 'TCP connection to port 179', 'And again. In the summary it says "Active": I\'m trying.', 'bad']] },
    { tab: 'My own number', intro: 'An announcement comes back to its beginning.', cols: ['R1', 'Provider'], steps: [
      ['R1', 'Provider', 'UPDATE: 198.51.100.0/24, path 64500', 'Our own network.'], ['Provider', 'R1', 'UPDATE: 198.51.100.0/24, path 64501 64502 64500', 'R1 finds its own number in the path: a circle. It throws the announcement away. This is right, not a fault.']] }
  ] });

  KTLAB.custom('path-choice', function (box) {
    var W = [{ lp: 100, len: 2, med: 0 }, { lp: 100, len: 3, med: 0 }], ui = [], out = el('div', { 'aria-live': 'polite' }), grid = el('div', { class: 'cn-two' });
    ['Way A, over the expensive provider', 'Way B, over the cheap one'].forEach(function (t, k) {
      var card = el('div', { class: 'cn-way' }, [el('strong', { text: t })]); ui[k] = {}; [['lp', 'Local preference', 50, 250, 50], ['len', 'Networks in the path', 1, 6, 1], ['med', 'MED', 0, 100, 50]].forEach(function (f) { var b = el('b'), r = el('input', { type: 'range', min: f[2], max: f[3], step: f[4], value: W[k][f[0]], 'aria-label': f[1] + ', ' + t, oninput: function () { W[k][f[0]] = +r.value; draw(); } }); ui[k][f[0]] = b; card.appendChild(el('label', {}, [el('span', { text: f[1] }), b, r])); }); ui[k].card = card; grid.appendChild(card);
    });
    box.appendChild(grid); box.appendChild(out);
    function draw() {
      var A = W[0], B = W[1]; W.forEach(function (w, k) { ['lp', 'len', 'med'].forEach(function (f) { ui[k][f].textContent = w[f]; }); });
      var S = [['Local preference: higher wins', A.lp, B.lp, B.lp - A.lp], ['Length of the path: shorter wins', A.len, B.len, A.len - B.len], ['MED: lower wins', A.med, B.med, A.med - B.med], ['The oldest route wins', 'older', 'newer', -1]], at = -1, h = '<div class="cn-steps">';
      S.forEach(function (s, i) { var on = at < 0; if (on && s[3]) at = i; h += '<div class="cn-step' + (on ? '' : ' off') + '"><b>' + (i + 1) + '</b><div><strong>' + s[0] + '</strong><span>' + (on ? 'A: ' + s[1] + ', B: ' + s[2] + '. ' + (s[3] ? '<b>' + (s[3] > 0 ? 'B' : 'A') + ' wins.</b>' : 'The same, so go on.') : 'No longer looked at.') + '</span></div></div>'; });
      var win = S[at][3] > 0 ? 1 : 0; ui.forEach(function (u, k) { u.card.classList.toggle('on', k === win); }); out.innerHTML = h + '</div>';
    }
    draw();
  });

  KT3D.lab('false-signpost-3d', { set: 'layout', view: V, actors: Object.assign({
    kim: R.at('t_laptop', -4.1, 1.9, 'persimmon', 'customer'), pa: R.at('t_sigbox', -1.1, 1.2, 'teal', 'provider', ['The provider', 'It believes what its neighbours say.'], { s: 0.85 }), shop: R.at('t_office', 4, -0.4, 'moss', 'Birch, AS64500', ['The real owner', 'It announces 198.51.100.0/23.'], { s: 0.8 }), bad: R.at('t_cottage', 3.9, 2.9, 'dark', 'AS64666', ['Somebody else', 'A typing error, or bad intentions.'], { s: 0.85 }), s1: R.at('t_card', 0.8, -0.1, 'moss', '198.51.100.0/23', null, { s: 0.95 }), s2: R.at('t_card', 1, 3.1, 'red', '198.51.100.0/24', null, { vis: 0, s: 0.95 })
  }, R.line({ k: [-4.1, 1.9], p: [-1.1, 1.2], s: [4, -0.4], b: [3.9, 2.9] }, [['k', 'p'], ['p', 's', 'moss'], ['p', 'b']]), R.train('w', { x: -3.3, z: 2.2, vis: 0 })), scenes: [
    { tab: 'A false sign', start: ['A customer opens the Birch shop', 'The address is 198.51.100.80.'], steps: [
      { t: 'The normal way', p: 'The sign says: 198.51.100.0/23 is over there.', do: Object.assign({ s1: { idle: 'glow' } }, R.go('w', { x: 1.7, z: 0.6 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to 198.51.100.80', tone: 'persimmon' }, L: { vis: 1 } })) },
      { t: 'Somebody puts up another sign', p: 'More precise: 198.51.100.0/24. The provider doesn\'t check it.', do: Object.assign({ s1: { idle: '' }, s2: { vis: 1, idle: 'glow' }, bad: { idle: 'glow' } }, R.go('w', { x: -3.1, z: 2.3 })) },
      { t: 'Everybody follows it', p: 'The most precise sign wins, all over the world.', do: Object.assign({ bad: { idle: 'shake', tag: 'AS64666, thank you', tone: 'red' }, s2: { idle: '' } }, R.go('w', { x: 2.9, z: 2.6 }, { P: { tone: 'red' } })), pop: ['red', 'Flow broken: hijacked', 'The customer lands in the wrong place. For Birch, it looks as if nobody wanted to buy anything any more.', 2, 'What helps?'] }
    ] },
    { tab: 'A leak', set: { bad: { tag: 'small company', tint: 'mustard', tone: 'mustard' }, s2: { tag: 'over us as well!', tint: 'mustard', tone: 'mustard' } }, start: ['Nobody lies', 'A small company has two providers and has forgotten its filters.'], steps: [
      { t: 'Passed on by mistake', p: 'It tells one provider everything it has learned from the other one.', do: { s2: { vis: 1, idle: 'glow' } } },
      { t: 'Suddenly in the middle', p: 'The provider prefers ways over paying customers. So it sends everything through the small company.', do: Object.assign({ s2: { idle: '' }, bad: { idle: 'shake', tag: 'line full!', tone: 'red' } }, R.go('w', { x: 2.6, z: 2.6 }, { W: { vis: 1 }, P: { vis: 1, tag: 'traffic of a giant', tone: 'mustard', s: 1.3 }, L: { vis: 0 } })), pop: ['red', 'Flow broken: route leak', 'The small line is overloaded at once. Everybody whose packets go through it notices it.', 'close', 'I see'] }
    ] },
    { tab: 'With a check', set: { s2: { vis: 1 } }, start: ['The provider checks now', 'Birch has signed a statement: only AS64500 may announce this, and nothing longer than /23.'], steps: [
      { t: 'Compare', p: 'The new sign says AS64666 and /24. The statement says something else: invalid.', do: { pa: { idle: 'glow', tag: 'provider, checks', tone: 'teal' }, s2: { idle: 'shake', tag: 'invalid', tone: 'red' } } },
      { t: 'Off with it', p: 'The sign is not put up at all. The customer gets to the right shop.', do: Object.assign({ pa: { idle: '' }, s2: { vis: 0 }, s1: { idle: 'glow' } }, R.go('w', { x: 1.9, z: 0.6 }, { W: { vis: 1 }, P: { vis: 1, tag: 'to 198.51.100.80', tone: 'moss' }, L: { vis: 1 } })) }
    ] }
  ] });

  KTLAB.custom('roa-check', function (box) {
    var max = 24, as = 0, len = 2, AS = ['AS64500, the owner', 'AS64666, a stranger'], LEN = [[22, '198.51.100.0/22'], [23, '198.51.100.0/23'], [24, '198.51.100.0/24'], [25, '198.51.100.0/25'], [0, '203.0.113.0/24']];
    var mv = el('b'), out = el('div', { 'aria-live': 'polite' }), sl = el('input', { type: 'range', min: 22, max: 25, value: max, 'aria-label': 'Maximum length', oninput: function () { max = +sl.value; draw(); } }), a = KTLAB.seg(AS, function (i) { as = i; draw(); }), b = KTLAB.seg(LEN.map(function (l) { return l[1]; }), function (i) { len = i; draw(); });
    box.appendChild(el('p', { class: 'hb-intro', text: 'The statement: 198.51.100.0/22 may be announced by AS64500, at most as long as this:' })); box.appendChild(el('div', { class: 'cn-range' }, [el('label', { class: 'cn-lab' }, [el('span', { text: 'Up to' }), mv]), sl]));
    box.appendChild(el('p', { class: 'hb-intro', text: 'Now somebody announces:' })); box.appendChild(b); box.appendChild(el('p', { class: 'hb-intro', text: 'from:' })); box.appendChild(a); box.appendChild(out); a.set(0); b.set(2);
    function draw() {
      if (!out) return; mv.textContent = '/' + max; var l = LEN[len], v = !l[0] ? 'nf' : l[0] > max || as ? 'bad' : 'ok';
      out.innerHTML = '<div class="cn-verdict ' + v + '"><b>' + { nf: 'Not found', bad: 'Invalid', ok: 'Valid' }[v] + '</b><span>' + (v === 'nf' ? 'Nobody has written a statement for this range. Most networks accept it.' : v === 'ok' ? 'The origin is right, and /' + l[0] + ' isn\'t longer than /' + max + '.' : as && l[0] > max ? 'The wrong origin, and too long as well.' : as ? 'AS64666 isn\'t allowed to announce this range.' : 'The origin is right, but /' + l[0] + ' is longer than /' + max + '. The owner has locked itself out!') + '</span></div>' + (v === 'ok' && l[0] > 23 ? '<p class="hb-note">Do you really announce pieces this small? If not, make the limit smaller. A thief could otherwise announce one with your number at the end, and it would count as valid.</p>' : '');
    }
    draw();
  });

  KT3D.lab('sea-floor-3d', { set: 'layout', view: V, actors: Object.assign({
    a: R.at('t_office', -4.2, 1, 'persimmon', 'Lisbon', ['Landing station', 'Here the cable comes out of the sea.'], { s: 0.75 }), b: R.at('t_office', 4.2, 1, 'lake', 'Fortaleza', ['Landing station', 'On the other side of the Atlantic.'], { s: 0.75 }), ship: R.at('t_ship', 0, 2.3, 'cream', 'fishing boat', null, { vis: 0, s: 0.9 }), sat: R.at('t_sat', 0.3, -0.6, 'grey', 'satellite', ['A satellite', 'Good for remote places. Far too little room for a whole continent.'], { y: 2.1, vis: 0, s: 0.9 })
  }, R.line({ pa: [-4.2, 1], pb: [4.2, 1], n1: [-1.6, -0.4], n2: [1.8, -0.4], s1: [-1.6, 2.9], s2: [1.8, 2.9] }, [['pa', 'pb', 'mustard'], ['pa', 'n1', 'teal'], ['n1', 'n2', 'teal'], ['n2', 'pb', 'teal'], ['pa', 's1', 'plum'], ['s1', 's2', 'plum'], ['s2', 'pb', 'plum']]), R.train('w', { x: -3.2, z: 1.3, vis: 0 })), scenes: [
    { tab: 'An anchor', start: ['Three cables across the sea', 'Picture the green meadow as the sea floor. The middle cable is the shortest.'], steps: [
      { t: 'The short way', p: 'Everything goes through the middle cable: 60 ms there and back.', do: R.go('w', { x: 0, z: 1.2 }, { W: { vis: 1, tint: 'mustard' }, P: { vis: 1, tag: '60 ms', tone: 'mustard' }, L: { vis: 1 } }) },
      { t: 'A boat drops anchor', p: 'Near the coast, the water is shallow. The anchor catches the cable.', do: Object.assign({ ship: { vis: 1, idle: 'shake' }, track_pa_pb: { vis: 0 } }, R.go('w', { vis: 0 })), pop: ['red', 'Flow broken: cable cut', 'The light is gone within a millisecond. Both landing stations sound the alarm.', 'next', 'And now?'] },
      { t: 'BGP finds another way', p: 'After seconds to minutes, everything runs through the southern cable. The way is longer: 95 ms.', do: Object.assign({ ship: { idle: '' } }, { w: { vis: 1, x: 0.2, z: 3, tint: 'plum' }, wP: { vis: 1, x: 0.2, z: 3, tag: '95 ms, crowded', tone: 'plum' }, wL: { vis: 1, x: 0.2, z: 3 } }) },
      { t: 'The repair ship', p: 'It fishes up both ends, joins them on board, and lowers the cable again. That takes days to weeks.', do: { ship: { tag: 'repair ship', tone: 'moss', tint: 'moss', idle: 'glow', x: -2.1, z: 1.1 }, track_pa_pb: { vis: 1, tint: 'mustard' } } }
    ] },
    { tab: 'Only one cable', set: { track_pa_n1: { vis: 0 }, track_n1_n2: { vis: 0 }, track_n2_pb: { vis: 0 }, track_pa_s1: { vis: 0 }, track_s1_s2: { vis: 0 }, track_s2_pb: { vis: 0 }, b: { tag: 'island' } }, start: ['An island with a single cable', 'Many small states live like this.'], steps: [
      { t: 'It breaks', p: 'There is no other way through the sea.', do: { track_pa_pb: { vis: 0 }, b: { idle: 'shake', tag: 'island, cut off', tone: 'red' } }, pop: ['red', 'Flow broken: no way left', 'No calls abroad, no card payments, no cloud. For days or weeks.', 'next', 'What remains?'] },
      { t: 'Only the satellite', p: 'It carries what is most important: hospitals, authorities, short messages. There is not enough room for videos.', do: { sat: { vis: 1, idle: 'glow' }, b: { idle: '', tag: 'island, short messages', tone: 'mustard' } } }
    ] }
  ] });

  KTINFO.sheet('bgp-triage', { title: 'Session, route, way', sub: 'Three questions, always in this order.', c: 'teal', blocks: [
    { path: [
      ['Is the session up?', '`show ip bgp summary`', 'A number at the end: yes. A word: no', 'teal'], ['Is the route there?', '`show ip bgp`', 'On both sides. Is it in the routing table? Does a filter remove it?', 'mustard'], ['Is it used?', 'the mark > in front', 'If not: next hop unknown, or another way is better', 'persimmon']
    ] },
    { title: 'Signs', head: ['You see', 'Think of'], table: [['Active, for minutes', 'Neighbour not reachable, not typed in there, port 179 blocked'], ['Idle, and "wrong AS" in the log', 'The number after remote-as'], ['Session up, 0 routes', 'network with the wrong mask, or a filter'], ['Route without >', 'Next hop: next-hop-self is missing'], ['Traffic over the wrong line', 'Local preference, then the path'], ['The provider calls', 'You are leaking: an outgoing filter is missing']] },
    { note: 'After changing a filter: `clear ip bgp * soft`. Without "soft", you cut every session.' }
  ] });
})();
