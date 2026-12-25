window.LESSONS.push({
  id: 'namespaces',
  title: 'Namespaces',
  summary: 'How the kernel gives a process its own view of processes, network, files, names and users.',
  sections: [
    {
      heading: 'A room with painted windows',
      html: `
<p>A <b>namespace</b> is a private view of one part of the system. The process inside believes it sees everything. In truth it sees only what belongs to its room.</p>
<div class="tbl"><table><tr><th>Namespace</th><th>What becomes private</th></tr><tr><td><b>pid</b></td><td>The list of processes. The first one inside is number 1</td></tr><tr><td><b>net</b></td><td>Network cards, addresses, ports, routes</td></tr><tr><td><b>mnt</b></td><td>The tree of files</td></tr><tr><td><b>uts</b></td><td>The name of the machine</td></tr><tr><td><b>ipc</b></td><td>Shared memory between processes</td></tr><tr><td><b>user</b></td><td>User numbers: root inside can be a nobody outside</td></tr><tr><td><b>cgroup</b></td><td>The view of the limits, see the next lesson</td></tr></table></div>
<p>There is no switch "make a container". A container is a process for which several of these namespaces were created. You can also take just one of them.</p>
`
    },
    {
      heading: 'Make a private room',
      html: `
<p>The command <code>unshare</code> starts a program in new namespaces. <code>lsns</code> lists the ones that exist, and <code>nsenter</code> steps into those of another process.</p>
`
    },
    {
      heading: 'Why process 1 is special',
      html: `
<p>In a pid namespace, the first process has the number 1, like the first process of a whole Linux system. Two rules come with it:</p>
<ul><li>When number 1 ends, the kernel <b>stops all others</b> in the room at once. That is why a container ends when its main program ends.</li><li>Number 1 has to <b>clean up</b> children that have ended, and it does not react to a signal such as TERM unless the program takes care of it. In lesson 9.5 this costs somebody ten seconds.</li></ul>
`
    },
    {
      heading: 'Root inside, nobody outside',
      html: `
<p>With a <b>user namespace</b>, a process can be root in its room, and an ordinary user on the server. If it breaks out, it can do very little. Podman works like this from the start, Docker offers it as "rootless mode", and Kubernetes has <code>hostUsers: false</code> for it.</p>
`,
      tip: '<code>sudo nsenter -t PID -n ss -tlnp</code> looks into the network of a container from outside, even if there are no tools in the container. The PID is the one on the server.'
    }
  ],
  exercises: [
    {
      id: 'namespaces-1',
      title: 'A room for the kitchen',
      instructions: `<p>Start a process that runs in the background in its own room:</p>
<ol><li>The command is <code>sleep 5000</code>.</li><li>It has its own <b>process list</b> and its own <b>host name</b>, which is <code>kitchen</code>.</li><li>The host name of the machine itself must stay as it is.</li></ol>`,
      kind: 'linux',
      goals: [
      { t: 'A process <code>sleep 5000</code> runs in a pid namespace of its own', sh: 'p=$(pgrep -f \'^sleep 5000\' | head -1); [ -n "$p" ] && [ "$(readlink /proc/$p/ns/pid)" != "$(readlink /proc/1/ns/pid)" ]' },
      { t: 'Its host name is kitchen', sh: 'p=$(pgrep -f \'^sleep 5000\' | head -1); [ -n "$p" ] && [ "$(nsenter -t $p -u hostname)" = kitchen ]' },
      { t: 'The machine has kept its name', sh: 'pgrep -f \'^sleep 5000\' >/dev/null && [ "$(hostname)" = harbour-1 ]' }
    ],
      hint: '<code>sudo unshare --pid --uts --fork --mount-proc sh -c \'hostname kitchen; exec sleep 5000\' &amp;</code> starts it in the background. Then <code>sudo lsns</code> shows the room.',
      solution: { run: `sudo unshare --pid --uts --fork --mount-proc sh -c 'hostname kitchen; exec sleep 5000' >/dev/null 2>&1 &
sleep 2
sudo lsns | grep sleep
hostname` }
    }
  ],
  quiz: [
    { q: 'What is a namespace?', options: ['A folder with a name', 'A private view of one part of the system for certain processes', 'A copy of the kernel', 'A limit for memory'], answer: 1, explain: 'It decides what a process sees. How much it may use is decided by control groups.' },
    { q: 'What happens when process 1 of a container ends?', options: ['Another process becomes number 1', 'Nothing', 'The kernel ends all other processes in the container too', 'The server restarts'], answer: 2, explain: 'That is why the main program must run in the foreground.' },
    { q: 'Two containers both listen on port 80. Why is there no conflict?', options: ['The kernel shares the port between them', 'Each has its own network namespace with its own ports', 'One of them waits', 'Port 80 is an exception'], answer: 1, explain: 'A conflict only appears when both are published on the same port of the server.' }
  ],
  project:
  {
    id: 'namespaces-p',
    title: 'Two rooms and a cable',
    instructions: `<p>Build by hand what Docker does for every container: two private networks, joined by a virtual cable.</p>
<ol><li>Create two network namespaces, <code>kitchen</code> and <code>guests</code>, with <code>ip netns add</code>.</li><li>Create a <b>veth pair</b>, a cable with two ends: <code>ip link add k0 type veth peer name g0</code>.</li><li>Put the end <code>k0</code> into <code>kitchen</code> and <code>g0</code> into <code>guests</code>.</li><li>Give them the addresses <code>10.0.0.1/24</code> and <code>10.0.0.2/24</code>, and switch both on.</li></ol>
<p>In the end, <code>kitchen</code> can reach <code>guests</code> with <code>ping</code>.</p>`,
    kind: 'linux',
    goals: [
    { t: 'The rooms exist', sh: 'ip netns list | grep -q kitchen && ip netns list | grep -q guests' },
    { t: 'Each room has its end of the cable and its address', sh: 'ip netns exec kitchen ip addr show k0 | grep -q \'10\\.0\\.0\\.1/24\' && ip netns exec guests ip addr show g0 | grep -q \'10\\.0\\.0\\.2/24\'' },
    { t: 'The kitchen reaches the guests', sh: 'ip netns exec kitchen ping -c 1 -W 2 10.0.0.2 >/dev/null' },
    { t: 'The machine itself has no such card', sh: 'ip netns list | grep -q guests && ! ip -o link | grep -q \'[kg]0@\'' }
  ],
    hint: '<code>sudo ip link set k0 netns kitchen</code>, then <code>sudo ip netns exec kitchen ip addr add 10.0.0.1/24 dev k0</code> and <code>… ip link set k0 up</code>.',
    solution: { run: `sudo ip netns add kitchen
sudo ip netns add guests
sudo ip link add k0 type veth peer name g0
sudo ip link set k0 netns kitchen
sudo ip link set g0 netns guests
sudo ip netns exec kitchen ip addr add 10.0.0.1/24 dev k0
sudo ip netns exec guests ip addr add 10.0.0.2/24 dev g0
sudo ip netns exec kitchen ip link set k0 up
sudo ip netns exec guests ip link set g0 up
sudo ip netns exec kitchen ping -c 2 10.0.0.2` }
  }
});
