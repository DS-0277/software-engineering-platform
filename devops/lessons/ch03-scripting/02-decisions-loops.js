window.LESSONS.push({
  id: 'decisions-loops',
  title: 'Decisions, loops and functions',
  summary: 'if, case, for and while, and small functions that keep a script readable.',
  sections: [
    {
      heading: 'Decisions',
      html: `
<p><code>if</code> runs a command and looks at its exit code. That is all. <code>[ ... ]</code> is a command too: it tests something and ends with 0 for yes, 1 for no.</p>
`,
      examples: [
        { caption: 'Three ways to decide', noRun: true, lang: 'console', code: `if grep -q ERROR api.log; then
  echo "there are errors"
elif [ -s api.log ]; then
  echo "the log looks fine"
else
  echo "the log is empty"
fi

case "$1" in
  start|run) echo "starting" ;;
  stop)      echo "stopping" ;;
  *)         echo "usage: $0 start|stop" >&2; exit 2 ;;
esac` }
      ]
    },
    {
      heading: 'Useful tests',
      html: `
<div class="tbl"><table><tr><th>Test</th><th>True when</th></tr><tr><td><code>[ -f "$p" ]</code>, <code>[ -d "$p" ]</code></td><td>The file, the folder exists</td></tr><tr><td><code>[ -s "$p" ]</code></td><td>The file exists and is not empty</td></tr><tr><td><code>[ -z "$x" ]</code>, <code>[ -n "$x" ]</code></td><td>The text is empty, is not empty</td></tr><tr><td><code>[ "$a" = "$b" ]</code></td><td>Two texts are equal</td></tr><tr><td><code>[ "$n" -gt 5 ]</code></td><td>A number is greater. Also <code>-lt -ge -le -eq -ne</code></td></tr><tr><td><code>cmd1 &amp;&amp; cmd2</code></td><td>Run cmd2 only if cmd1 succeeded</td></tr><tr><td><code>cmd1 &#124;&#124; cmd2</code></td><td>Run cmd2 only if cmd1 failed</td></tr></table></div>
`
    },
    {
      heading: 'Loops and functions',
      html: `
<p></p>
`,
      examples: [
        { caption: 'One job for many files', noRun: true, lang: 'console', code: `log() { echo "$(date +%T) $*"; }

for f in /srv/cafe/*.txt; do
  log "copying $f"
  cp "$f" /srv/backups/
done

while read -r name price; do
  log "$name costs $price"
done < prices.txt` }
      ]
    },
    {
      heading: 'Reading the example',
      html: `
<p><code>for f in /srv/cafe/*.txt</code> goes through real file names, also those with spaces. Avoid <code>for f in $(ls)</code>: it breaks at every space.</p>
<p><code>while read -r</code> goes through a file line by line and puts the words into variables.</p>
<p>A <b>function</b> is a small script inside the script. It gets its arguments as <code>$1</code>, <code>$2</code>, or all of them as <code>$*</code>. When a script needs the same three lines twice, make a function.</p>
`,
      tip: 'Before a loop deletes anything, run it once with <code>echo rm "$f"</code> instead of <code>rm "$f"</code>. It shows what would happen.'
    }
  ],
  exercises: [
    {
      id: 'decisions-loops-1',
      title: 'Wait until it is ready',
      instructions: `<p>After a release, a script must wait until the café answers, but not forever. Write <code>~/wait.sh</code>:</p>
<ul><li>It asks <code>http://localhost:8080/</code> once a second, at most <b>10 times</b>.</li><li>As soon as there is an answer, it prints <code>ready</code> and ends with <b>0</b>.</li><li>After 10 failed attempts it prints <code>gave up</code> and ends with <b>1</b>.</li></ul>
<p>The café on this machine needs about four seconds to start. Start it with <code>/srv/cafe/start.sh</code>.</p>`,
      kind: 'linux',
      setup: `mkdir -p /srv/cafe/web; echo menu > /srv/cafe/web/index.html
printf '#!/bin/bash\\npkill -f "httpd -f -p 8080"; (sleep 4; exec busybox httpd -f -p 8080 -h /srv/cafe/web) >/dev/null 2>&1 </dev/null &\\n' > /srv/cafe/start.sh; chmod +x /srv/cafe/start.sh`,
      goals: [
      { t: 'It notices when the café is ready', sh: '/srv/cafe/start.sh; o=$(timeout 15 bash /home/learner/wait.sh); c=$?; echo "$o" | grep -q ready && [ $c = 0 ]' },
      { t: 'It gives up after about ten seconds', sh: '[ -f /home/learner/wait.sh ] && sleep 5; pkill -f \'httpd -f -p 8080\'; sleep 1; s=$(date +%s); o=$(timeout 20 bash /home/learner/wait.sh); c=$?; e=$(( $(date +%s) - s )); echo "$o" | grep -q \'gave up\' && [ $c = 1 ] && [ $e -ge 8 ]' }
    ],
      hint: '<code>curl -s -o /dev/null http://localhost:8080/</code> succeeds only when somebody answers. <code>for i in 1 2 3 4 5 6 7 8 9 10; do ... sleep 1; done</code> counts for you.',
      solution: { run: `cat > wait.sh <<'EOF'
#!/bin/bash
for i in 1 2 3 4 5 6 7 8 9 10; do
  if curl -s -o /dev/null http://localhost:8080/; then
    echo "ready after $i attempts"
    exit 0
  fi
  sleep 1
done
echo "gave up"
exit 1
EOF
/srv/cafe/start.sh
bash wait.sh` }
    }
  ],
  quiz: [
    { q: 'What does <code>if</code> look at?', options: ['Whether the command printed something', 'The exit code of the command: 0 means yes', 'Whether the command took long', 'The first letter of the output'], answer: 1, explain: 'That is why <code>if grep -q word file; then</code> works without any brackets.' },
    { q: 'Which loop handles file names with spaces?', options: ['<code>for f in $(ls)</code>', '<code>for f in *.txt</code>', '<code>for f in "ls *.txt"</code>', '<code>while ls</code>'], answer: 1, explain: 'The shell expands <code>*.txt</code> to whole names. <code>$(ls)</code> becomes a text that is cut at every space.' },
    { q: 'What does <code>test -f settings || exit 1</code> do?', options: ['It always ends the script', 'It creates the file when it is missing', 'It ends the script if the file does not exist', 'It ends the script if the file exists'], answer: 2, explain: 'The part after two vertical bars runs only when the part before fails.' }
  ],
  project:
  {
    id: 'decisions-loops-p',
    title: 'One script to run them all',
    instructions: `<p>Write <code>~/cafe.sh</code> with four commands: <code>start</code>, <code>stop</code>, <code>status</code> and <code>restart</code>.</p>
<ul><li><code>start</code> runs the café in the background: <code>busybox httpd -p 8080 -h /srv/cafe/web</code>. If it runs already, it says so and starts no second copy.</li><li><code>status</code> prints <code>running</code> (exit code 0) or <code>stopped</code> (exit code 3).</li><li><code>stop</code> ends it. <code>restart</code> does both.</li><li>Anything else prints a usage line and ends with 2.</li></ul>`,
    kind: 'linux',
    setup: `mkdir -p /srv/cafe/web; echo menu > /srv/cafe/web/index.html`,
    goals: [
    { t: 'start and status work', sh: 'cd /home/learner; bash cafe.sh start >/dev/null 2>&1; sleep 1; bash cafe.sh status | grep -q running && curl -s localhost:8080 | grep -q menu' },
    { t: 'A second start makes no second copy', sh: 'cd /home/learner; bash cafe.sh start >/dev/null 2>&1; bash cafe.sh start >/dev/null 2>&1; sleep 1; [ "$(pgrep -fc \'httpd -p 8080\')" = 1 ]' },
    { t: 'stop stops it, and status says 3', sh: 'cd /home/learner; bash cafe.sh start >/dev/null 2>&1; bash cafe.sh stop >/dev/null 2>&1; sleep 1; bash cafe.sh status | grep -q stopped; bash cafe.sh status >/dev/null; [ $? = 3 ]' },
    { t: 'Unknown words give code 2', sh: 'cd /home/learner; bash cafe.sh dance >/dev/null 2>&1; [ $? = 2 ]' }
  ],
    hint: '<code>pgrep -f \'httpd -p 8080\' &gt; /dev/null</code> succeeds when it runs. Put it into a function <code>running() { ...; }</code> and use <code>if running; then</code>.',
    solution: { run: `cat > cafe.sh <<'EOF'
#!/bin/bash
running() { pgrep -f 'httpd -p 8080' > /dev/null; }
start() { if running; then echo "already running"; else busybox httpd -p 8080 -h /srv/cafe/web; echo "started"; fi; }
stop() { if running; then pkill -f 'httpd -p 8080'; sleep 1; echo "stopped"; else echo "was not running"; fi; }
case "$1" in
  start) start ;;
  stop) stop ;;
  restart) stop; start ;;
  status) if running; then echo running; else echo stopped; exit 3; fi ;;
  *) echo "usage: $0 start|stop|restart|status" >&2; exit 2 ;;
esac
EOF
bash cafe.sh start
bash cafe.sh status
bash cafe.sh stop` }
  }
});
