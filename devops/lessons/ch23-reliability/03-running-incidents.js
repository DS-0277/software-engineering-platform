window.LESSONS.push({
  id: 'running-incidents',
  title: 'Running an incident',
  summary: 'Clear roles, short messages, and first make it good again, then understand it.',
  sections: [
    {
      heading: 'Fix first, explain later',
      html: `
<p>The house is on fire. Nobody asks who left the candle burning; one puts it out. Likewise here: the first question is not "Why?", but <b>"What makes it better for the guests right now?"</b> Often this is one of four things:</p>
<ol><li><b>Undo</b> the last change (most incidents begin with one).</li><li><b>Switch off</b> the feature (a flag, lesson 7.6).</li><li><b>More</b> of it: more copies, more memory.</li><li><b>Divert</b>: another region, a static page, "Please order by telephone."</li></ol>
`
    },
    {
      heading: 'Severity',
      html: `
<p>Agree beforehand what is how bad, so nobody has to discuss it at night:</p>
<div class="tbl"><table><tr><th>Level</th><th>Meaning</th><th>Reaction</th></tr><tr><td>SEV 1</td><td>Nobody can order, or data is in danger</td><td>Everybody needed, at once, news every 30 minutes</td></tr><tr><td>SEV 2</td><td>Some guests cannot, or everything is very slow</td><td>The team on duty, at once</td></tr><tr><td>SEV 3</td><td>Annoying, but there is a way round</td><td>In working hours</td></tr></table></div>
<p>When in doubt: take the higher one. Reducing it later costs nothing.</p>
`
    },
    {
      heading: 'Roles',
      html: `
<p>In a large incident, everyone talks at once. So distribute hats:</p>
<ul><li><b>Incident commander</b>: keeps the overview, decides, hands out tasks. Repairs <b>nothing</b> personally.</li><li><b>Operations</b>: the only ones who change anything.</li><li><b>Communication</b>: writes to guests and bosses, so that those who are repairing are left in peace.</li><li><b>Scribe</b>: writes down what happened when. That is worth its weight in gold the next day.</li></ul>
<p>With two people, each one wears two hats. But say aloud who has which.</p>
`
    },
    {
      heading: 'What to write to guests',
      html: `
<p>Good news in an incident is short, honest and <b>regular</b>: What are you noticing? What are we doing? When is the next news? Not: causes that you only suspect, promises about the end, or technical words.</p>
`,
      tip: '"We are still looking, next news at 14:30" is good news. Silence is the worst.'
    }
  ],
  exercises: [
    {
      id: 'running-incidents-1',
      title: 'Your first incident',
      instructions: `<p>09:00. The phone rings: <code>OrdersFail</code>. Visitors are getting errors. You are alone, so you wear all the hats.</p>
<ol><li>Write the first news into <code>status.txt</code>, <b>before</b> you repair anything: what guests notice, and when the next news will come.</li><li>Make it good again. What changed? <code>kubectl rollout history deployment api</code>, <code>kubectl get pods</code>. First undo, then understand.</li><li>Check on the board that the visitors are being served.</li><li>Only then: write into <code>timeline.txt</code> at least three lines, each beginning with a time (<code>09:00 …</code>): alarm, action, recovered.</li></ol>`,
      kind: 'ops',
      files: {
      'status.txt': `
`,
      'timeline.txt': `
`
    },
      open: ["status.txt","timeline.txt"],
      boards: ["site","cluster"],
      world: function () { return {cwd: 'cafe', cluster: { nodes: 3 }, manifests: [CAFE.db, CAFE.kapi('1.5.0', { replicas: 3, type: 'LoadBalancer' })], settle: 20, ...CAFE.guests(20)}; },
      run: `kubectl set image deployment/api api=ghcr.io/harbour/api:1.6.0
sleep 40`,
      goals: [
      { t: 'The first news is out: what guests notice, and when there will be more', f: function (w, h) { return (h.file('status.txt').length > 40 && /order/i.test(h.file('status.txt')) && /\d{1,2}[:.]\d\d|minutes/.test(h.file('status.txt'))); } },
      { t: 'The guests are being served again', f: function (w, h) { return (/:1\.5\.0$/.test(h.box('api').image) && h.ready('api') && w.visits.list.slice(-10).every(r => !r.bad)); } },
      { t: 'The timeline has at least three times', f: function (w, h) { return (h.file('timeline.txt').split('\n').filter(l => /^\s*\d\d:\d\d/.test(l)).length >= 3); } }
    ],
      solution: { files: {
      'status.txt': `Some orders are failing at the moment. If yours did, please try again: you are charged only once.
We are working on it. Next news at 09:30.
`
    }, run: `kubectl rollout history deployment api
kubectl rollout undo deployment api
kubectl rollout status deployment api
sleep 30
printf '09:00 alarm OrdersFail, about a third of the requests fail\\n09:02 rollback from 1.6.0 to 1.5.0\\n09:03 no more errors\\n' > timeline.txt` }
    },
    {
      id: 'running-incidents-2',
      title: 'The right order',
      instructions: `<p>An alarm at 14:02. Put the steps in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Confirm the alarm and look: are guests affected?', 'Declare it an incident, set the severity, and distribute the roles', 'Send the first short news to the guests', 'Undo the last change', 'Check that the guests are really being served again', 'Declare the end, and make an appointment for the review']
    }
  ],
  quiz: [
    { q: 'What does the incident commander do?', options: ['Repair the problem as fast as possible', 'Keep the overview, decide and hand out tasks, but repair nothing', 'Look for the guilty person', 'Write to the press'], answer: 1, explain: 'Whoever has their head in the logs no longer sees the whole.' },
    { q: 'The error rate rises five minutes after a release. The cause is unclear. What now?', options: ['Read the code until the cause is clear', 'Roll back, then look for the cause calmly', 'Wait for an hour', 'Release another version with more logs'], answer: 1, explain: 'Every minute of understanding costs guests. The old version still exists.' },
    { q: 'Which message to guests is best?', options: ['"The connection pool of the primary database is exhausted."', '"Everything will be fine in 5 minutes."', '"Ordering is failing for some of you. We are working on it. Next news at 14:30."', 'No message until it is solved'], answer: 2, explain: 'What you notice, what we are doing, when there will be more.' }
  ],
  project:
  {
    id: 'running-incidents-p',
    title: 'An incident plan on one page',
    instructions: `<p>Write the sheet that hangs beside the phone.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The first five minutes', placeholder: 'Numbered steps', rows: 4 }, { label: 'Three severities with an example from the café |', placeholder: '', rows: 4 }, { label: 'Roles for a team of three |', placeholder: '', rows: 4 }, { label: 'A template for news to the guests', placeholder: 'With gaps to fill in', rows: 4 }],
    checklist: ['It can be read in one minute', 'It names who decides'],
    model: `<p><b>The first five minutes:</b> 1. Confirm the alarm. 2. Look at the dashboard: are guests affected? 3. If yes: open the channel <code>#incident</code>, write the severity. 4. Send the template to the guests. 5. Was there a release in the last hour? Roll back.</p>
<p><b>Severities:</b> SEV 1: nobody can order. SEV 2: ordering works only sometimes. SEV 3: the photos are missing.</p>
<p><b>Roles for three:</b> Whoever was called first is commander, and decides. The second person changes things, and only they do. The third writes: news and timeline.</p>
<p><b>Template:</b> "Since __ o'clock, __ has not been working. We are working on it. Until then, please __. Next news at __."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
