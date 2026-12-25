/* Chapter 13: Kubernetes networking. */
(function () {
  'use strict';
  var hut = function (x, y, z, tag, tint, vis) { return ['t_hut', { x: x, y: y, z: z, s: 1.2, tint: tint || 'persimmon', tag: tag || '', vis: vis === undefined ? 1 : vis, info: ['A pod', 'It has an address of its own.'] }]; };
  var raft = function (x, tag) { return ['t_raft', { x: x, z: 0.8, s: 1.35, tint: 'lake', tag: tag, info: ['A node', 'It has its own block of addresses.'] }]; };
  KT3D.lab('streets-3d', {
    set: 'bay', view: { pitch: 0.46 },
    actors: {
      r1: raft(-3, 'raft-1: 10.244.1.0/24'), r2: raft(3, 'raft-2: 10.244.2.0/24'), br: ['t_bridge', { x: 0, y: 0.05, z: 0.8, s: 1.1, tag: 'network plugin', info: ['The network plugin', 'Cilium, Calico or that of your cloud. It builds the ways between the nodes.'] }],
      a: hut(-3.8, 0.22, 0.6, '10.244.1.7'), b: hut(-2.3, 0.22, 1, '10.244.1.9', 'teal'), c: hut(2.6, 0.22, 0.6, '10.244.2.5', 'plum'), d: hut(4, 0.22, 1.1, '10.244.2.8', 'mustard', 0),
      l: ['envelope', { x: -3.8, y: 1.5, z: 0.7, s: 0.9, vis: 0, tag: 'a request' }]
    },
    scenes: [
      { tab: 'Same raft', start: ['Next door', 'Both pods stand on the same node.'], steps: [
        { t: 'An address on the letter', p: 'To 10.244.1.9, port 3000. The sender is 10.244.1.7.', do: { l: { vis: 1 }, a: { idle: 'glow' } } },
        { t: 'Delivered at once', p: 'The kernel of this node passes it on directly.', do: { l: { x: -2.3, y: 1.5, z: 1, hop: 0.6 }, a: { idle: '' }, b: { idle: 'glow' } } }
      ] },
      { tab: 'Another raft', start: ['Across the water', 'The other pod stands on raft-2.'], steps: [
        { t: 'Which raft?', p: '10.244.2.x belongs to raft-2. The plugin knows that.', do: { l: { vis: 1 }, br: { idle: 'glow' } } },
        { t: 'Over the bridge', p: 'Wrapped up in another packet, or over the routes of the network.', do: { l: { x: 0, y: 1, z: 0.8, hop: 0.6 } } },
        { t: 'Nothing was rewritten', p: 'The receiver sees the real address of the sender. That makes searching for faults much easier.', do: { l: { x: 2.6, y: 1.5, z: 0.7, hop: 0.6 }, br: { idle: '' }, c: { idle: 'glow' } } }
      ] },
      { tab: 'Nobody home', start: ['A setting with a fixed address', 'Somebody wrote 10.244.2.5 into a file.'], steps: [
        { t: 'The pod was replaced', p: 'The new one has the address 10.244.2.8.', do: { c: { vis: 0 }, d: { vis: 1, hop: 0.5 } } },
        { t: 'The letter goes nowhere', p: 'The old address belongs to nobody, or soon to somebody completely different.', do: { l: { vis: 1, x: 2.6, y: 1.2, z: 0.7, hop: 0.6, idle: 'shake', tone: 'red', tag: 'connection timed out' } }, pop: ['red', 'Flow broken: address gone', 'Never write down pod addresses. A Service has a name that stays.', 0, 'From the start'] }
      ] }
    ]
  });

  var wk = function (who, x, tag, vis) { return [who, { x: x, z: -0.3, s: 1.05, tag: tag, vis: vis === undefined ? 1 : vis, info: ['A worker', 'One pod of the API.'] }]; };
  KT3D.lab('service-desk-3d', {
    set: 'watchroom', view: { pitch: 0.4 },
    actors: {
      desk: ['desk', { x: -1.2, z: 1.9, s: 1.2, tag: 'Service api, 10.96.70.40', info: ['The Service', 'Name and address stay, no matter who is working behind it.'] }],
      list: ['board', { x: -5, z: -1, s: 0.8, tag: 'endpoints: 3', info: ['The EndpointSlice', 'The list of the pods that match and are ready.'] }],
      w1: wk('ann', -2.6, 'app: api'), w2: wk('ben', -1, 'app: api'), w3: wk('cleo', 0.6, 'app: api'), w4: wk('keeper', 2.4, 'app: api', 0),
      g: ['postie', { x: 4.6, z: 1.9, ry: -1.2, tag: 'a guest', info: ['A guest', 'Knows only the name of the desk.'] }],
      q: ['envelope', { x: 4.2, y: 1.4, z: 1.8, s: 0.8, vis: 0 }]
    },
    scenes: [
      { tab: 'A request', start: ['The guest knows one name', 'http://api, that is enough.'], steps: [
        { t: 'To the desk', p: 'The name leads to the address of the Service.', do: { q: { vis: 1, x: -1.2, y: 1.3, z: 1.9, hop: 0.7 } } },
        { t: 'On to one of the three', p: 'The kernel picks one from the list.', do: { q: { x: -2.6, y: 1.9, z: -0.3, hop: 0.4 }, w1: { idle: 'nod' } } },
        { t: 'The next one goes to another', p: 'In this way, the work is spread.', do: { q: { x: 0.6, y: 1.9, z: -0.3, hop: 0.4 }, w1: { idle: '' }, w3: { idle: 'nod' } } }
      ] },
      { tab: 'Coming and going', start: ['Noon at the desk', 'More copies, and one that is not well.'], steps: [
        { t: 'A new colleague', p: 'It carries the right label and is ready. So it is on the list at once.', do: { w4: { vis: 1, hop: 0.5 }, list: { tag: 'endpoints: 4', hop: 0.2 } } },
        { t: 'One needs a break', p: 'The readiness probe fails. It is taken off the list, but it stays.', do: { w2: { idle: 'shake', tag: 'not ready', tone: 'red' }, list: { tag: 'endpoints: 3', hop: 0.2 } } },
        { t: 'The guest notices nothing', p: 'The name and the address are still the same.', do: { q: { vis: 1, x: 2.4, y: 1.9, z: -0.3, hop: 0.6 }, w4: { idle: 'nod' } } }
      ] },
      { tab: 'Nobody there', start: ['A small typing error', 'The selector says "app: API" instead of "app: api".'], set: { w1: { idle: 'nod' } }, steps: [
        { t: 'The list is empty', p: 'Three healthy workers, but none of them matches.', do: { list: { tag: 'endpoints: none', tone: 'red', idle: 'shake' }, desk: { tag: 'selector app: API', tone: 'red' } } },
        { t: 'And the guest?', p: 'Refused. No worker ever heard of it, so nothing is in their logs.', do: { q: { vis: 1, x: 1, y: 1.4, z: 1.3, hop: 0.5, idle: 'shake' }, g: { idle: 'shake' } }, pop: ['red', 'Flow broken: no endpoints', 'Compare the selector with kubectl get pods --show-labels.', 0, 'A request'] }
      ] }
    ]
  });

  var NS = { production: { api: 'api, version 1.5.0', web: 'web, version 1.5.0' }, staging: { api: 'api, version 2.0.0', web: 'web, version 2.0.0' }, data: { db: 'the database' } };
  HARBOUR.dials('name-finder', {
    intro: 'Services: api and web in production, api and web in staging, db in data. Which one answers?',
    controls: [
      { id: 'from', label: 'You ask from the namespace', options: ['production', 'staging', 'data'], value: 'production' },
      { id: 'n', label: 'You ask for', options: ['api', 'web', 'db', 'api.production', 'api.staging', 'db.data', 'data.db', 'api.staging.svc.cluster.local', 'example.com', 'example.com.'], value: 'web' }
    ],
    run: function (v) {
      var end = ['.' + v.from + '.svc.cluster.local', '.svc.cluster.local', '.cluster.local', ''], rows = [['Try', 'Name', 'Answer']], hit = '', full = /\.$/.test(v.n), tries = 0;
      (full ? [''] : end).some(function (e) { var name = v.n + e, m = /^([a-z]+)\.([a-z]+)\.svc\.cluster\.local$/.exec(name), ok = m && NS[m[2]] && NS[m[2]][m[1]] ? NS[m[2]][m[1]] + ', in ' + m[2] : /^example\.com\.?$/.test(name) ? 'the website on the internet' : ''; tries++; rows.push([tries, name.replace(/\./g, '.<wbr>'), ok || 'unknown']); hit = ok; return !!ok; });
      return { hit: hit, tries: tries, bad: !hit, text: hit ? 'Found: ' + hit : 'bad address \'' + v.n + '\'', table: rows, note: !hit ? (v.n === 'data.db' ? 'The order is wrong: first the Service, then the namespace.' : 'There is no Service with this name in ' + v.from + '. Add the namespace.') : tries > 3 ? 'Three questions in vain before the right one. A dot at the end avoids that.' : tries > 1 ? 'The second ending fits: name and namespace.' : 'Found at the first try.' };
    },
    goals: [['The same name leads from staging to a different API', function (v, r) { return v.from === 'staging' && v.n === 'api'; }], ['Reach the database from production', function (v, r) { return v.from === 'production' && /in data/.test(r.hit); }], ['Reach the internet with a single question', function (v, r) { return /internet/.test(r.hit) && r.tries === 1; }]]
  });

  KT3D.lab('harbour-gate-3d', {
    set: 'bay', view: { pitch: 0.44 },
    actors: {
      gate: ['gate', { x: -2.4, z: 0.6, s: 1, tag: 'Gateway', info: ['The Gateway', 'One entrance, one address, one place for certificates.'] }],
      rule: ['signpost', { x: -0.7, z: 1.9, s: 0.9, tag: 'HTTPRoute', info: ['The route', 'Name and path decide which Service it goes to.'] }],
      web: ['house', { x: 2, z: -0.9, s: 1, tint: 'persimmon', tag: 'web' }], api: ['house', { x: 4.7, z: -0.3, s: 1, tint: 'teal', tag: 'api' }], nxt: ['house', { x: 3.2, z: 1.7, s: 0.9, tint: 'plum', vis: 0, tag: 'api-next' }],
      a: ['ann', { x: -5.2, z: 1.2, ry: 1.2, tag: 'cafe.example/' }], b: ['ben', { x: -5.4, z: -0.4, ry: 1.2, tag: 'cafe.example/api' }], c: ['cleo', { x: -4.4, z: 2.2, ry: 1.2, tag: 'other.example', vis: 0 }]
    },
    scenes: [
      { tab: 'One gate', start: ['Two guests, two wishes', 'Both know the same name, cafe.example.'], steps: [
        { t: 'To the gate', p: 'The DNS leads both to the one address of the Gateway.', do: { a: { x: -3, z: 1.5, hop: 0.3 }, b: { x: -3.6, z: 0.2, hop: 0.3 }, gate: { idle: 'glow' } } },
        { t: 'Path: /', p: 'No special rule fits. The rest goes to the website.', do: { gate: { idle: '' }, rule: { idle: 'nod' }, a: { x: 1.2, z: 0.2, hop: 0.6 } } },
        { t: 'Path: /api', p: 'The more precise rule wins. Off to the API.', do: { b: { x: 4, z: 0.6, hop: 0.6 }, rule: { idle: '' } } }
      ] },
      { tab: '90 to 10', set: { nxt: { vis: 1 }, a: { tag: '9 of 10' }, b: { tag: '1 of 10' } }, start: ['The new version comes', 'weight: 90 for the old, weight: 10 for the new one.'], steps: [
        { t: 'Nine guests as before', p: 'They get the version everybody knows.', do: { a: { x: 4, z: 0.6, hop: 0.7 }, rule: { idle: 'nod', tag: '90 : 10' } } },
        { t: 'One guest tries the new one', p: 'If something goes wrong, only a few notice it.', do: { b: { x: 2.4, z: 2, hop: 0.7 } } },
        { t: 'Going well?', p: 'Then 50 to 50, and finally 0 to 100. Two numbers in a file.', do: { rule: { idle: '', tag: '0 : 100', tone: 'green' }, api: { vis: 0 }, a: { x: 3.9, z: 2.4, hop: 0.5 } } }
      ] },
      { tab: 'Wrong address', set: { a: { vis: 0 }, b: { vis: 0 }, c: { vis: 1 } }, start: ['Somebody wants to go to other.example', 'The DNS of this name also points here.'], steps: [
        { t: 'No rule fits', p: 'The gate knows no route for this name.', do: { c: { x: -3, z: 1.6, hop: 0.4 }, gate: { idle: 'shake', tone: 'red', tag: '404' }, rule: { idle: 'shake' } }, pop: ['red', 'Flow broken: 404 at the gate', 'The request never reached a program. Look at hostnames and paths of the HTTPRoute.', 0, 'One gate'] }
      ] }
    ]
  });

  HARBOUR.pick('migrate-rules', { items: [
    { title: 'ingress-nginx', lang: 'yaml', code: 'annotations:\n  nginx.ingress.kubernetes.io/\n    rewrite-target: /$2\npath: /api(/|$)(.*)', q: 'What replaces it?', options: [['Filter URLRewrite with ReplacePrefixMatch: /', 'The prefix /api is replaced by /. No regular expression is needed any more.', true], ['Filter RequestRedirect', 'That would send the browser to another address.'], ['weight: 2', 'Weights split the traffic.']] },
    { title: 'ingress-nginx', lang: 'yaml', code: 'annotations:\n  nginx.ingress.kubernetes.io/\n    ssl-redirect: "true"', q: 'What replaces it?', options: [['Filter RequestRedirect with scheme: https', 'On the listener for port 80, with status code 301.', true], ['protocol: HTTPS on port 80', 'Then nobody reaches port 80 with plain HTTP any more, not even to be redirected.'], ['Nothing, it happens by itself', 'Not guaranteed. Say it explicitly.']] },
    { title: 'ingress-nginx', lang: 'yaml', code: 'annotations:\n  nginx.ingress.kubernetes.io/\n    canary: "true"\n  nginx.ingress.kubernetes.io/\n    canary-weight: "10"', q: 'What replaces it?', options: [['A second HTTPRoute with the same name', 'Names must be different, and it would not split anything.'], ['Two backendRefs with weight 90 and 10', 'In one single rule, without a second object.', true], ['A second Gateway', 'That would be a second entrance.']] },
    { title: 'Ingress', lang: 'yaml', code: 'spec:\n  tls:\n    - hosts: [cafe.example]\n      secretName: cafe-tls', q: 'Where does the certificate go?', options: [['Into the HTTPRoute', 'The teams\' routes know nothing about certificates.'], ['Into a listener of the Gateway: tls.certificateRefs', 'So the platform team looks after it, in one place.', true], ['Into the Service', 'A Service knows no certificates.']] },
    { title: 'ingress-nginx', lang: 'yaml', code: 'annotations:\n  nginx.ingress.kubernetes.io/\n    configuration-snippet: |\n      more_set_headers "X-Frame-Options: DENY";', q: 'What do you do with it?', options: [['Copy it, the Gateway understands nginx', 'It does not. Free text for one program was exactly the problem.'], ['Filter ResponseHeaderModifier with set', 'A proper field for exactly this purpose.', true], ['Leave it out, nobody needs it', 'It protects against your page being embedded in others.']] },
    { title: 'ingress-nginx', lang: 'yaml', code: 'annotations:\n  nginx.ingress.kubernetes.io/\n    proxy-read-timeout: "120"', q: 'What replaces it?', options: [['timeouts.request: 120s in the rule', 'A field of its own in the HTTPRoute.', true], ['maxSurge: 120', 'That belongs to updates.'], ['A LoadBalancer with more memory', 'It has nothing to do with it.']] }
  ] });

  HARBOUR.dials('draw-the-walls', {
    intro: 'The website needs the API, the API needs the database. A burglar has got into the website.',
    controls: [
      { id: 'deny', label: 'Default for all pods', options: ['no wall', 'incoming shut', 'incoming and outgoing shut'], value: 'no wall' },
      { id: 'wa', label: 'Door: web to api', options: [[false, 'shut'], [true, 'open']], value: false }, { id: 'ad', label: 'Door: api to db', options: [[false, 'shut'], [true, 'open']], value: false },
      { id: 'dns', label: 'Door: everybody to DNS', options: [[false, 'shut'], [true, 'open']], value: false }, { id: 'wd', label: 'Door: web to db', options: [[false, 'shut'], [true, 'open']], value: false }
    ],
    run: function (v) {
      var shut = v.deny !== 'no wall', out = v.deny === 'incoming and outgoing shut', dns = !out || v.dns, wa = dns && (!shut || v.wa), ad = dns && (!shut || v.ad), wd = !shut || v.wd, works = wa && ad, pay = !shut, net = !out;
      return { works: works, safe: !wd && !pay, tight: !wd && !pay && !net, bad: !works,
        cards: [['The menu on the website', works ? 'Arrives.' : !dns ? 'bad address: nobody may ask the DNS server.' : !wa ? 'web cannot reach the api.' : 'The api cannot reach the database.', works ? 'good' : 'bad'], ['The burglar and the database', wd ? 'Stands open before them.' : 'Blocked.', wd ? 'bad' : 'good'], ['The burglar and the neighbours', pay ? 'Can reach every pod of all teams that has no wall of its own.' : 'Pods of this namespace are shut. Others need walls of their own.', pay ? 'bad' : 'good'], ['The burglar and the internet', net ? 'Can send stolen data out.' : 'No way out.', net ? 'bad' : 'good']],
        note: !works ? 'Safe, but closed. Which door is missing?' : wd ? 'Everything works, for the burglar as well.' : net ? 'Good. If you also close the way out, the data stays inside.' : 'Exactly the doors that are needed, no more.' };
    },
    goals: [['Lock yourself out with a wall', function (v, r) { return !r.works && v.wa && v.ad; }], ['The menu works, the database is safe', function (v, r) { return r.works && r.safe; }], ['The burglar cannot get anything out either', function (v, r) { return r.works && r.tight; }]]
  });

  HARBOUR.steps('way-to-the-pod', { tabs: [
    { tab: 'All is well', intro: 'A request on its way from the browser to the program.', cols: ['Browser', 'DNS', 'Gateway', 'Service', 'Pod'], steps: [
      [0, 1, 'cafe.example?', 'The DNS answers with the address of the gate.'], [0, 2, 'GET /menu', 'The gate looks for a rule: name and path.'], [2, 3, 'Service api, port 80', 'The rule names the Service.'], [3, 4, '10.244.1.8:3000', 'One of the ready pods from the list.'], [4, 0, '200 OK', 'And back.']
    ] },
    { tab: 'Name', intro: 'The name leads nowhere.', cols: ['Browser', 'DNS', 'Gateway', 'Service', 'Pod'], steps: [
      [0, 1, 'cafe.example?', 'No entry, or still the old address.'], [1, 0, 'unknown', 'curl: Could not resolve host. Check with dig.', 'bad']
    ] },
    { tab: 'Rule', intro: 'The gate has no rule for it.', cols: ['Browser', 'DNS', 'Gateway', 'Service', 'Pod'], steps: [
      [0, 2, 'GET /menu', 'The gate compares name and path with all routes.'], [2, 0, '404, empty', 'No rule fits. Check hostnames, paths and parentRefs.', 'bad']
    ] },
    { tab: 'List', intro: 'The Service has nobody.', cols: ['Browser', 'DNS', 'Gateway', 'Service', 'Pod'], steps: [
      [0, 2, 'GET /menu', 'A rule fits.'], [2, 3, 'Service api', 'It exists, but its list is empty.'], [3, 0, '503', 'no healthy upstream. Check selector, labels and readiness.', 'bad']
    ] },
    { tab: 'Port', intro: 'The right pod, the wrong door.', cols: ['Browser', 'DNS', 'Gateway', 'Service', 'Pod'], steps: [
      [0, 2, 'GET /menu', 'A rule fits.'], [2, 3, 'Service api', 'The list has two addresses.'], [3, 4, '10.244.1.8:8080', 'But the program listens on 3000.'], [4, 0, '503', 'Connection refused. Check targetPort.', 'bad']
    ] },
    { tab: 'Wall', intro: 'A network policy is in the way.', cols: ['Browser', 'DNS', 'Gateway', 'Service', 'Pod'], steps: [
      [0, 2, 'GET /menu', 'A rule fits.'], [2, 3, 'Service api', 'The list is full.'], [3, 4, 'no answer', 'The packet is thrown away without a word.'], [4, 0, '504, after a while', 'Timed out. That is typical of walls, refusals come at once.', 'bad']
    ] }
  ] });
})();
