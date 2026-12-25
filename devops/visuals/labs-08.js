/* Consoles inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.linuxLab('private-room-term', {
    text: `<ol><li><code>ps aux | wc -l</code> counts the processes of the machine.</li><li><code>sudo unshare --pid --fork --mount-proc bash</code> opens a shell in a room with its own process list.</li><li>In there, run <code>ps aux</code>. Two processes, and your shell is number 1.</li><li><code>exit</code>, then <code>sudo unshare --uts bash</code>, then <code>hostname kitchen; hostname</code>, then <code>exit</code> and <code>hostname</code> again.</li><li><code>sudo unshare --net ip addr</code> shows an empty network: one card, switched off.</li></ol>`,
    
  });

  OPSUI.linuxLab('hit-limit-term', {
    text: `<ol><li><code>sudo -i</code> makes you root, because only root may create groups.</li><li><code>mkdir /sys/fs/cgroup/box</code> and <code>ls /sys/fs/cgroup/box</code>: the files are there by themselves.</li><li><code>echo 20M &gt; /sys/fs/cgroup/box/memory.max</code></li><li><code>bash -c 'echo $$ &gt; /sys/fs/cgroup/box/cgroup.procs; tail /dev/zero'</code> puts a shell into the group and then eats memory.</li><li><code>cat /sys/fs/cgroup/box/memory.events</code> and <code>dmesg | tail -2</code> tell what happened.</li></ol>`,
    goals: [
      { t: 'The group <code>box</code> allows 20 megabytes', sh: '[ "$(cat /sys/fs/cgroup/box/memory.max)" = 20971520 ]' },
      { t: 'The kernel had to end a program in it', sh: '[ "$(awk \'/^oom_kill /{print $2}\' /sys/fs/cgroup/box/memory.events)" -ge 1 ]' }
    ],
    solution: { run: `sudo mkdir /sys/fs/cgroup/box
echo 20M | sudo tee /sys/fs/cgroup/box/memory.max
sudo bash -c 'echo $$ > /sys/fs/cgroup/box/cgroup.procs; tail /dev/zero'
cat /sys/fs/cgroup/box/memory.events` }
  });

  OPSUI.linuxLab('by-hand-term', {
    text: `<ol><li><code>ls /srv/images/harbour</code> and <code>ls /srv/images/harbour/bin | wc -l</code></li><li><code>sudo chroot /srv/images/harbour /bin/sh</code>, then <code>ls /</code> and <code>ps</code>. Your files are gone, but <code>ps</code> cannot show anything: there is no <code>/proc</code> yet. <code>exit</code>.</li><li><code>sudo unshare --pid --uts --net --mount --fork chroot /srv/images/harbour /bin/sh</code></li><li>Inside: <code>mount -t proc proc /proc</code>, then <code>ps</code>, <code>hostname cabin</code>, <code>ip addr</code>.</li><li>This is a container. <code>exit</code> ends it.</li></ol>`,
    setup: `mkdir -p /srv/images/harbour/bin /srv/images/harbour/proc /srv/images/harbour/etc /srv/images/harbour/menu
cp /bin/busybox /srv/images/harbour/bin/
/bin/busybox --install -s /srv/images/harbour/bin
echo "root:x:0:0:root:/:/bin/sh" > /srv/images/harbour/etc/passwd
echo "bun 3.20" > /srv/images/harbour/menu/today.txt`
  });
})();
