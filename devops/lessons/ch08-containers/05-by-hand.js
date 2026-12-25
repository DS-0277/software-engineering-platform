window.LESSONS.push({
  id: 'by-hand',
  title: 'Build a container by hand',
  summary: 'Join a file tree, namespaces and a control group in a small script, and run a container without Docker.',
  sections: [
    {
      heading: 'The recipe',
      html: `
<p>You now know all the ingredients. A container is:</p>
<ol><li>a <b>tree of files</b>, unpacked from an image, with an overlay on top</li><li><b>namespaces</b>, so that the process sees only its own room</li><li>a <b>control group</b>, so that it cannot take everything</li><li>a change of the <b>root folder</b>, so that <code>/</code> is the tree from step 1</li><li>a few <b>rights taken away</b>, see lesson 10.6</li></ol>
`
    },
    {
      heading: 'Change the root',
      html: `
<p><code>chroot FOLDER COMMAND</code> starts a command for which the folder is the root of everything. It is the oldest trick of all, from 1979. But a process with root rights can break out of it. Container tools therefore use <b>pivot_root</b>: the new tree takes the place of the old one, and the old one is removed from view completely.</p>
`
    },
    {
      heading: 'The whole thing as a script',
      html: `
<p></p>
`,
      examples: [
        { caption: 'A container tool in 20 lines', noRun: true, lang: 'bash', code: `#!/bin/bash
# usage: sudo ./run.sh COMMAND [ARGUMENTS]
set -e
IMG=/srv/images/harbour
BOX=/tmp/box-$$                                    # one folder per container
mkdir -p $BOX/top $BOX/work $BOX/all

# 1. files: the image below, a thin writable layer above
mount -t overlay overlay \\
  -o lowerdir=$IMG,upperdir=$BOX/top,workdir=$BOX/work $BOX/all

# 2. limits: put this script, and all its children, into a group
mkdir /sys/fs/cgroup/box-$$
echo 30M > /sys/fs/cgroup/box-$$/memory.max
echo $$ > /sys/fs/cgroup/box-$$/cgroup.procs

# 3. a private view, and a new root
unshare --pid --fork --mount --uts --net --ipc bash -c '
  hostname cabin
  cd "$0"; mkdir -p old
  pivot_root . old
  exec /bin/sh -c "mount -t proc proc /proc; umount -l /old; exec \\"\\$@\\"" sh "$@"
' $BOX/all "$@"` }
      ],
      tip: 'Read it once more and look for the word "container". It does not appear. The kernel does not know containers, only the ingredients.'
    }
  ],
  exercises: [
    {
      id: 'by-hand-1',
      title: 'One image, two containers',
      instructions: `<p>The image from above is in <code>/srv/images/harbour</code>. Give it a second life:</p>
<ol><li>Mount an overlay at <code>/srv/boxes/one/all</code>, with the image as the lower layer and <code>/srv/boxes/one/top</code> and <code>/srv/boxes/one/work</code> for writing.</li><li>Do the same for <code>/srv/boxes/two</code>.</li><li>In the first container (<code>sudo chroot /srv/boxes/one/all /bin/sh</code>), write <code>soup 7.50</code> into <code>/menu/today.txt</code>.</li></ol>
<p>The second container and the image must not notice anything.</p>`,
      kind: 'linux',
      setup: `mkdir -p /srv/images/harbour/bin /srv/images/harbour/proc /srv/images/harbour/etc /srv/images/harbour/menu
cp /bin/busybox /srv/images/harbour/bin/
/bin/busybox --install -s /srv/images/harbour/bin
echo "root:x:0:0:root:/:/bin/sh" > /srv/images/harbour/etc/passwd
echo "bun 3.20" > /srv/images/harbour/menu/today.txt`,
      goals: [
      { t: 'Both containers have their file tree', sh: 'mount | grep -q \'on /srv/boxes/one/all type overlay\' && mount | grep -q \'on /srv/boxes/two/all type overlay\'' },
      { t: 'The first one has the new menu', sh: 'grep -q \'soup 7.50\' /srv/boxes/one/all/menu/today.txt' },
      { t: 'The second one and the image still have the old one', sh: 'grep -q \'bun 3.20\' /srv/boxes/two/all/menu/today.txt && ! grep -q soup /srv/images/harbour/menu/today.txt' },
      { t: 'Both use the same image', sh: 'chroot /srv/boxes/two/all /bin/sh -c \'cat /menu/today.txt\' | grep -q bun' }
    ],
      hint: 'Use a loop: <code>for b in one two; do sudo mkdir -p /srv/boxes/$b/{top,work,all}; … done</code>.',
      solution: { run: `for b in one two; do
  sudo mkdir -p /srv/boxes/$b/top /srv/boxes/$b/work /srv/boxes/$b/all
  sudo mount -t overlay overlay -o lowerdir=/srv/images/harbour,upperdir=/srv/boxes/$b/top,workdir=/srv/boxes/$b/work /srv/boxes/$b/all
done
sudo chroot /srv/boxes/one/all /bin/sh -c 'echo "soup 7.50" > /menu/today.txt; cat /menu/today.txt'
sudo chroot /srv/boxes/two/all /bin/cat /menu/today.txt
sudo find /srv/boxes/one/top -type f` }
    }
  ],
  quiz: [
    { q: 'What does <code>pivot_root</code> do better than <code>chroot</code>?', options: ['It is faster', 'It removes the old tree from view, so that there is no way back', 'It needs no root rights', 'It copies the files'], answer: 1, explain: 'With <code>chroot</code>, the old tree is still there, only hidden, and root can climb back to it.' },
    { q: 'Which part of the script makes sure the image stays unchanged?', options: ['The control group', 'The host name', 'The overlay: changes go to the thin layer above', 'The new process list'], answer: 2, explain: 'That is why any number of containers can use one image at the same time.' },
    { q: 'How does the Linux kernel know that a process is a container?', options: ['By its name', 'By a special flag', 'It does not. It only knows namespaces, groups and mounts', 'By the Docker program'], answer: 2, explain: '"Container" is a name people gave to the combination.' }
  ],
  project:
  {
    id: 'by-hand-p',
    title: 'Your own container tool',
    instructions: `<p>Write the script <code>~/run.sh</code>. It starts any command in a container: <code>sudo ~/run.sh hostname</code> or <code>sudo ~/run.sh sh -c 'ps'</code>.</p>
<ul><li>The command sees the files of <code>/srv/images/harbour</code>, and changes do not reach the image.</li><li>Its host name is <code>cabin</code>, and it sees only its own processes.</li><li>Its memory is limited to 30 megabytes, with a control group whose name begins with <code>box</code>.</li></ul>
<p>Try to write it from memory first. The lesson above contains a complete script for comparison.</p>`,
    kind: 'linux',
    setup: `mkdir -p /srv/images/harbour/bin /srv/images/harbour/proc /srv/images/harbour/etc /srv/images/harbour/menu
cp /bin/busybox /srv/images/harbour/bin/
/bin/busybox --install -s /srv/images/harbour/bin
echo "root:x:0:0:root:/:/bin/sh" > /srv/images/harbour/etc/passwd
echo "bun 3.20" > /srv/images/harbour/menu/today.txt`,
    goals: [
    { t: 'The host name inside is cabin', sh: '[ "$(bash /home/learner/run.sh hostname | tail -1)" = cabin ]' },
    { t: 'The command sees only its own processes', sh: '[ "$(bash /home/learner/run.sh sh -c \'ps | wc -l\' | tail -1)" -le 4 ]' },
    { t: 'It sees the image, and cannot change it', sh: 'bash /home/learner/run.sh sh -c \'cat /menu/today.txt; echo x > /mark\' | grep -q bun && [ ! -e /srv/images/harbour/mark ]' },
    { t: 'It is in a control group with 30 megabytes', sh: 'bash /home/learner/run.sh sh -c \'cat /proc/self/cgroup\' | grep -q box && cat /sys/fs/cgroup/box*/memory.max | grep -q 31457280' }
  ],
    hint: 'Build it step by step: first only the overlay and <code>chroot</code>, then <code>unshare</code> around it, then the control group. A small mistake is easier to find that way.',
    solution: { run: `cat > ~/run.sh <<'END'
#!/bin/bash
set -e
IMG=/srv/images/harbour
BOX=/tmp/box-$$
mkdir -p $BOX/top $BOX/work $BOX/all
mount -t overlay overlay -o lowerdir=$IMG,upperdir=$BOX/top,workdir=$BOX/work $BOX/all
mkdir /sys/fs/cgroup/box-$$
echo 30M > /sys/fs/cgroup/box-$$/memory.max
echo $$ > /sys/fs/cgroup/box-$$/cgroup.procs
unshare --pid --fork --mount --uts --net --ipc bash -c '
  hostname cabin
  cd "$0"; mkdir -p old
  pivot_root . old
  exec /bin/sh -c "mount -t proc proc /proc; umount -l /old; exec \\"\\$@\\"" sh "$@"
' $BOX/all "$@"
END
chmod +x ~/run.sh
sudo ~/run.sh hostname
sudo ~/run.sh sh -c 'ps; ls /; cat /menu/today.txt'` }
  }
});
