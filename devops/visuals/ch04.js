/* Chapter 4: networking for operators. */
(function () {
  'use strict';
  KT3D.lab('berths-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      hut: ['t_hut', { x: 2.6, z: -1.9, s: 1.15, tint: 'lake', tag: 'harbour-1', info: ['The server', 'One machine with one address, <code>10.0.0.11</code>, and thousands of numbered doors.'] }],
      p22: ['berth', { x: -0.2, z: 0.3, s: 0.9, tag: 'port 22', info: ['Port 22', 'SSH waits here.'] }],
      p80: ['berth', { x: 2.2, z: 0.3, s: 0.9, tag: 'port 80', info: ['Port 80', 'The customary door for websites.'] }],
      p3000: ['berth', { x: 4.5, z: 0.3, s: 0.9, tag: 'port 3000', info: ['Port 3000', 'The café’s API waits here.'] }],
      ssh: ['ben', { x: -0.2, z: -0.6, s: 0.85, tag: 'sshd', info: ['A program', 'It listens on a port: it waits there until somebody comes.'] }],
      web: ['cleo', { x: 2.2, z: -0.6, s: 0.85, tag: 'nginx', info: ['A program', 'Nginx listens on port 80.'] }],
      api: ['bot', { x: 4.5, z: -0.6, s: 0.85, tag: 'the API', info: ['A program', 'The API listens on port 3000.'] }],
      guest: ['t_boat', { x: -4.4, z: 1.2, s: 0.8, tint: 'persimmon', ry: 1.57, tag: 'a request', info: ['A request', 'It carries an address and a port, such as <code>10.0.0.11:3000</code>.'] }],
      wall: ['t_barrier', { x: 3.3, z: 0.9, s: 1.1, tint: 'red', vis: 0, tag: 'only from inside', info: ['127.0.0.1', 'This door faces the inside of the machine.'] }]
    },
    scenes: [
      { tab: 'Address and port', code: 'curl http://10.0.0.11:80/\ncurl http://10.0.0.11:3000/', start: ['One machine, many doors', 'The address leads to the machine. The port number leads to the right program on it.'], steps: [
        { t: 'A request for port 80', p: 'The number after the colon names the door. For <code>http</code> you may leave out 80.', line: [1], do: { guest: { x: 2.2, z: 1.5, tag: '10.0.0.11:80' }, p80: { idle: 'glow' } } },
        { t: 'Nginx answers', p: 'It was listening there, so it takes the request.', do: { web: { idle: 'nod' }, guest: { tag: '200 OK', tone: 'green' } } },
        { t: 'The same machine, another door', p: 'Port 3000 belongs to a different program.', line: [2], do: { guest: { x: 4.5, z: 1.5, tag: '10.0.0.11:3000', tone: 'dark' }, p80: { idle: '' }, web: { idle: '' }, p3000: { idle: 'glow' } } },
        { t: 'The API answers', p: 'One address, two programs, no confusion.', do: { api: { idle: 'nod' }, guest: { tag: '200 OK', tone: 'green' } } }
      ] },
      { tab: 'Nobody there', code: 'curl http://10.0.0.11:8080/', set: { p3000: { tag: 'port 8080' }, api: { vis: 0 } }, start: ['An empty door', 'No program listens on port 8080.'], steps: [
        { t: 'A request for port 8080', p: 'The machine is reached without a problem.', line: [1], do: { guest: { x: 4.5, z: 1.5, tag: '10.0.0.11:8080' } } },
        { t: 'Sent back at once', p: 'The machine itself says: nobody waits here.', do: { guest: { x: -2.6, z: 1.8, idle: 'shake', tag: 'refused', tone: 'red' } }, pop: ['red', 'Flow broken: connection refused', 'The machine is fine, the program is not running or uses another port. Look with <code>ss -tlnp</code>.', 0, 'See it with a program'] }
      ] },
      { tab: 'Localhost only', code: 'HOST=127.0.0.1\nHOST=0.0.0.0', set: { wall: { vis: 1, x: 4.5 }, api: { tag: 'listens on 127.0.0.1' } }, start: ['A door that faces inside', 'This API listens only on <code>127.0.0.1</code>.'], steps: [
        { t: 'A neighbour on the same machine', p: 'Nginx can reach it, because it lives on the same server.', line: [1], do: { web: { x: 3.7, z: -0.9, tag: 'nginx: works for me' }, api: { idle: 'nod' } } },
        { t: 'A request from outside', p: 'It comes to the right port of the right machine, and still finds nobody.', do: { guest: { x: 2.9, z: 1.7, idle: 'shake', tag: 'refused', tone: 'red' }, api: { idle: '' } } },
        { t: 'Listen on every address', p: '<code>0.0.0.0</code> means every address of this machine. Now the door faces outside too.', line: [2], do: { wall: { vis: 0 }, api: { tag: 'listens on 0.0.0.0' }, p3000: { idle: 'glow' }, guest: { x: 4.5, z: 1.5, idle: '', tag: '200 OK', tone: 'green' } } }
      ] }
    ]
  });

  KT3D.lab('seal-3d', {
    set: 'dock', view: { pitch: 0.4 },
    actors: {
      root: ['t_seal', { x: -3.9, z: -1.6, s: 1.3, tint: 'mustard', tag: 'root', info: ['The root certificate', 'Built into your browser and your operating system. There are only about a hundred and fifty.'] }],
      mid: ['t_seal', { x: -1.4, z: -1.3, s: 1.1, tint: 'plum', tag: 'intermediate', info: ['The intermediate certificate', 'Signed by the root. It signs the certificates of websites.'] }],
      leaf: ['t_seal', { x: 1.1, z: -1, s: 1, tint: 'teal', tag: 'cafe.example', info: ['The certificate of the website', 'It names the site, its public key and its dates.'] }],
      l1: ['line', { a: 'root', b: 'mid' }], l2: ['line', { a: 'mid', b: 'leaf' }],
      srv: ['server', { x: 4.2, z: -1.2, tone: 'teal', tag: 'the server', info: ['The server', 'It holds the private key and shows the certificate to every visitor.'] }],
      insp: ['ann', { x: -3.2, z: 1.2, ry: 0.5, tag: 'the browser', info: ['The browser', 'It checks the passport before it sends anything secret.'] }],
      glass: ['t_hoop', { x: -2.3, y: 0.5, z: 1.3, s: 0.6, tint: 'grey', tag: 'three checks', info: ['The checks', 'Name, dates, chain of signatures.'] }],
      ok: ['t_shield', { x: 0.9, y: 0, z: 1.1, s: 1.1, tint: 'moss', vis: 0, tag: 'encrypted', info: ['A safe line', 'From here on nobody on the way can read along.'] }],
      cal: ['clock', { x: 2.7, y: 0, z: 0.6, s: 1, tag: 'today', info: ['The date', 'A certificate is valid from one date until another.'] }]
    },
    scenes: [
      { tab: 'A good certificate', start: ['Show me your passport', 'Your browser connects to <code>https://cafe.example</code>. The server shows its certificate.'], steps: [
        { t: 'Check one: the name', p: 'Is this passport made out for the name in the address bar? Yes: cafe.example.', do: { glass: { x: 1.1, y: 1.1, z: -0.4, hop: 0.6, tag: 'name: fits', tone: 'green' }, leaf: { idle: 'glow' } } },
        { t: 'Check two: the dates', p: 'Is it valid today? Yes, for another 60 days.', do: { glass: { x: 2.7, y: 1.2, z: 1, tag: 'dates: valid', tone: 'green' }, cal: { idle: 'glow' }, leaf: { idle: '' } } },
        { t: 'Check three: the signatures', p: 'Who signed it? The intermediate. And who signed that? A root the browser already trusts.', do: { glass: { x: -1.4, y: 1.2, z: -0.6, tag: 'chain: complete', tone: 'green' }, mid: { idle: 'glow' }, root: { idle: 'glow' }, cal: { idle: '' } } },
        { t: 'A safe line', p: 'Both sides agree on a fresh secret key. The lock appears.', do: { ok: { vis: 1, idle: 'glow' }, mid: { idle: '' }, root: { idle: '' }, insp: { idle: 'nod' }, glass: { x: -2.3, y: 0.5, z: 1.3, tag: 'all fine' } } }
      ] },
      { tab: 'Expired', set: { cal: { tag: '20 days too late', tone: 'red' }, leaf: { tint: 'grey' } }, start: ['The renewal did not run', 'Nobody noticed for three weeks.'], steps: [
        { t: 'The name fits', p: 'The first check is passed.', do: { glass: { x: 1.1, y: 1.1, z: -0.4, tag: 'name: fits', tone: 'green' } } },
        { t: 'The date does not', p: 'The browser stops and shows a full page of warning.', do: { glass: { x: 2.7, y: 1.2, z: 1, tag: 'dates: expired', tone: 'red' }, cal: { idle: 'shake' } }, pop: ['red', 'Flow broken: certificate expired', 'Renewal must run by itself, and something must watch the date from outside.', 0, 'See the good one'] }
      ] },
      { tab: 'Wrong name', set: { leaf: { tint: 'rose', tag: 'www.cafe.example' } }, start: ['Almost the right name', 'The certificate was made only for <code>www.cafe.example</code>. You typed <code>cafe.example</code>.'], steps: [
        { t: 'The name is compared letter by letter', p: 'With and without www are two different names. One certificate can hold both, if you ask for both.', do: { glass: { x: 1.1, y: 1.1, z: -0.4, tag: 'name: does not fit', tone: 'red' }, leaf: { idle: 'shake' } }, pop: ['red', 'Flow broken: wrong name', 'Ask for all names at once: <code>certbot -d cafe.example -d www.cafe.example</code>.', 0, 'See the good one'] }
      ] },
      { tab: 'Missing middle', set: { mid: { vis: 0 }, l1: { vis: 0 }, l2: { vis: 0 } }, start: ['The server sends too little', 'It was given <code>cert.pem</code> instead of <code>fullchain.pem</code>, so the intermediate is missing.'], steps: [
        { t: 'Name and dates are fine', p: 'Two checks passed.', do: { glass: { x: 1.1, y: 1.1, z: -0.4, tag: 'name and dates: fine', tone: 'green' } } },
        { t: 'Who signed this?', p: 'The signer is not in the list of roots, and nobody sent its certificate. Many browsers can fetch it, simple programs such as <code>curl</code> cannot.', do: { glass: { x: -1.4, y: 1.2, z: -0.6, tag: 'chain: broken', tone: 'red' }, insp: { idle: 'shake' } }, pop: ['red', 'Flow broken: chain incomplete', 'Use <code>fullchain.pem</code>. Then the server sends both certificates.', 0, 'See the whole chain'] }
      ] }
    ]
  });
})();
