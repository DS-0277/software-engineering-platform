/* Chapter 8: how containers really work. */
(function () {
  'use strict';
  KT3D.lab('houses-cabins-3d', {
    set: 'dock', view: { pitch: 0.4 },
    actors: {
      base: ['plinth', { x: 0, z: -0.2, s: 1.2, sx: 5.6, sz: 1.9, y: -0.62, tint: 'oak', tag: 'the kernel of the server', info: ['The kernel', 'The core of the operating system. It talks to the hardware and starts every process.'] }],
      h1: ['house', { x: -3.6, y: 0.2, z: -0.4, vis: 0, tag: 'website', info: ['A virtual machine', 'A whole computer of its own, with its own kernel.'] }],
      h2: ['house', { x: -1.2, y: 0.2, z: -0.4, vis: 0, tag: 'api' }], h3: ['house', { x: 1.2, y: 0.2, z: -0.4, vis: 0, tag: 'worker' }], h4: ['house', { x: 3.6, y: 0.2, z: -0.4, vis: 0, tag: 'database' }],
      k1: ['t_seal', { x: -3.6, y: 0.35, z: 0.75, vis: 0, tag: 'own kernel', tint: 'mustard' }], k2: ['t_seal', { x: -1.2, y: 0.35, z: 0.75, vis: 0, tint: 'mustard' }], k3: ['t_seal', { x: 1.2, y: 0.35, z: 0.75, vis: 0, tint: 'mustard' }], k4: ['t_seal', { x: 3.6, y: 0.35, z: 0.75, vis: 0, tint: 'mustard' }],
      c1: ['t_container', { x: -3.6, y: 0.2, z: -0.4, vis: 0, tint: 'persimmon', tag: 'website', info: ['A container', 'A process with a private view and a limit. It brings its own files, not its own kernel.'] }],
      c2: ['t_container', { x: -1.2, y: 0.2, z: -0.4, vis: 0, tint: 'teal', tag: 'api' }], c3: ['t_container', { x: 1.2, y: 0.2, z: -0.4, vis: 0, tint: 'mustard', tag: 'worker' }], c4: ['t_container', { x: 3.6, y: 0.2, z: -0.4, vis: 0, tint: 'plum', tag: 'database' }],
      c5: ['t_container', { x: -2.4, y: 1.0, z: -0.4, vis: 0, tint: 'teal', tag: 'api 2' }], c6: ['t_container', { x: 0, y: 1.0, z: -0.4, vis: 0, tint: 'teal', tag: 'api 3' }],
      thief: ['bot', { x: -4.6, z: 2.2, s: 0.75, vis: 0, tag: 'attacker', tone: 'red', info: ['An attacker', 'Has already got into one of the programs.'] }],
      clk: ['clock', { x: 4.7, y: 0.1, z: 2, s: 0.8, tag: 'start time', info: ['Start time', 'How long until the program answers.'] }]
    },
    scenes: [
      { tab: 'Virtual machines', start: ['One strong server', 'Four programs want to move in.'], steps: [
        { t: 'Build four houses', p: 'Each has its own foundation, kitchen and heating: a complete operating system.', do: { h1: { vis: 1, hop: 0.4 }, h2: { vis: 1, hop: 0.4 }, h3: { vis: 1, hop: 0.4 }, h4: { vis: 1, hop: 0.4 } } },
        { t: 'Four kernels', p: 'Each house starts its own kernel. That takes time, and every one of them needs memory for itself.', do: { k1: { vis: 1 }, k2: { vis: 1 }, k3: { vis: 1 }, k4: { vis: 1 }, clk: { idle: 'spin', tag: '40 seconds' } } },
        { t: 'Strong walls', p: 'The attacker sits in the website, and does not get any further: next door is another kernel.', do: { clk: { idle: '' }, thief: { vis: 1, x: -4.8, z: 1.2 }, h1: { idle: 'shake', tone: 'red' } } }
      ] },
      { tab: 'Containers', start: ['The same server', 'The same four programs.'], steps: [
        { t: 'Put up four cabins', p: 'They stand on the common foundation. Nothing has to start up except the program itself.', do: { c1: { vis: 1, hop: 0.4 }, c2: { vis: 1, hop: 0.4 }, c3: { vis: 1, hop: 0.4 }, c4: { vis: 1, hop: 0.4 }, clk: { tag: '0.3 seconds' } } },
        { t: 'Light and many', p: 'There is room for many more. One more copy of the API takes a moment and a few megabytes.', do: { c5: { vis: 1, hop: 0.4 }, c6: { vis: 1, hop: 0.4 } } },
        { t: 'A crack in the foundation', p: 'If the attacker finds a hole in the common kernel, all cabins are open.', do: { thief: { vis: 1, x: -2.4, z: 1.7 }, base: { idle: 'shake', tone: 'red' }, c1: { tone: 'red' }, c2: { tone: 'red' }, c3: { tone: 'red' }, c4: { tone: 'red' } }, pop: ['red', 'Flow broken: one kernel for all', 'Keep the kernel up to date, take rights away from containers, and put strangers into a VM of their own.', 1, 'Back'] }
      ] },
      { tab: 'Both', start: ['How the cloud does it', 'Containers inside a virtual machine.'], steps: [
        { t: 'One house per customer', p: 'The cloud separates its customers with virtual machines.', do: { h1: { vis: 1, x: -4.3, tag: 'your VM' }, h4: { vis: 1, tag: 'another customer', x: 4.2 }, k1: { vis: 1, x: -4.3 }, k4: { vis: 1, x: 4.2 } } },
        { t: 'Your cabins inside', p: 'In your VM, you separate your own programs with containers.', do: { c1: { vis: 1, x: -2.2, s: 0.8 }, c2: { vis: 1, x: -0.6, s: 0.8 }, c3: { vis: 1, x: 1.0, s: 0.8 } } }
      ] }
    ]
  });

  KT3D.lab('glass-layers-3d', {
    set: 'watchroom', view: { pitch: 0.34 },
    actors: {
      l1: ['t_pane', { x: 0, y: 0.5, z: 0, s: 2.3, tint: 'lake', tag: 'layer 1: Debian', info: ['Layer 1', 'The base image: programs and libraries. Read-only.'] }],
      l2: ['t_pane', { x: 0, y: 1.15, z: 0, s: 2.3, tint: 'moss', tag: 'layer 2: npm ci', info: ['Layer 2', 'The packages. Read-only.'] }],
      l3: ['t_pane', { x: 0, y: 1.8, z: 0, s: 2.3, tint: 'mustard', tag: 'layer 3: your code', info: ['Layer 3', 'Copied into the image last. Read-only.'] }],
      top: ['t_pane', { x: 0, y: 2.45, z: 0, s: 2.3, tint: 'rose', tag: 'the container', info: ['The writable layer', 'Belongs to one container, and disappears with it.'] }],
      f: ['paper', { x: -0.7, y: 1.9, z: 0.2, s: 0.6, tint: 'linen', tag: 'menu.js', info: ['A file of the image', 'It lies in layer 3.'] }],
      g: ['paper', { x: -0.7, y: 1.9, z: 0.2, s: 0.6, tint: 'linen', vis: 0, tag: 'menu.js, changed' }],
      old: ['paper', { x: 0.8, y: 1.25, z: 0.2, s: 0.6, tint: 'linen', tag: 'id_rsa', info: ['A secret key', 'Somebody copied it into layer 2.'] }],
      mark: ['t_ring', { x: 0.8, y: 2.55, z: 0.2, s: 0.7, vis: 0, tag: 'whiteout: id_rsa', tint: 'persimmon', info: ['A whiteout', 'A marker: pretend this file is not there.'] }],
      ann: ['ann', { x: -4.1, z: 0.8, ry: 0.7, s: 1.1, tag: 'you, looking from above' }],
      thief: ['bot', { x: 4.3, z: 0.8, s: 0.8, ry: -0.7, vis: 0, tag: 'has the image', tone: 'red' }]
    },
    scenes: [
      { tab: 'Change a file', start: ['Four sheets of glass', 'From above, you see one tree of files.'], steps: [
        { t: 'Read', p: 'The search goes from top to bottom. The first layer with the file wins: here layer 3.', do: { f: { idle: 'glow' }, l3: { idle: 'glow' } } },
        { t: 'Change', p: 'Layer 3 is read-only. So the file is first copied to the top, and changed there.', do: { l3: { idle: '' }, f: { idle: '' }, g: { vis: 1, y: 2.55, hop: 0.3, tint: 'rose' } } },
        { t: 'Read again', p: 'Now the changed copy is found first. The original below is untouched, and other containers still see it.', do: { g: { idle: 'glow' }, top: { idle: 'glow' } } }
      ] },
      { tab: 'Delete a file', start: ['A key in the image', 'It got into layer 2 by mistake.'], steps: [
        { t: 'Delete it', p: 'The lower layer cannot be changed. The top one gets a marker: not there.', do: { mark: { vis: 1, hop: 0.3 } } },
        { t: 'From above, all is well', p: '`ls` no longer shows the key.', do: { old: { tag: 'hidden' }, ann: { idle: 'nod' } } },
        { t: 'From the side, it is not', p: 'Whoever has the image can take the layers apart.', do: { thief: { vis: 1, idle: 'nod' }, old: { tag: 'id_rsa', x: 2.6, hop: 0.5, tone: 'red' } }, pop: ['red', 'Flow broken: the key is still there', 'Deleting only hides. Replace the key, and give secrets to the build in a way that leaves no layer.', 0, 'Start again'] }
      ] },
      { tab: 'Remove the container', start: ['A container has worked for a while', 'It has written files.'], steps: [
        { t: 'It writes', p: 'An upload, a log, a small database: everything lands in the writable layer.', do: { g: { vis: 1, y: 2.55, tag: 'orders.db', hop: 0.3 } } },
        { t: 'docker rm', p: 'The layer disappears, and the files with it. The image stays.', do: { top: { vis: 0 }, g: { vis: 0 } }, pop: ['amber', 'All orders are gone', 'What must survive belongs in a volume, outside the layers.', 0, 'Start again'] }
      ] }
    ]
  });

  KT3D.lab('chain-command-3d', {
    set: 'dock', view: { pitch: 0.42 },
    actors: {
      you: ['ann', { x: -5, z: 1.2, ry: 0.9, tag: 'you', info: ['You', 'Type docker run.'] }],
      cli: ['laptop', { x: -3.9, z: 0, s: 0.9, tag: 'docker', info: ['The docker command', 'Turns your line into a request and sends it to dockerd.'] }],
      dd: ['desk', { x: -1.8, z: -0.6, s: 0.9, tag: 'dockerd', info: ['dockerd', 'The server of Docker: networks, volumes, builds, the API.'] }],
      cd: ['cubby', { x: 0.7, z: -0.8, s: 1.4, tag: 'containerd', info: ['containerd', 'Fetches images and looks after running containers.'] }],
      runc: ['ben', { x: 2.7, z: 1.5, ry: -0.4, vis: 0, tag: 'runc', info: ['runc', 'Builds the room, starts the process, and leaves.'] }],
      shim: ['bot', { x: 3.1, z: -1, s: 0.55, vis: 0, tag: 'shim', info: ['The shim', 'Stays beside the container, holds its outputs and remembers its exit code.'] }],
      box: ['t_container', { x: 4.5, z: 0, s: 1.1, vis: 0, tint: 'persimmon', tag: 'your process', info: ['The container', 'An ordinary process with a private view.'] }],
      msg: ['envelope', { x: -3.9, y: 1.2, z: 0.2, s: 0.8, vis: 0 }]
    },
    scenes: [
      { tab: 'docker run', start: ['One line', 'docker run -d nginx'], steps: [
        { t: 'A request', p: 'The command sends it to `/var/run/docker.sock`, and dockerd reads it.', do: { you: { idle: 'nod' }, msg: { vis: 1, x: -1.8, y: 1.3, z: -0.4, hop: 0.6 } } },
        { t: 'Prepare', p: 'dockerd creates the network and passes the job on to containerd. If the image is missing, containerd fetches it.', do: { you: { idle: '' }, msg: { x: 0.7, y: 1.7, z: -0.6, hop: 0.6 }, cd: { idle: 'glow' } } },
        { t: 'The craftsman comes', p: 'containerd starts a shim, and the shim calls runc.', do: { cd: { idle: '' }, msg: { vis: 0 }, shim: { vis: 1 }, runc: { vis: 1, idle: 'nod' } } },
        { t: 'Room, limits, start', p: 'runc creates namespaces and control groups, changes the root folder, and starts your process.', do: { box: { vis: 1, hop: 0.5 } } },
        { t: 'And leaves', p: 'runc is done. The shim stays, for as long as the container lives.', do: { runc: { vis: 0 }, shim: { idle: 'glow' } } }
      ] },
      { tab: 'Update Docker', set: { box: { vis: 1 }, shim: { vis: 1 } }, start: ['A container is running', 'Docker needs an update.'], steps: [
        { t: 'dockerd stops', p: 'With `live-restore`, that does not concern the container.', do: { dd: { idle: 'shake', tag: 'dockerd: restarting', tone: 'red' } } },
        { t: 'The guests notice nothing', p: 'The parent of the process is the shim, and the shim is still there.', do: { shim: { idle: 'glow' }, box: { idle: 'glow' } } },
        { t: 'Back again', p: 'The new dockerd asks who is running, and picks up the threads.', do: { dd: { idle: 'glow', tag: 'dockerd', tone: 'green' } } }
      ] },
      { tab: 'Podman', set: { dd: { vis: 0 }, cd: { vis: 0 } }, start: ['No server in the background', 'podman run nginx'], steps: [
        { t: 'Direct', p: 'The command does everything itself: fetch the image, call the runtime.', do: { cli: { tag: 'podman', idle: 'glow' }, runc: { vis: 1, idle: 'nod' } } },
        { t: 'As an ordinary user', p: 'Root in the container is only you outside. An outbreak leads nowhere special.', do: { box: { vis: 1, hop: 0.5, tag: 'your process, without root' }, runc: { vis: 0 }, shim: { vis: 1, tag: 'conmon' } } }
      ] },
      { tab: 'Kubernetes', set: { you: { vis: 0 }, cli: { vis: 0 }, dd: { vis: 0 } }, start: ['Kubernetes on a server', 'It does not need Docker at all.'], steps: [
        { t: 'The kubelet asks', p: 'It speaks directly with containerd, through an interface called CRI.', do: { cd: { idle: 'glow' }, msg: { vis: 1, x: 0.7, y: 1.7, z: -0.6 } } },
        { t: 'The same end of the chain', p: 'Shim, runc, process. Your image from Docker fits, because all keep to OCI.', do: { shim: { vis: 1 }, box: { vis: 1, hop: 0.5, tag: 'your process' } } }
      ] }
    ]
  });

  HARBOUR.dials('throttle-dials', {
    intro: 'The café\'s API needs 300 MB and, at lunchtime, 0.8 of a CPU for a moment. Once a day, a report wants 900 MB.',
    controls: [
      { id: 'cpu', label: 'CPU limit', options: ['0.2', '0.5', '1.0', 'none'], value: '0.5' },
      { id: 'mem', label: 'Memory limit', options: ['256 MB', '512 MB', '1024 MB', 'none'], value: '512 MB' },
      { id: 'day', label: 'What is happening?', options: ['Quiet morning', 'Lunchtime', 'Daily report', 'Memory leak'], value: 'Lunchtime' }
    ],
    run: function (v) {
      var need = { 'Quiet morning': [0.1, 300], Lunchtime: [0.8, 330], 'Daily report': [0.6, 900], 'Memory leak': [0.3, 4000] }[v.day];
      var c = v.cpu === 'none' ? 9 : +v.cpu, m = v.mem === 'none' ? 1e9 : parseInt(v.mem, 10), oom = need[1] > m, slow = need[0] / c, ms = Math.round(40 * Math.max(1, Math.pow(slow, 2))), leak = v.day === 'Memory leak';
      var out = { bars: [['CPU wanted', need[0], 1, need[0] + ' CPU', slow > 1 ? 'bad' : ''], ['CPU allowed', Math.min(c, 1), 1, v.cpu === 'none' ? 'everything' : v.cpu + ' CPU', ''], ['Memory wanted', Math.min(need[1], 1200), 1200, leak ? 'more and more' : need[1] + ' MB', oom ? 'bad' : ''], ['Memory allowed', Math.min(m, 1200), 1200, v.mem === 'none' ? 'everything' : v.mem, '']], cards: [] };
      out.cards.push(oom ? ['Memory', 'Killed. Exit code 137, all open requests are lost.', 'bad'] : leak ? ['Memory', 'No limit: the leak takes the memory of the neighbours, and then of the server.', 'bad'] : ['Memory', 'Enough.', 'good']);
      out.cards.push(oom ? ['CPU', 'No longer matters.', ''] : slow > 1 ? ['CPU', 'Throttled. An answer takes ' + ms + ' instead of 40 ms.', 'bad'] : ['CPU', 'Enough. An answer takes 40 ms.', 'good']);
      out.text = oom ? 'The program is ended, without a warning.' : leak ? 'Without a limit, one mistake becomes everybody\'s problem.' : slow > 1 ? 'It lives, but it is slow.' : 'All is well.'; out.bad = oom || leak || slow > 1; out.oom = oom; out.slow = !oom && slow > 1; out.leak = leak; return out;
    },
    goals: [['Make the API slow, but not dead', function (v, r) { return r.slow; }], ['Let the daily report survive', function (v, r) { return v.day === 'Daily report' && !r.oom && !r.slow; }], ['Stop a memory leak before it reaches the neighbours', function (v, r) { return r.leak && r.oom; }]]
  });
})();
