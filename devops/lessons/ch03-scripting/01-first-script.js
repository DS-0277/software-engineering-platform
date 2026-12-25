window.LESSONS.push({
  id: 'first-script',
  title: 'Your first script',
  summary: 'Variables, arguments, quoting and exit codes, on the real machine.',
  sections: [
    {
      heading: 'From commands to a script',
      html: `
<p>A script is a text file with the commands you would have typed. The first line, the <b>shebang</b>, says which program reads it:</p>
`,
      examples: [
        { caption: 'backup.sh', noRun: true, lang: 'console', code: `#!/bin/bash
# copies the menu into a folder with today's date
day=$(date +%F)
mkdir -p "/srv/backups/$day"
cp /srv/cafe/menu.txt "/srv/backups/$day/"
echo "Saved the menu in $day"` }
      ]
    },
    {
      heading: 'Running it',
      html: `
<p><code>chmod +x backup.sh</code> makes the file runnable, and <code>./backup.sh</code> runs it. The <code>./</code> is needed, because the shell does not search the current folder by itself.</p>
<p>Lines that start with <code>#</code> are comments. Write down <b>why</b> something is done. What is done, everybody can read.</p>
`
    },
    {
      heading: 'Variables and arguments',
      html: `
<div class="tbl"><table><tr><th>You write</th><th>It means</th></tr><tr><td><code>name="bun"</code></td><td>Store a text. <b>No spaces</b> around the <code>=</code></td></tr><tr><td><code>"$name"</code> or <code>"\${name}s"</code></td><td>Use it. Braces show where the name ends</td></tr><tr><td><code>$(command)</code></td><td>The output of a command</td></tr><tr><td><code>$((3 + 4))</code></td><td>Arithmetic with whole numbers</td></tr><tr><td><code>$1</code>, <code>$2</code></td><td>The first and second argument of the script</td></tr><tr><td><code>$#</code>, <code>"$@"</code></td><td>How many arguments, and all of them</td></tr><tr><td><code>$?</code></td><td>The exit code of the last command</td></tr></table></div>
`
    },
    {
      heading: 'Always quote',
      html: `
<p>The shell splits every unquoted value at spaces. Take <code>file="my menu.txt"</code>. Then <code>rm $file</code> deletes <b>two</b> files, <code>my</code> and <code>menu.txt</code>, while <code>rm "$file"</code> deletes the right one.</p>
<p>So write <code>"$name"</code> with double quotes, always. In double quotes, variables still work. In single quotes <code>'$name'</code> everything stays exactly as typed.</p>
`
    },
    {
      heading: 'Success or failure',
      html: `
<p>A script ends with the exit code of its last command, unless you say <code>exit 1</code>. Whoever starts your script (a person, a timer, a pipeline) sees only this number, so use it properly: 0 for success, something else for failure. Error messages go to the error output: <code>echo "no such file" &gt;&amp;2</code>.</p>
`,
      tip: 'Name variables of your own in small letters. Names in capitals, such as <code>PATH</code> or <code>HOME</code>, belong to the system. Setting <code>PATH</code> by accident makes every command "not found".'
    }
  ],
  exercises: [
    {
      id: 'first-script-1',
      title: 'A backup script with an argument',
      instructions: `<p>Write <code>~/backup.sh</code>. It gets the name of a file and copies it to <code>/srv/backups/</code> with <code>.bak</code> added to the name: <code>./backup.sh /srv/cafe/menu.txt</code> creates <code>/srv/backups/menu.txt.bak</code>.</p>
<ul><li>Called <b>without</b> an argument, it prints a hint on how to use it and ends with exit code <b>2</b>.</li><li>If the file does not exist, it ends with exit code <b>1</b>.</li><li>File names may contain spaces.</li></ul>`,
      kind: 'linux',
      setup: `mkdir -p /srv/cafe /srv/backups; chown learner /srv/backups; echo bun > /srv/cafe/menu.txt; echo x > "/srv/cafe/old menu.txt"`,
      goals: [
      { t: 'It copies a file', sh: 'rm -f /srv/backups/*; bash /home/learner/backup.sh /srv/cafe/menu.txt >/dev/null; grep -q bun /srv/backups/menu.txt.bak' },
      { t: 'It copes with spaces', sh: 'bash /home/learner/backup.sh "/srv/cafe/old menu.txt" >/dev/null 2>&1; [ -f "/srv/backups/old menu.txt.bak" ]' },
      { t: 'No argument gives exit code 2', sh: 'bash /home/learner/backup.sh >/dev/null 2>&1; [ $? = 2 ]' },
      { t: 'A missing file gives exit code 1', sh: 'bash /home/learner/backup.sh /srv/cafe/nothing >/dev/null 2>&1; [ $? = 1 ]' }
    ],
      hint: '<code>if [ $# -eq 0 ]; then ... fi</code> and <code>if [ ! -f "$1" ]; then ... fi</code>. <code>basename "$1"</code> cuts off the folder.',
      solution: { run: `cat > backup.sh <<'EOF'
#!/bin/bash
if [ $# -eq 0 ]; then
  echo "usage: backup.sh FILE" >&2
  exit 2
fi
if [ ! -f "$1" ]; then
  echo "no such file: $1" >&2
  exit 1
fi
cp "$1" "/srv/backups/$(basename "$1").bak"
echo "saved $(basename "$1")"
EOF
chmod +x backup.sh
./backup.sh /srv/cafe/menu.txt
./backup.sh "/srv/cafe/old menu.txt"
./backup.sh; echo "code $?"` }
    },
    {
      id: 'first-script-2',
      title: 'The missing quotes',
      instructions: `<p>A clean-up script holds the line <code>rm -rf $folder/tmp</code>. One day the variable <code>folder</code> is empty. What does the script delete?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing, the shell stops at an empty variable', why: 'By default an unset variable is simply an empty text. The next lessons show how to change that.' },
      { text: 'The folder /tmp of the whole machine', why: 'The line becomes <code>rm -rf /tmp</code>. Accidents like this have erased whole servers.' },
      { text: 'Only the folder tmp where the script stands', why: 'The slash is still there, so the path is absolute.' },
      { text: 'The script\'s own folder', why: 'Nothing in the line points there.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which line stores a text correctly?', options: ['<code>name = "bun"</code>', '<code>name="bun"</code>', '<code>$name="bun"</code>', '<code>set name to bun</code>'], answer: 1, explain: 'No spaces around <code>=</code>, and no <code>$</code> when you set it.' },
    { q: 'What does <code>$?</code> hold?', options: ['The number of arguments', 'The name of the script', 'The exit code of the command before', 'A random number'], answer: 2, explain: 'Read it at once. The next command overwrites it.' },
    { q: 'Why <code>"$file"</code> and not <code>$file</code>?', options: ['Quotes make the script faster', 'Without quotes, a value with spaces falls apart into several words', 'Without quotes, variables are not filled in', 'It is only a matter of taste'], answer: 1, explain: 'Quoting every variable prevents a whole family of bugs.' }
  ],
  project:
  {
    id: 'first-script-p',
    title: 'The order counter',
    instructions: `<p>Write <code>~/count.sh</code>. It gets a log file and an item, and prints how often the item was ordered:</p>
<p><code>./count.sh /srv/cafe/orders.log bun</code> prints <code>bun: 3</code></p>
<ul><li>If the item does not appear at all, it prints <code>bun: 0</code> style output, and still ends with 0.</li><li>With fewer than two arguments, it ends with code 2.</li><li><code>bun</code> must not count <code>bunting</code>. Each line looks like <code>09:14 item=bun table=3</code>.</li></ul>`,
    kind: 'linux',
    setup: `mkdir -p /srv/cafe; printf '09:01 item=bun table=1\\n09:03 item=tea table=2\\n09:09 item=bunting table=9\\n09:10 item=bun table=3\\n09:14 item=bun table=4\\n' > /srv/cafe/orders.log`,
    goals: [
    { t: 'It counts the buns', sh: '[ "$(bash /home/learner/count.sh /srv/cafe/orders.log bun)" = "bun: 3" ]' },
    { t: 'An unknown item gives 0 and success', sh: '[ "$(bash /home/learner/count.sh /srv/cafe/orders.log soup)" = "soup: 0" ] && bash /home/learner/count.sh /srv/cafe/orders.log soup >/dev/null' },
    { t: 'Too few arguments give code 2', sh: 'bash /home/learner/count.sh /srv/cafe/orders.log >/dev/null 2>&1; [ $? = 2 ]' }
  ],
    hint: '<code>grep -cw "item=$2" "$1"</code> counts lines with the whole word. <code>grep</code> itself ends with 1 when it finds nothing, so let <code>echo</code> be the last command.',
    solution: { run: `cat > count.sh <<'EOF'
#!/bin/bash
if [ $# -lt 2 ]; then
  echo "usage: count.sh LOGFILE ITEM" >&2
  exit 2
fi
n=$(grep -cw "item=$2" "$1")
echo "$2: $n"
EOF
bash count.sh /srv/cafe/orders.log bun
bash count.sh /srv/cafe/orders.log soup` }
  }
});
