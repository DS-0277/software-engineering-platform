window.LESSONS.push({
  id: 'text-tools',
  title: 'Text tools and pipes',
  summary: 'Search, cut, sort and count with small tools, and join them into an answer.',
  sections: [
    {
      heading: 'Small tools, joined together',
      html: `
<p>A busy server writes millions of log lines. Nobody reads them all. Linux gives you small tools that each do one job, and the <b>pipe</b> <code>|</code>, which hands the output of one tool to the next, like buckets in a chain.</p>
<p><code>cat orders.log | grep ERROR | wc -l</code></p>
<p>Read it from left to right: take the file, keep only the lines with ERROR, count them.</p>
`
    },
    {
      heading: 'The six tools you will use every day',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>Job</th><th>Example</th></tr><tr><td><code>grep</code></td><td>Keep the lines that match</td><td><code>grep -i error api.log</code></td></tr><tr><td><code>cut</code></td><td>Keep some columns</td><td><code>cut -d' ' -f1</code></td></tr><tr><td><code>sort</code></td><td>Put lines in order</td><td><code>sort -rn</code> sorts numbers, biggest first</td></tr><tr><td><code>uniq -c</code></td><td>Join equal neighbours and count them</td><td>always after <code>sort</code></td></tr><tr><td><code>awk</code></td><td>Work with columns, add up, compare</td><td><code>awk '$9 &gt;= 500 {print $7}'</code></td></tr><tr><td><code>sed</code></td><td>Change text</td><td><code>sed 's/old/new/g'</code></td></tr></table></div>
<p><code>uniq</code> only sees neighbours. That is why <code>sort | uniq -c | sort -rn</code> is the classic "top ten" trio: sort, count, put the biggest first.</p>
`
    },
    {
      heading: 'Streams: output, errors and files',
      html: `
<p>Every program has one input and two outputs:</p>
<ul><li><b>Standard output</b> (number 1) carries the result.</li><li><b>Standard error</b> (number 2) carries complaints, so that they do not mix with the result.</li></ul>
<div class="tbl"><table><tr><th>You write</th><th>Meaning</th></tr><tr><td><code>&gt; file</code></td><td>Write the output to a file, <b>replacing</b> what was there</td></tr><tr><td><code>&gt;&gt; file</code></td><td>Add it at the end</td></tr><tr><td><code>2&gt; file</code></td><td>Write only the errors to a file</td></tr><tr><td><code>&gt; file 2&gt;&amp;1</code></td><td>Write both to the same file</td></tr><tr><td><code>2&gt;/dev/null</code></td><td>Throw the errors away</td></tr></table></div>
<p>One <code>&gt;</code> too few has destroyed many files. When you add a line to an important file, look twice.</p>
`
    },
    {
      heading: 'Patterns',
      html: `
<p><code>grep</code> understands <b>regular expressions</b>, a small language for patterns. A few signs are enough for most days:</p>
<div class="tbl"><table><tr><th>Sign</th><th>Matches</th></tr><tr><td><code>^</code> and <code>$</code></td><td>The start and the end of a line</td></tr><tr><td><code>.</code></td><td>Any one character</td></tr><tr><td><code>*</code></td><td>The sign before it, any number of times</td></tr><tr><td><code>[0-9]</code></td><td>One of these characters</td></tr><tr><td><code>\\.</code></td><td>A real dot</td></tr></table></div>
<p>Use <code>grep -E</code> to write "one or the other" as <code>error|warning</code>. Useful switches: <code>-i</code> ignores upper and lower case, <code>-v</code> keeps the lines that do <b>not</b> match, <code>-c</code> counts, <code>-r</code> searches whole folders, <code>-A 3</code> also shows the three lines after a hit.</p>
`,
      tip: 'Build a pipeline step by step. Run the first part, look at the output, then add the next <code>|</code>. Long lines written at once are where mistakes hide.'
    }
  ],
  exercises: [
    {
      id: 'text-tools-1',
      title: 'Build the top ten',
      instructions: `<p>Put the parts of the pipeline in order. It shows the ten most requested pages of a web server log.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['cat access.log', 'awk \'{print $7}\' (keep only the page)', 'sort (bring equal pages together)', 'uniq -c (count them)', 'sort -rn (biggest number first)', 'head -10']
    },
    {
      id: 'text-tools-2',
      title: 'The slow minute',
      instructions: `<p>At some moment this morning, the API became slow. Each line of <code>/var/log/cafe/api.log</code> ends with the time an answer took, such as <code>ms=35</code>.</p>
<ol><li>Save all lines that took <b>1000 ms or longer</b> in <code>~/slow.txt</code>.</li><li>Write the minute in which <b>most</b> of them happened into <code>~/minute</code>, for example <code>09:12</code>.</li></ol>`,
      kind: 'linux',
      setup: `mkdir -p /var/log/cafe
awk 'BEGIN{srand(3);for(i=0;i<1800;i++){m=int(i/40);ms=int(rand()*90)+10;if(m==27&&rand()<.7||rand()<.01)ms=int(rand()*3000)+1000;printf "2026-12-25T09:%02d:%02d GET /menu status=200 ms=%d\\n",m,i%60,ms}}' > /var/log/cafe/api.log`,
      goals: [
      { t: '~/slow.txt holds exactly the slow lines', sh: '[ "$(sort /home/learner/slow.txt | md5sum)" = "$(awk -F\'ms=\' \'$2>=1000\' /var/log/cafe/api.log | sort | md5sum)" ]' },
      { t: '~/minute holds the right minute', sh: 'grep -q \'09:27\' /home/learner/minute' }
    ],
      hint: '<code>awk -F\'ms=\' \'$2 &gt;= 1000\'</code> cuts each line at <code>ms=</code> and compares the number behind it. <code>cut -c12-16</code> keeps the characters with hour and minute.',
      solution: { run: `awk -F'ms=' '$2 >= 1000' /var/log/cafe/api.log > slow.txt
wc -l slow.txt
cut -c12-16 slow.txt | sort | uniq -c | sort -rn | head -3
echo 09:27 > minute` }
    }
  ],
  quiz: [
    { q: 'Why does <code>uniq -c</code> almost always follow a <code>sort</code>?', options: ['<code>uniq</code> can only read numbers', '<code>uniq</code> only joins equal lines that stand next to each other', '<code>sort</code> removes empty lines', 'Without <code>sort</code> the pipe does not work'], answer: 1, explain: 'Equal lines that are apart are counted separately.' },
    { q: 'You type <code>echo "10.0.0.5 db" &gt; /etc/hosts</code>, but you wanted to add a line. What happened?', options: ['The line was added at the end', 'The whole file was replaced by this one line', 'Nothing, <code>/etc/hosts</code> is protected from <code>&gt;</code>', 'The line went to the screen'], answer: 1, explain: 'One <code>&gt;</code> replaces, two <code>&gt;&gt;</code> append.' },
    { q: 'What does <code>grep -v healthz access.log</code> show?', options: ['Only the lines with healthz', 'All lines without healthz', 'The version of grep', 'The number of lines'], answer: 1, explain: '<code>-v</code> turns the match around. It is the quickest way to remove noise.' }
  ],
  project:
  {
    id: 'text-tools-p',
    title: 'A morning report',
    instructions: `<p>The kitchen wants a short report every morning. Write <code>~/report.txt</code> from <code>/var/log/cafe/orders.log</code>, where a line looks like <code>08:14 table=7 item=bun price=3.20 status=ok</code>.</p>
<p>The report has three lines:</p>
<ul><li><code>orders: N</code> with the number of orders whose status is <code>ok</code></li><li><code>income: N</code> with the sum of their prices, two digits after the dot</li><li><code>favourite: X</code> with the item that was ordered most often (status ok)</li></ul>`,
    kind: 'linux',
    setup: `mkdir -p /var/log/cafe
awk 'BEGIN{srand(11);split("bun coffee soup tea",n," ");split("3.20 3.80 7.50 2.90",p," ");for(i=0;i<240;i++){k=int(rand()*4)+1;if(rand()<.35)k=2;s=(rand()<.1)?"cancelled":"ok";printf "%02d:%02d table=%d item=%s price=%s status=%s\\n",7+i/60,i%60,int(rand()*12)+1,n[k],p[k],s}}' > /var/log/cafe/orders.log`,
    goals: [
    { t: 'The number of orders is right', sh: 'grep -q "^orders: *$(grep -c \'status=ok\' /var/log/cafe/orders.log)$" /home/learner/report.txt' },
    { t: 'The income is right', sh: 'grep -q "^income: *$(grep status=ok /var/log/cafe/orders.log | sed \'s/.*price=\\([0-9.]*\\).*/\\1/\' | awk \'{s+=$1} END{printf "%.2f",s}\')$" /home/learner/report.txt' },
    { t: 'The favourite is right', sh: 'grep -q "^favourite: *$(grep status=ok /var/log/cafe/orders.log | grep -o \'item=[a-z]*\' | cut -d= -f2 | sort | uniq -c | sort -rn | awk \'NR==1{print $2}\')$" /home/learner/report.txt' }
  ],
    hint: '<code>grep status=ok FILE | sed \'s/.*price=//\' | awk \'{s += $1} END {printf "%.2f\\n", s}\'</code> adds up the prices.',
    solution: { run: `L=/var/log/cafe/orders.log
echo "orders: $(grep -c status=ok $L)" > report.txt
echo "income: $(grep status=ok $L | sed 's/.*price=//' | awk '{s += $1} END {printf "%.2f", s}')" >> report.txt
echo "favourite: $(grep status=ok $L | grep -o 'item=[a-z]*' | cut -d= -f2 | sort | uniq -c | sort -rn | awk 'NR==1 {print $2}')" >> report.txt
cat report.txt` }
  }
});
