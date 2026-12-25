/* Chapter 10: running Docker containers. */
(function () {
  'use strict';
  KT3D.lab('warehouse-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      old: ['t_container', { x: -1.2, z: 0.2, s: 1.3, tint: 'lake', tag: 'db, postgres 18.0', info: ['The container', 'Can be replaced at any time.'] }],
      neu: ['t_container', { x: -5, z: 2, s: 1.3, tint: 'teal', vis: 0, tag: 'db, postgres 18.1', info: ['The new container', 'From a newer image.'] }],
      data: ['t_barrel', { x: -1.2, y: 1.05, z: 0.2, s: 0.8, tint: 'mustard', tag: 'orders', info: ['The data', 'Everything the guests have ever ordered.'] }],
      ware: ['cabinet', { x: 3.4, z: -0.9, s: 0.8, vis: 0, tag: 'volume cafe-data', info: ['The volume', 'Belongs to Docker, not to a container. It stays until somebody deletes it.'] }],
      br: ['t_bridge', { x: 1.2, y: 0.25, z: -0.2, s: 0.9, vis: 0 }],
      bin: ['t_bin', { x: -4.6, z: 0.2, s: 1.2, tag: 'docker rm' }],
      kim: ['cleo', { x: 1.2, z: 2, ry: -0.3, tag: 'Kim' }]
    },
    scenes: [
      { tab: 'Without a volume', start: ['The database writes into its own layer', 'It works for months.'], steps: [
        { t: 'A new version', p: 'The update starts a new container and removes the old one.', do: { neu: { vis: 1, x: 1.4, z: 0.2, hop: 0.5 } } },
        { t: 'docker rm db', p: 'The old container disappears, together with its writable layer.', do: { old: { x: -4.6, z: 0.2, s: 0.3 }, data: { x: -4.6, y: 0.4, z: 0.2, s: 0.4 } } },
        { t: 'Where are the orders?', p: 'The new database is empty.', do: { old: { vis: 0 }, data: { vis: 0 }, kim: { idle: 'shake', tag: 'my orders!', tone: 'red' } }, pop: ['red', 'Flow broken: the data is gone', 'What must survive does not belong in the container.', 1, 'With a volume'] }
      ] },
      { tab: 'With a volume', set: { ware: { vis: 1 }, br: { vis: 1 }, data: { x: 3.4, y: 0.9, z: 0, s: 0.7 } }, start: ['The data lies outside', '-v cafe-data:/var/lib/postgresql'], steps: [
        { t: 'The update', p: 'The old container is removed. The volume is not touched.', do: { old: { x: -4.6, z: 0.2, s: 0.3 }, ware: { idle: 'glow' } } },
        { t: 'The new one takes over', p: 'It is connected to the same volume.', do: { old: { vis: 0 }, neu: { vis: 1, x: -1.2, z: 0.2, hop: 0.5 }, br: { idle: 'glow' } } },
        { t: 'Everything is there', p: 'For the guests, nothing has changed.', do: { data: { idle: 'glow' }, kim: { idle: 'nod' } } }
      ] },
      { tab: 'The wrong name', set: { ware: { vis: 1 }, br: { vis: 1 }, data: { x: 3.4, y: 0.9, z: 0, s: 0.7 } }, start: ['Almost right', 'Somebody types cafe_data instead of cafe-data.'], steps: [
        { t: 'Docker does not complain', p: 'A volume that does not exist is simply created, empty.', do: { old: { vis: 0 }, br: { vis: 0 }, neu: { vis: 1, x: -1.2, z: 0.2, hop: 0.5, tag: 'db with cafe_data' } } },
        { t: 'It looks like a loss', p: 'But the old volume is still there. Do not clean up now, look at docker volume ls.', do: { kim: { idle: 'shake' }, data: { idle: 'glow' }, ware: { idle: 'glow' } }, pop: ['amber', 'Nothing is lost yet', 'Start the container with the right name, and the orders are back.', 1, 'With the right volume'] }
      ] }
    ]
  });

  KT3D.lab('footbridges-3d', {
    set: 'bay', view: { pitch: 0.5 },
    actors: {
      guest: ['t_boat', { x: -5, z: 1.4, s: 0.7, tint: 'persimmon', ry: 1.57, tag: 'a guest', info: ['A guest', 'Comes from outside, over a published port.'] }],
      web: ['t_raft', { x: -2.6, z: 0.6, s: 0.75, tint: 'mustard', tag: 'web', info: ['web', 'Port 8080 is published.'] }], hw: ['t_hut', { x: -2.6, y: 0.2, z: 0.4, s: 1, tint: 'mustard' }],
      api: ['t_raft', { x: 0.6, z: -0.2, s: 0.75, tint: 'teal', tag: 'api', info: ['api', 'Has no published port. The neighbours reach it by name.'] }], ha: ['t_hut', { x: 0.6, y: 0.2, z: -0.4, s: 1, tint: 'teal' }],
      db: ['t_raft', { x: 3.8, z: -1, s: 0.75, tint: 'plum', tag: 'db', info: ['db', 'The database. Nobody from outside should get here.'] }], hd: ['t_barrel', { x: 3.8, y: 0.2, z: -1.1, s: 0.9, tint: 'plum' }],
      b1: ['t_bridge', { x: -1, y: 0.15, z: 0.25, s: 0.8, ry: 0.24, vis: 0, tag: 'network front' }], b2: ['t_bridge', { x: 2.2, y: 0.15, z: -0.6, s: 0.8, ry: 0.24, vis: 0, tag: 'network back' }],
      port: ['t_flag', { x: -3.6, y: 0.1, z: 1, s: 0.6, vis: 0, tag: '-p 8080:8080' }], hole: ['t_flag', { x: 4.6, y: 0.1, z: -0.4, s: 0.6, vis: 0, tag: '-p 5432:5432', tone: 'red' }],
      thief: ['t_boat', { x: 5, z: 2.4, s: 0.7, ry: -1.2, vis: 0, tint: 'dark', tag: 'a stranger', tone: 'red' }]
    },
    scenes: [
      { tab: 'Names and bridges', start: ['Three rafts, no bridge', 'Each container has its own address, but nobody knows the others.'], steps: [
        { t: 'A network of your own', p: 'docker network create front: web and api are now neighbours and know each other by name.', do: { b1: { vis: 1, hop: 0.3 }, web: { idle: 'glow' }, api: { idle: 'glow' } } },
        { t: 'A second one', p: 'api and db share the network back. For web, the database does not exist.', do: { web: { idle: '' }, b2: { vis: 1, hop: 0.3 }, db: { idle: 'glow' } } },
        { t: 'A port to the outside', p: 'Only web gets a published port. The guest comes in there, and nowhere else.', do: { api: { idle: '' }, db: { idle: '' }, port: { vis: 1 }, guest: { x: -4.1, z: 0.9 } } }
      ] },
      { tab: 'localhost', set: { b1: { vis: 1 }, b2: { vis: 1 } }, start: ['The classic mistake', 'In the API stands DATABASE_URL=postgres://…@localhost'], steps: [
        { t: 'It asks itself', p: 'In a container, localhost is the container itself. There is no database on this raft.', do: { api: { idle: 'shake', tone: 'red', tag: 'ECONNREFUSED 127.0.0.1:5432' } }, pop: ['red', 'Flow broken: nobody at home', 'Use the name of the neighbour: @db instead of @localhost.', 0, 'Back'] },
        { t: 'The name helps', p: 'With @db, Docker\'s name server gives the right address, today and after every restart.', do: { api: { idle: 'glow', tone: '', tag: 'api' }, db: { idle: 'glow' } } }
      ] },
      { tab: 'An open database', set: { b1: { vis: 1 }, b2: { vis: 1 }, port: { vis: 1 }, guest: { x: -4.1, z: 0.9 } }, start: ['It is only for a quick test', 'Somebody publishes the port of the database.'], steps: [
        { t: '-p 5432:5432', p: 'Without an address in front, the port is open to everybody who reaches the server. Docker\'s rule even comes before the one of ufw.', do: { hole: { vis: 1 } } },
        { t: 'It takes a few minutes', p: 'Programs search the whole internet for open databases, day and night.', do: { thief: { vis: 1, x: 4.4, z: 0.6 }, db: { idle: 'shake', tone: 'red' } }, pop: ['red', 'Flow broken: open to the world', 'No -p for the database. For your own computer: -p 127.0.0.1:5432:5432.', 0, 'The right way'] }
      ] }
    ]
  });

  HARBOUR.dials('lock-down-dials', {
    intro: 'An attacker can run commands in the café\'s API container. What can they do with that?',
    controls: [
      { id: 'user', label: 'User', options: ['root', 'node'], value: 'root' },
      { id: 'caps', label: 'Capabilities', options: ['privileged', 'Docker default', 'none'], value: 'Docker default' },
      { id: 'fs', label: 'File system', options: ['writable', 'read-only'], value: 'writable' },
      { id: 'sock', label: 'Docker socket', options: ['in the container', 'not there'], value: 'in the container' },
      { id: 'lim', label: 'Limits', options: ['none', 'memory and processes'], value: 'none' }
    ],
    run: function (v) {
      var P = [
        ['Take over the whole server', v.sock === 'in the container' || v.caps === 'privileged', v.sock === 'in the container' ? 'Starts a new container with the server\'s disk in it.' : 'Loads a part of the kernel or mounts the disk.', 'No way out of the room.'],
        ['Install tools', v.user === 'root' && v.fs === 'writable', 'As root, simply with apt.', v.fs === 'read-only' ? 'Nothing can be written.' : 'Not without root.'],
        ['Change the program', v.fs === 'writable' && v.user === 'root', 'Every guest now gets a changed page.', v.fs === 'read-only' ? 'The files are read-only.' : 'The files belong to somebody else.'],
        ['Listen in on the network', v.user === 'root' && v.caps !== 'none', 'Raw network packets are allowed by default for root.', 'The capability for it is missing.'],
        ['Paralyse the neighbours', v.lim === 'none', 'Uses all the memory and starts endless processes.', 'Stops at its own limit.'],
        ['Read what the program can read', true, 'Its settings, its access to the database.', '']
      ], n = P.filter(function (p) { return p[1]; }).length;
      return { cards: P.map(function (p) { return [p[0], p[1] ? p[2] : p[3], p[1] ? 'bad' : 'good']; }), text: n > 1 ? n + ' of 6 plans work.' : 'Only the last plan still works.', bad: n > 1, n: n, note: n === 1 ? 'That one always remains. So give every service its own access, with as few rights as possible.' : '' };
    },
    goals: [['Close the way to the server', function (v, r) { return v.sock === 'not there' && v.caps !== 'privileged'; }], ['Leave the attacker only one plan', function (v, r) { return r.n === 1; }]]
  });

  HARBOUR.steps('first-look-steps', { tabs: [
    { tab: 'All is well', intro: 'A guest opens the menu. Every arrow is a place where it can break.', cols: ['Browser', 'Server port', 'Container', 'Program', 'Database'], steps: [
      [0, 1, 'localhost:3000', 'Is the port published? docker ps shows it in the column PORTS.'],
      [1, 2, 'to port 3000 inside', 'Is the number after the colon the one the program listens on?'],
      [2, 3, 'to the process', 'Does it run, and does it listen on 0.0.0.0?'],
      [3, 4, 'db:5432', 'Does it know the name? Do both share a network?'],
      [4, 3, 'three rows', 'Is the password right?'],
      [3, 0, '200, the menu', 'Everything worked.']
    ] },
    { tab: 'Connection refused', intro: 'Something answers, but nobody is listening there.', cols: ['Browser', 'Server port', 'Container', 'Program'], steps: [
      [0, 1, 'localhost:3000', 'The port is published.'],
      [1, 2, 'to port 80 inside', 'The number after the colon is wrong, or the program is not running.', 'bad'],
      [2, 0, 'connection reset', 'Look at docker ps -a and docker logs.', 'bad']
    ] },
    { tab: 'Only on 127.0.0.1', intro: 'The program works, but only for itself.', cols: ['Browser', 'Server port', 'Container', 'Program'], steps: [
      [0, 1, 'localhost:3000', 'Published.'],
      [1, 2, 'to port 3000 inside', 'The number is right.'],
      [2, 3, 'not accepted', 'The program listens on 127.0.0.1, so only the container itself can reach it. It must be 0.0.0.0.', 'bad']
    ] },
    { tab: 'Name not found', intro: 'The API is fine, but it cannot find its neighbour.', cols: ['Browser', 'Container', 'Program', 'Name server'], steps: [
      [0, 1, 'GET /menu', 'Arrives.'], [1, 2, 'to the process', 'Is running.'],
      [2, 3, 'where is db?', 'The question goes to 127.0.0.11, Docker\'s own name server.'],
      [3, 2, 'ENOTFOUND', 'No container of this name in a shared network.', 'bad'],
      [2, 0, '500', 'The log says why.', 'bad']
    ] }
  ] });
})();
