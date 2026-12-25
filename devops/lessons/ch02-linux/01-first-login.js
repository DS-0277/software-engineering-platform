window.LESSONS.push({
  id: 'first-login',
  title: 'A server without a screen',
  summary: 'Find your way around a Linux server, read its files, and get help when you are stuck.',
  sections: [
    {
      heading: 'Why Linux, and why text?',
      html: `
<p>Almost every server you will meet runs Linux. It has no desktop, no mouse and no windows. You type a <b>command</b>, press Enter, and read the answer. That looks old-fashioned, but it has a big advantage: whatever you type can be written down, repeated and automated.</p>
<p>The program that reads your commands is called the <b>shell</b>. Here it is <code>bash</code>. The line it shows while waiting for you is the <b>prompt</b>:</p>
<p><code>learner@harbour-1:~$</code></p>
<p>It tells you who you are (<code>learner</code>), which machine you are on (<code>harbour-1</code>) and where you stand (<code>~</code>, your home folder). Get used to reading it. Many accidents begin with a command on the wrong machine.</p>
`
    },
    {
      heading: 'Finding your way',
      html: `
<p>Files live in one big tree. It starts at <code>/</code>, the root. There are no drive letters.</p>
<div class="tbl"><table><tr><th>Command</th><th>What it does</th></tr><tr><td><code>pwd</code></td><td>Print the folder you are in</td></tr><tr><td><code>ls</code></td><td>List it. <code>ls -l</code> adds details, <code>ls -a</code> shows hidden files too</td></tr><tr><td><code>cd /var/log</code></td><td>Go to a folder. <code>cd ..</code> goes up, <code>cd</code> alone goes home</td></tr><tr><td><code>cat file</code></td><td>Show a whole file</td></tr><tr><td><code>less file</code></td><td>Read a long file page by page. Quit with <code>q</code></td></tr><tr><td><code>head -5 file</code>, <code>tail -5 file</code></td><td>The first or last five lines</td></tr><tr><td><code>tail -f file</code></td><td>Keep showing new lines as they arrive. Stop with Ctrl+C</td></tr></table></div>
<p>A path that starts with <code>/</code> is <b>absolute</b>: it works from everywhere. <code>logs/api.log</code> is <b>relative</b>: it starts where you are standing.</p>
`
    },
    {
      heading: 'The folders that matter',
      html: `
<div class="tbl"><table><tr><th>Folder</th><th>What is in it</th></tr><tr><td><code>/etc</code></td><td>Settings, almost all of them readable text files</td></tr><tr><td><code>/var/log</code></td><td>Logs: what happened and when</td></tr><tr><td><code>/srv</code> or <code>/opt</code></td><td>Programs you installed yourself</td></tr><tr><td><code>/home/you</code></td><td>Your own files. Short name: <code>~</code></td></tr><tr><td><code>/tmp</code></td><td>Scratch space, emptied from time to time</td></tr><tr><td><code>/proc</code></td><td>Not real files: a window into the running system</td></tr></table></div>
`
    },
    {
      heading: 'Getting help',
      html: `
<p>Nobody remembers everything. Three habits carry you far:</p>
<ul><li>Add <code>--help</code> to almost any command: <code>ls --help</code>.</li><li>On a full server, <code>man ls</code> opens the manual page. Search in it with <code>/word</code>.</li><li>Press <b>Tab</b> to complete names, and the <b>up arrow</b> to bring back earlier commands. Tab also protects you from typing mistakes: if it does not complete, the name is wrong.</li></ul>
`,
      tip: 'Before a dangerous command, type <code>pwd</code> and read the prompt aloud. Are you on the machine and in the folder you think you are?'
    }
  ],
  exercises: [
    {
      id: 'first-login-1',
      title: 'Find the settings',
      instructions: `<p>A colleague asks: "Which port does the café's API use, and who is the contact person?" The settings are somewhere below <code>/etc/cafe</code>, spread over a few files.</p>
<p>Write the port number into <code>~/port</code> and the name into <code>~/contact</code>.</p>`,
      kind: 'linux',
      setup: `mkdir -p /etc/cafe/conf.d
echo "# see conf.d" > /etc/cafe/cafe.conf
printf 'port = 3000\\nmode = production\\n' > /etc/cafe/conf.d/10-api.conf
printf '# who to call\\ncontact = Ada Lind\\n' > /etc/cafe/conf.d/20-people.conf
echo "old, ignore: port = 8000" > /etc/cafe/conf.d/README`,
      goals: [
      { t: '~/port holds the right port', sh: 'grep -qx 3000 /home/learner/port' },
      { t: '~/contact holds the name', sh: 'grep -qi ada /home/learner/contact' }
    ],
      hint: '<code>ls -R /etc/cafe</code> lists everything below that folder.',
      solution: { run: `ls -R /etc/cafe
cat /etc/cafe/conf.d/*
echo 3000 > port
echo "Ada Lind" > contact` }
    },
    {
      id: 'first-login-2',
      title: 'Where would you look?',
      instructions: `<p>The café's website suddenly shows an old menu. You are logged in to the server for the first time. Which first step tells you most, at no risk?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Restart the server and see if it helps', why: 'You lose the evidence and stop everyone\'s orders on a guess.' },
      { text: 'Search all files on the disk for the word "menu"', why: 'That may take long and returns thousands of lines you do not understand yet.' },
      { text: 'Look at the settings in /etc and the newest lines in /var/log', why: 'Settings say what should happen, logs say what did happen. Reading changes nothing.' },
      { text: 'Delete /tmp, caches often cause old pages', why: 'Deleting before understanding is how small problems become large ones.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'The prompt says <code>maya@db-prod:/var/lib$</code>. What do you know?', options: ['You are user db-prod on the machine maya', 'You are maya, on the machine db-prod, in the folder /var/lib', 'You are in your home folder', 'The database is stopped'], answer: 1, explain: 'User, machine, folder. The machine name also warns you: this is a production database.' },
    { q: 'Which path is relative?', options: ['/etc/hosts', '/srv/cafe', 'notes/shopping', '/'], answer: 2, explain: 'It does not start with a slash, so it is read from the folder you are in.' },
    { q: 'A log file grows while you watch a problem. Which command keeps showing new lines?', options: ['<code>cat</code>', '<code>head -f</code>', '<code>tail -f</code>', '<code>ls -l</code>'], answer: 2, explain: '<code>tail -f</code> follows the end of a file. Stop it with Ctrl+C.' }
  ],
  project:
  {
    id: 'first-login-p',
    title: 'Write the server\'s passport',
    instructions: `<p>When you take over a server, first write down what it is. Create the file <code>~/passport.txt</code> with four lines, each in the form <code>name: value</code>:</p>
<ul><li><code>host:</code> the name of the machine</li><li><code>system:</code> the value of PRETTY_NAME in <code>/etc/os-release</code></li><li><code>memory:</code> the total memory as <code>free -m</code> shows it</li><li><code>folders:</code> the names of the folders in <code>/srv</code></li></ul>`,
    kind: 'linux',
    setup: `mkdir -p /srv/cafe /srv/backup`,
    goals: [
    { t: 'The host name is there', sh: 'grep -q \'^host: *harbour-1\' /home/learner/passport.txt' },
    { t: 'The system is there', sh: 'grep -q \'^system:.*Harbour Linux\' /home/learner/passport.txt' },
    { t: 'The total memory is right', sh: 'grep -q "^memory:.*$(free -m | awk \'/Mem/{print $2}\')" /home/learner/passport.txt' },
    { t: 'Both folders are named', sh: 'grep \'^folders:\' /home/learner/passport.txt | grep cafe | grep -q backup' }
  ],
    hint: '<code>echo "host: $(hostname)" &gt;&gt; passport.txt</code> puts the output of a command into a line. You can also use the editor: <code>nano passport.txt</code>, save with Ctrl+O and Enter, leave with Ctrl+X.',
    solution: { run: `echo "host: $(hostname)" > passport.txt
grep PRETTY_NAME /etc/os-release
echo "system: Harbour Linux (Ubuntu 18.04 tools)" >> passport.txt
free -m
echo "memory: $(free -m | awk '/Mem/{print $2}')" >> passport.txt
echo "folders: $(ls /srv | tr '\\n' ' ')" >> passport.txt
cat passport.txt` }
  }
});
