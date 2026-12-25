window.LESSONS.push({
  id: 'docker-stack',
  title: 'Docker, containerd, runc and OCI',
  summary: 'Who does what when you type docker run, which parts can be exchanged, and what Podman does differently.',
  sections: [
    {
      heading: 'A chain of command',
      html: `
<p>Your script from the last lesson is, in small, what <b>runc</b> does. Around it there is a chain of programs, each with one job:</p>
<div class="tbl"><table><tr><th>Part</th><th>Its job</th></tr><tr><td><code>docker</code></td><td>The command. It only sends requests</td></tr><tr><td><code>dockerd</code></td><td>The server: networks, volumes, building images, the API</td></tr><tr><td><code>containerd</code></td><td>Fetches images, keeps track of running containers</td></tr><tr><td><code>containerd-shim</code></td><td>Stays beside each container, so that the others may restart</td></tr><tr><td><code>runc</code></td><td>Sets up namespaces, groups and the root folder, starts the process, and leaves</td></tr></table></div>
`
    },
    {
      heading: 'OCI: the agreement behind it',
      html: `
<p>The <b>Open Container Initiative</b> wrote down three standards, so that parts of different makers fit together:</p>
<ul><li>the <b>image</b> format: layers, a configuration, a manifest</li><li>the <b>runtime</b>: what a program such as runc has to do</li><li>the <b>distribution</b>: how to talk to a registry</li></ul>
<p>That is why an image built with Docker runs in Kubernetes, in Podman and in every cloud. "Docker image" really means "OCI image".</p>
`
    },
    {
      heading: 'Podman and the others',
      html: `
<p><b>Podman</b> has almost the same commands (<code>alias docker=podman</code> works for most things), but no server in the background: each container is a child of the command that started it. It works without root rights from the start. Red Hat's systems bring it along.</p>
<p><b>Kubernetes</b> does not use Docker either. It talks directly to containerd or CRI-O. Images from Docker work there all the same, because of OCI.</p>
`
    },
    {
      heading: 'What the shim is good for',
      html: `
<p>If <code>dockerd</code> had to be the parent of every container, updating Docker would stop all of them. The small shim holds the container's outputs and remembers its exit code. With the setting <code>"live-restore": true</code>, containers go on running while Docker is being updated.</p>
`,
      tip: 'Who may talk to <code>dockerd</code>, that is, to <code>/var/run/docker.sock</code>, is as powerful as root on the machine. Think twice before you give that socket to a container.'
    }
  ],
  exercises: [
    {
      id: 'docker-stack-1',
      title: 'Whose job is it?',
      instructions: `<p>Match each job with the part that does it.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['docker', 'dockerd', 'containerd', 'runc'],
      items: [
      { text: 'Read the command line and send a request', bucket: 'docker', why: 'It could also be a program on another computer.' },
      { text: 'Create the network bridge and the volume', bucket: 'dockerd', why: 'Everything around the container.' },
      { text: 'Answer the Docker API at /var/run/docker.sock', bucket: 'dockerd', why: 'That is what tools such as Compose talk to.' },
      { text: 'Fetch missing layers from the registry', bucket: 'containerd', why: 'It also keeps them on the disk.' },
      { text: 'Keep the list of running containers', bucket: 'containerd', why: 'Kubernetes asks it directly, without dockerd.' },
      { text: 'Create the namespaces and the control group', bucket: 'runc', why: 'Like your script.' },
      { text: 'Start the process, then leave', bucket: 'runc', why: 'It is not running while the container runs.' }
    ]
    },
    {
      id: 'docker-stack-2',
      title: 'Follow the chain',
      instructions: `<p>A container <code>web</code> is running. Look behind the curtain and write what you find into <code>chain.txt</code>:</p>
<ul><li><code>pid:</code> the process number of the container's main process <b>on the machine</b></li><li><code>parent:</code> the number of its parent, the shim</li><li><code>runtime:</code> the name of the low-level runtime</li></ul>`,
      kind: 'ops',
      open: ["chain.txt"],
      boards: ["docker"],
      world: function () { return {docker: {}, files: { 'chain.txt': 'pid: \nparent: \nruntime: \n' }}; },
      run: `docker run -d --name web nginx:1.31`,
      goals: [
      { t: 'The process number is right', f: function (w, h) { return (new RegExp('^pid: *' + h.sh("docker inspect web --format '{{.State.Pid}}'").out.trim() + '\\s*$', 'm').test(h.file('chain.txt'))); } },
      { t: 'The parent is right', f: function (w, h) { return (new RegExp('^parent: *' + (h.sh("docker inspect web --format '{{.State.Pid}}'").out.trim() - 21) + '\\s*$', 'm').test(h.file('chain.txt'))); } },
      { t: 'The runtime is right', f: function (w, h) { return (/^runtime: *(io\.containerd\.)?runc/m.test(h.file('chain.txt'))); } }
    ],
      done: 'The container\'s main process is an ordinary process of the machine, and its parent is the shim, not Docker.',
      hint: '<code>docker top web</code> shows the process as the machine sees it, with PID and PPID. <code>ps</code> on the machine shows the same, and <code>docker info</code> names the runtime.',
      solution: { run: `ps
docker top web
docker info
docker inspect web --format '{{.State.Pid}} {{.HostConfig.Runtime}}'
echo "pid: $(docker inspect web --format '{{.State.Pid}}')" > chain.txt
echo "parent: $(ps | grep 'nginx -g' | awk '{print $2}')" >> chain.txt
echo "runtime: runc" >> chain.txt
cat chain.txt` }
    }
  ],
  quiz: [
    { q: 'Which program is still running beside a container after it has started?', options: ['runc', 'The docker command', 'The shim', 'The registry'], answer: 2, explain: 'runc sets everything up and leaves. The shim stays and keeps the outputs and the exit code.' },
    { q: 'Why does an image built with Docker also run in Kubernetes?', options: ['Kubernetes contains Docker', 'Both keep to the OCI standard for images', 'It is converted beforehand', 'It does not'], answer: 1, explain: 'The format belongs to nobody, and that is its strength.' },
    { q: 'What is the main difference between Podman and Docker?', options: ['Podman cannot build images', 'Podman uses virtual machines', 'Podman has no central server and works without root rights from the start', 'Podman is only for Kubernetes'], answer: 2, explain: 'The commands are almost the same.' }
  ],
  project:
  {
    id: 'docker-stack-p',
    title: 'Explain it to the kitchen',
    instructions: `<p>Kim, the café's cook, asks: "Everybody talks about containers. What is that, and why do we pay for it?" Write an answer without technical words, and below it one for a new developer.</p>`,
    kind: 'decision',
    prompts: [{ label: 'For Kim, at most five sentences', placeholder: 'A picture from everyday life helps', rows: 4 }, { label: 'For the new developer, at most six sentences', placeholder: 'The three ingredients of the kernel', rows: 4 }, { label: 'One thing a container is not', placeholder: 'Clears up a common mistake', rows: 4 }],
    checklist: ['Kim\'s version contains no abbreviation', 'The developer\'s version names namespaces, control groups and layers', 'It becomes clear that no second operating system is running'],
    model: `<p><b>For Kim:</b> Think of the boxes we get our vegetables in. Whatever is inside, they all fit on the same lorry and the same shelf. We pack our programs in such boxes, with everything they need. So they run the same on every computer, and one program cannot spill onto the other.</p>
<p><b>For the developer:</b> A container is an ordinary Linux process. Namespaces give it a private view of processes, network and files. A control group limits its memory and CPU. Its files come from an image, read-only layers with one thin writable layer on top. Docker sets that up through containerd and runc, and the image format is an open standard.</p>
<p><b>What it is not:</b> a small virtual machine. There is no second kernel, so a container cannot protect you from a hole in the server's kernel.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
