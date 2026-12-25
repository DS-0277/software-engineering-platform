/* Consoles inside the lessons of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  OPSUI.linuxLab('script-runner', {
    text: `<p>Write a script <code>~/hello.sh</code> that prints two lines: <code>Good morning from</code> followed by the name of the machine, and the number of files in <code>/etc/cafe</code>.</p>
<p>Use the editor <code>nano hello.sh</code> (save with Ctrl+O and Enter, leave with Ctrl+X), or write the file with <code>cat &gt; hello.sh</code>.</p>`,
    setup: `mkdir -p /etc/cafe; touch /etc/cafe/a.conf /etc/cafe/b.conf /etc/cafe/c.conf`,
    goals: [
      { t: 'It can be run', sh: '[ -x /home/learner/hello.sh ]' },
      { t: 'It greets with the machine\'s name', sh: '/home/learner/hello.sh | grep -q \'Good morning from harbour-1\'' },
      { t: 'It counts the files, also when their number changes', sh: 'touch /etc/cafe/d.conf; /home/learner/hello.sh | tail -1 | grep -qw 4; r=$?; rm /etc/cafe/d.conf; exit $r' }
    ],
    hint: '<code>$(command)</code> puts the output of a command into a text: <code>echo "Good morning from $(hostname)"</code>. <code>ls /etc/cafe | wc -l</code> counts.',
    solution: { run: `cat > hello.sh <<'EOF'
#!/bin/bash
echo "Good morning from $(hostname)"
ls /etc/cafe | wc -l
EOF
chmod +x hello.sh
./hello.sh` }
  });

  OPSUI.linuxLab('tidy-term', {
    text: `<p>The folder <code>/srv/backups</code> holds ten backups named <code>orders-01.tar</code> to <code>orders-10.tar</code>. The higher the number, the newer the backup.</p>
<p>Write <code>~/tidy.sh</code> so that only the <b>three newest</b> remain. The script must also work next week, when there are fifteen.</p>`,
    setup: `mkdir -p /srv/backups; for i in 01 02 03 04 05 06 07 08 09 10; do echo $i > /srv/backups/orders-$i.tar; done; chown -R learner /srv/backups`,
    goals: [
      { t: 'Only the three newest are left', sh: '[ "$(ls /srv/backups | tr \'\\n\' \' \')" = "orders-08.tar orders-09.tar orders-10.tar " ]' },
      { t: 'It works with other backups too', sh: 'cd /srv/backups; mkdir -p /tmp/keep; mv * /tmp/keep/; for i in 11 12 13 14 15; do echo $i > orders-$i.tar; done; su learner -s /bin/bash -c \'bash ~/tidy.sh\' >/dev/null 2>&1; [ "$(ls | tr \'\\n\' \' \')" = "orders-13.tar orders-14.tar orders-15.tar " ]; r=$?; rm -f *; mv /tmp/keep/* .; exit $r' }
    ],
    hint: '<code>ls -r</code> lists the newest first. <code>tail -n +4</code> skips the first three lines. Then: <code>| while read -r f; do rm "$f"; done</code>.',
    solution: { run: `cat > tidy.sh <<'EOF'
#!/bin/bash
cd /srv/backups
ls -r orders-*.tar | tail -n +4 | while read -r f; do
  echo "deleting $f"
  rm "$f"
done
EOF
bash tidy.sh
ls /srv/backups` }
  });
})();
