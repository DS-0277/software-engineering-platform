/* Chapter 9: building Docker images. */
(function () {
  'use strict';
  HARBOUR.dials('which-layers-dials', {
    intro: 'The same API, two orders of the Dockerfile. The packages take 40 seconds, everything else hardly anything.',
    controls: [
      { id: 'order', label: 'Order of the lines', options: ['Code first', 'Package list first'], value: 'Code first' },
      { id: 'change', label: 'What has changed since the last build?', options: ['Nothing', 'A line in server.js', 'package.json', 'The base image'], value: 'A line in server.js' },
      { id: 'mount', label: 'Cache mount for npm', options: ['no', 'yes'], value: 'no' }
    ],
    run: function (v) {
      var good = v.order === 'Package list first', npm = v.mount === 'yes' ? 9 : 40;
      var S = good ? [['FROM node:24-slim', 3], ['COPY package*.json ./', 0.5], ['RUN npm ci', npm], ['COPY . .', 1]] : [['FROM node:24-slim', 3], ['COPY . .', 1], ['RUN npm ci', npm]];
      var from = { 'Nothing': 99, 'A line in server.js': good ? 3 : 1, 'package.json': 1, 'The base image': 0 }[v.change], sum = 0;
      var bars = S.map(function (s, i) { var again = i >= from, t = again ? s[1] : 0; sum += t; return ['<code>' + s[0] + '</code>', t, 40, again ? t + ' s' : 'from the cache', again && t > 20 ? 'bad' : again ? '' : 'good']; });
      return { bars: bars, sum: sum, slow: sum > 20, bad: sum > 20, text: from === 99 ? 'Everything comes from the cache. The build is done at once.' : 'The build takes ' + Math.round(sum) + ' seconds.', note: from === 99 ? 'Same lines, same files: nothing to do.' : 'At the first difference, the cache ends. Everything below is done again.' };
    },
    goals: [['Change a line of the code without installing the packages again', function (v, r) { return v.change === 'A line in server.js' && r.sum < 5; }], ['Change the package list and still stay below 15 seconds', function (v, r) { return v.change === 'package.json' && r.sum < 15; }], ['Find the change that even the best order cannot soften', function (v, r) { return v.change === 'The base image' && v.order === 'Package list first'; }]]
  });

  KT3D.lab('workshop-crate-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      mach: ['machine', { x: -4, z: -0.8, s: 0.85, tag: 'compiler', info: ['Build tools', 'Vite, TypeScript, compilers. Needed for building, not for running.'] }],
      tools: ['toolbox', { x: -2.4, z: -0.6, tag: 'test tools', info: ['Test tools', 'Linter, test runner, type checker.'] }],
      pk: ['t_box', { x: -3.6, z: 1.3, s: 0.9, tint: 'mustard', tag: '312 packages', info: ['The packages', 'Most of them only help while building.'] }],
      src: ['paper', { x: -2.1, y: 0.05, z: 1.4, s: 0.9, tag: 'source code' }],
      out: ['t_box', { x: -3.9, y: 0.7, z: 0.1, s: 0.7, tint: 'persimmon', vis: 0, tag: 'dist', info: ['The result', 'A few finished files for the browser.'] }],
      crate: ['open_crate', { x: 2.6, z: 0.6, s: 1.7, tag: 'the image', info: ['The image', 'Whatever is in here travels to every server.'] }],
      scale: ['gauge', { x: 4.7, z: -0.6, s: 0.8, tag: '0 MB', info: ['The scale', 'Size of the image.'] }],
      ngx: ['t_hut', { x: 2.3, y: 0.3, z: 0.5, s: 0.9, tint: 'teal', vis: 0, tag: 'nginx' }],
      thief: ['bot', { x: 0.6, z: 1.9, s: 0.7, vis: 0, tag: 'attacker', tone: 'red', info: ['An attacker', 'Uses whatever is lying around.'] }]
    },
    scenes: [
      { tab: 'One stage', start: ['Build and ship in one image', 'Everything happens in the same place.'], steps: [
        { t: 'Build', p: 'The workshop makes the finished pages.', do: { mach: { idle: 'shake' }, out: { vis: 1, x: -0.9, y: 0.1, z: 0.3, hop: 0.6 } } },
        { t: 'Pack everything', p: 'The compiler, the tools, the packages, the source: all of it comes along.', do: { mach: { x: 1.6, y: 0.4, z: -0.6, s: 0.6, idle: '', hop: 0.8 }, tools: { x: 3.4, y: 0.4, z: 0.2, hop: 0.8 }, pk: { x: 2.4, y: 0.4, z: 0.8, hop: 0.8 }, src: { x: 3.4, y: 0.9, z: 0.8, hop: 0.8 }, out: { x: 2.7, y: 1.0, z: 0.6, hop: 0.8 }, scale: { tag: '1,350 MB', tone: 'red', idle: 'shake' } } },
        { t: 'Heavy, and useful for others', p: 'Each new server waits for 1.35 GB. And whoever breaks in finds a complete workshop.', do: { thief: { vis: 1, idle: 'nod' } }, pop: ['red', 'Flow broken: the workshop is on board', 'The guests need only the finished pages. Let the rest stay at home.', 1, 'Build with two stages'] }
      ] },
      { tab: 'Two stages', start: ['The workshop stays on the dock', 'Stage 1 builds. Stage 2 is shipped.'], steps: [
        { t: 'Stage 1: build', p: 'The same work, with the same tools.', do: { mach: { idle: 'shake', tag: 'stage 1: build' }, out: { vis: 1, x: -0.9, y: 0.1, z: 0.3, hop: 0.6 } } },
        { t: 'Stage 2: a fresh start', p: 'A second `FROM`: a small web server, and nothing else.', do: { mach: { idle: '' }, ngx: { vis: 1, hop: 0.6 }, scale: { tag: '62 MB' } } },
        { t: 'COPY --from=build', p: 'Only the finished folder is lifted on board.', do: { out: { x: 3.2, y: 0.4, z: 0.6, hop: 1.4 }, scale: { tag: '64 MB', tone: 'green' }, crate: { idle: 'glow' } } },
        { t: 'Quick everywhere', p: 'A new server has it within two seconds, and an attacker finds nothing to work with.', do: { thief: { vis: 1, idle: 'shake', tag: 'nothing here' } } }
      ] }
    ]
  });

  KTINFO.sheet('base-images-info', { title: 'Base images compared', sub: 'The same Node.js program on five foundations.', c: 'lake', blocks: [
    { title: 'Size of the base', bars: [['node:24', 1120, 'megabytes, compilers included'], ['node:24-slim', 226, 'Debian without extras'], ['node:24-alpine', 162, 'its own small system'], ['distroless', 141, 'only the runtime']] },
    { title: 'What you get', head: ['', 'Good for', 'Watch out'], table: [
      ['Full Debian', 'Building, compiling', 'Many programs, many holes'],
      ['Slim', 'Most services', 'Tools such as curl are missing'],
      ['Alpine', 'Small tools, web servers', 'musl instead of glibc'],
      ['Distroless', 'Services on the internet', 'No shell for debugging'],
      ['scratch', 'One static file, Go or Rust', 'Not even certificates or time zones']
    ] },
    { title: 'Which one?', path: [
      ['Is it one static program, as with Go?', 'Distroless static', 'Two megabytes, plus your program.'],
      ['Does it use compiled packages, as in Python?', 'Slim', 'Finished packages for glibc fit.'],
      ['Is it open to the internet?', 'Distroless', 'Build on slim, ship without a shell.'],
      ['Not sure?', 'Slim', 'Small enough, and few surprises.']
    ] },
    { note: 'The numbers are typical values and change with every version. The order hardly ever does.' }
  ] });

  KT3D.lab('two-crates-3d', {
    set: 'bay', view: { pitch: 0.46 },
    actors: {
      reg: ['cabinet', { x: -3.6, z: -1.4, s: 0.7, tag: 'registry: api:1.5', info: ['The registry', 'One name, and behind it a list with one image for each processor.'] }],
      list: ['t_scroll', { x: -3.4, y: 2.3, z: -1, s: 0.8, vis: 0, tag: 'manifest list' }],
      a: ['t_box', { x: -4, y: 0.2, z: 0.2, s: 0.7, tint: 'lake', tag: 'amd64', info: ['The image for Intel and AMD', 'The same program, compiled for x86.'] }],
      m: ['t_box', { x: -2.6, y: 0.2, z: 0.2, s: 0.7, tint: 'persimmon', vis: 0, tag: 'arm64', info: ['The image for ARM', 'The same program, compiled for ARM.'] }],
      s1: ['server', { x: 2.2, z: -0.8, s: 0.9, tag: 'Intel server' }],
      s2: ['server', { x: 4.4, z: -0.8, s: 0.9, tag: 'ARM server' }],
      ann: ['ann', { x: -0.6, z: 1.8, s: 0.9, tag: 'docker pull api:1.5' }]
    },
    scenes: [
      { tab: 'With a list', set: { m: { vis: 1 }, list: { vis: 1 } }, start: ['One name, two crates', 'Built with --platform linux/amd64,linux/arm64.'], steps: [
        { t: 'Both ask for the same name', p: 'Each server says at the same time which processor it has.', do: { s1: { idle: 'nod' }, s2: { idle: 'nod' }, ann: { idle: 'nod' } } },
        { t: 'The list decides', p: 'The registry looks into the manifest list and names the right digest for each.', do: { s1: { idle: '' }, s2: { idle: '' }, list: { idle: 'glow' } } },
        { t: 'Each gets its own', p: 'The same name, two contents. Nobody had to think about it.', do: { a: { x: 2.2, z: 0.7, hop: 1.5 }, m: { x: 4.4, z: 0.7, hop: 1.5 }, s1: { idle: 'glow' }, s2: { idle: 'glow' } } }
      ] },
      { tab: 'Only one crate', start: ['Built on an old laptop', 'Only the image for amd64 is in the registry.'], steps: [
        { t: 'The Intel server is happy', p: 'Its crate is there.', do: { a: { x: 2.2, z: 0.7, hop: 1.5 }, s1: { idle: 'glow' } } },
        { t: 'The ARM server gets nothing that fits', p: 'Either the registry says "no matching manifest", or the wrong crate arrives.', do: { s2: { idle: 'shake', tone: 'red', tag: 'exec format error' } }, pop: ['red', 'Flow broken: wrong processor', 'The program speaks x86, the server ARM. Build for both and push the list.', 0, 'With a list'] }
      ] }
    ]
  });

  HARBOUR.pick('dockerfile-review', { items: [
    { title: 'the first line', lang: 'dockerfile', code: 'FROM node\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["node", "server.js"]', q: 'Which line makes the build of today different from the one of next month?', options: [['FROM node', 'It means node:latest. Next month that may be another main version.', true], ['WORKDIR /app', 'That is always the same folder.', false], ['CMD', 'It is fixed.', false]] },
    { title: 'the tidy one', lang: 'dockerfile', code: 'FROM debian:trixie-slim\nRUN apt-get update\nRUN apt-get install -y curl\nRUN rm -rf /var/lib/apt/lists/*', q: 'What does the last line save?', options: [['About 20 MB', 'The files are in the layer of the first RUN and stay there.', false], ['Nothing', 'Right: a later layer can only hide them. All three belong in one RUN.', true], ['Time while building', 'It even costs a little.', false]] },
    { title: 'the careful one', lang: 'dockerfile', code: 'FROM node:24-slim\nARG NPM_TOKEN\nRUN npm config set //npm.pkg.github.com/:_authToken=$NPM_TOKEN \\\n && npm ci \\\n && npm config delete //npm.pkg.github.com/:_authToken', q: 'The token is deleted in the same step. Is it safe?', options: [['Yes, nothing is left in the layer', 'Not in the files. But the value of an ARG is in the history of the image.', false], ['No, it is visible in docker history', 'A secret mount leaves no trace, neither in files nor in the history.', true], ['Only in private registries', 'Whoever can pull the image can read it there, too.', false]] },
    { title: 'the polite one', lang: 'dockerfile', code: 'FROM node:24-slim\nWORKDIR /app\nCOPY . .\nUSER node\nCMD npm run start', q: 'The program handles SIGTERM perfectly. Will it stop quickly?', options: [['Yes', 'The signal never arrives.', false], ['No, a shell is process 1', 'And npm is in between, too. Write CMD ["node", "server.js"].', true], ['Only with --init', 'Tini would pass the signal on to the shell, and that is where it ends.', false]] },
    { title: 'the healthy one', lang: 'dockerfile', code: 'FROM node:24-slim\nCOPY . /app\nHEALTHCHECK CMD curl -f http://localhost:3000/healthz\nCMD ["node", "/app/server.js"]', q: 'The program works, but docker ps says "unhealthy". Why?', options: [['The port is wrong', 'Port 3000 is right.', false], ['curl is not in the slim image', 'The check itself fails. Ask with node, or choose an image that contains curl.', true], ['The check runs too early', 'It would become healthy later.', false]] }
  ] });
})();
