window.LESSONS.push({
  id: 'on-call',
  title: 'On-call',
  summary: 'Who is responsible when it rings, how it stays bearable, and how there is less of it every month.',
  sections: [
    {
      heading: 'Being on call without breaking',
      html: `
<p>On call means: for a week, one person carries the phone. This works only under conditions:</p>
<ul><li><b>Enough people.</b> With fewer than about five or six, each one has it too often.</li><li><b>Two levels.</b> If the first person does not answer in ten minutes, the second one is called.</li><li><b>Few alarms.</b> A good value: at most two per shift. Whoever was up at night starts later.</li><li><b>Those who build it, run it.</b> Then the reasons for being woken up get repaired.</li><li><b>A handover.</b> Ten minutes at the change: what happened, what is still open, what is planned?</li></ul>
`
    },
    {
      heading: 'Runbooks',
      html: `
<p>A <b>runbook</b> belongs to an alarm. It is written for somebody who has been awake for two minutes:</p>
<ol><li>What does the alarm mean for guests?</li><li>First look: the dashboard, two finished queries.</li><li>Quick relief, as commands to copy.</li><li>When do I wake somebody else, and whom?</li><li>When was this last tried out?</li></ol>
`
    },
    {
      heading: 'Toil',
      html: `
<p><b>Toil</b> is work that is done by hand again and again, that a machine could do, and that leaves nothing behind: restarting the worker each Monday, creating accounts, clearing disks. The rule of thumb from Google's SRE teams: at most half of the time. Everything above that is a reason to automate, or better, to remove the cause.</p>
`,
      tip: 'Count. A list "what woke us up, and what did we do about it?" for one month nearly always shows: two alarms cause most of the work.'
    }
  ],
  exercises: [
    {
      id: 'on-call-1',
      title: 'What wakes us?',
      instructions: `<p><code>pages.csv</code> contains all the alarms of last month: date, time, alarm, person, <code>action</code> (what had to be done).</p>
<ol><li>Which alarm rang most often? Count: <code>cut -d, -f3 pages.csv | sort | uniq -c | sort -rn</code>.</li><li>In how many cases was the action <code>nothing</code>?</li><li>Who was woken most often between 0 and 6 o'clock?</li></ol>
<p>Write into <code>report.txt</code>: <code>noisiest:</code>, <code>nothing:</code> (number), <code>tired:</code> (name).</p>`,
      kind: 'ops',
      files: {
      'report.txt': `noisiest:
nothing:
tired:
`
    },
      open: ["report.txt","pages.csv"],
      boards: [],
      world: function () { return {cwd: 'cafe', files: { 'pages.csv': 'date,time,alert,person,action\n' + [['02', '03:12', 'HighCPU', 'ben', 'nothing'], ['03', '02:40', 'HighCPU', 'ben', 'nothing'], ['04', '14:05', 'OrdersFail', 'ben', 'rollback'], ['05', '04:15', 'HighCPU', 'ben', 'nothing'], ['06', '03:33', 'HighCPU', 'ben', 'nothing'], ['08', '01:10', 'QueueStuck', 'ann', 'restart worker'], ['09', '11:20', 'DiskFull', 'ann', 'delete logs'], ['11', '03:02', 'HighCPU', 'ann', 'nothing'], ['12', '16:45', 'QueueStuck', 'ann', 'restart worker'], ['15', '01:12', 'QueueStuck', 'cleo', 'restart worker'], ['16', '09:30', 'HighCPU', 'cleo', 'nothing'], ['19', '01:09', 'QueueStuck', 'cleo', 'restart worker'], ['22', '10:01', 'OrdersFail', 'dan', 'restart db'], ['24', '03:20', 'HighCPU', 'dan', 'nothing'], ['26', '01:15', 'QueueStuck', 'dan', 'restart worker'], ['27', '15:00', 'HighCPU', 'dan', 'nothing']].map(function (r) { return '2026-11-' + r.join(','); }).join('\n') + '\n' }}; },
      goals: [
      { t: 'The most frequent alarm', f: function (w, h) { return (/noisiest:\s*HighCPU/i.test(h.file('report.txt'))); } },
      { t: 'How often there was nothing to do', f: function (w, h) { return (/nothing:\s*8\b/i.test(h.file('report.txt'))); } },
      { t: 'Who sleeps worst', f: function (w, h) { return (/tired:\s*ben/i.test(h.file('report.txt'))); } }
    ],
      solution: { run: `cut -d, -f3 pages.csv | sort | uniq -c | sort -rn
grep -c ',nothing$' pages.csv
grep ',0[0-5]:' pages.csv | cut -d, -f4 | sort | uniq -c | sort -rn
printf 'noisiest: HighCPU\\nnothing: 8\\ntired: ben\\n' > report.txt` }
    },
    {
      id: 'on-call-2',
      title: 'Toil or not?',
      instructions: `<p>Which of these are toil?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Toil', 'Not toil'],
      items: [
      { text: 'Restart the worker each Monday because it hangs', bucket: 'Toil', why: 'By hand, again and again, and nothing gets better.' },
      { text: 'Create a new colleague\'s twelve accounts by clicking', bucket: 'Toil', why: 'A form or a script can do that.' },
      { text: 'Copy a certificate to three servers every 90 days', bucket: 'Toil', why: 'Certbot and Ansible do it without forgetting.' },
      { text: 'Find out why the worker hangs', bucket: 'Not toil', why: 'Afterwards the problem is gone for ever.' },
      { text: 'Write a review after an outage', bucket: 'Not toil', why: 'It needs thinking, and it leaves something behind.' },
      { text: 'Discuss the architecture of a new service', bucket: 'Not toil', why: 'Judgement, not repetition.' }
    ]
    }
  ],
  quiz: [
    { q: 'When is an on-call shift healthy?', options: ['When it rings constantly, because then everything is being monitored', 'With few, justified alarms, enough people, and compensation for bad nights', 'When the best person always does it', 'When nobody answers'], answer: 1, explain: 'Otherwise the good people leave first.' },
    { q: 'What belongs at the beginning of a runbook?', options: ['The history of the system', 'What the alarm means for guests, and the first look', 'The names of all authors', 'The architecture diagram'], answer: 1, explain: 'It is read by somebody who was asleep two minutes ago.' },
    { q: 'The worker has to be restarted every Monday. What is the best solution?', options: ['A better runbook for the restart', 'A second person for Mondays', 'An automatic restart on Sunday, and forget about it', 'Find the cause and remove it; until then, automate the restart'], answer: 3, explain: 'Automating is good. Making it unnecessary is better.' }
  ],
  project:
  {
    id: 'on-call-p',
    title: 'A plan for being on call',
    instructions: `<p>Five people, a café that is open from 7 to 22 o'clock. Design the on-call plan.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who, when, how long?', placeholder: 'Also: change and handover', rows: 4 }, { label: 'What may wake people at night? |', placeholder: '', rows: 4 }, { label: 'What does one get in return?', placeholder: 'Time off, money', rows: 4 }, { label: 'How does it get better each month? |', placeholder: '', rows: 4 }],
    checklist: ['There is a second level', 'There is a number at which something must change'],
    model: `<p><b>Who, when:</b> One week each, change on Tuesdays at 10 (never on a Friday). First and second person; whoever was second this week is first next week and already knows what is going on.</p>
<p><b>At night:</b> Between 22 and 7 o'clock nobody orders. So only what cannot wait until 7: the database is gone, backups fail twice in a row, signs of a break-in. Everything else waits as a ticket.</p>
<p><b>In return:</b> A fixed amount per week. After a night call, start later. After more than two hours at night, the day is free.</p>
<p><b>Better:</b> Ten minutes at each handover: every alarm gets a tick "was useful" or "was not". If there are more than two per week, the next free day belongs to the most frequent one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
