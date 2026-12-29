window.LESSONS.push({
  id: 'on-a-schedule',
  title: 'On a schedule',
  summary: 'Nightly tests, weekly updates, morning triage.',
  sections: [
    {
      heading: 'Work that comes back',
      html: `
<p>Some things are never finished: updating packages, checking links, sorting new error reports. A person forgets that. A plan doesn't.</p>
<div class="tbl"><table><tr><th>When</th><th>What</th><th>What's there in the morning</th></tr><tr><td>Every night</td><td>long tests, look at the error reports</td><td>a list with at most five lines</td></tr><tr><td>Every Monday</td><td>update packages, one at a time</td><td>a pull request per package</td></tr><tr><td>Every Friday at 14:00</td><td>check whether tonight's lists can go out</td><td>"all fine" or a message</td></tr><tr><td>On the 1st</td><td>dead links, unused files</td><td>a pull request with suggestions</td></tr></table></div>
`
    },
    {
      heading: 'Where does it run?',
      html: `
<p>In Claude Code, there are three ways, and similar ones elsewhere:</p>
<ul><li><b><code>/loop 10m look whether the pipeline is through</code></b>: only as long as the session is open. For today</li><li><b>A scheduled task in the app</b>: on your computer, if it's switched on. With your files</li><li><b>A task in the cloud</b>: also with the lid closed. With a fresh copy from Git, at most hourly</li></ul>
<p>Or, quite old-school, the schedule of your pipeline.</p>
`
    },
    {
      heading: 'So that it doesn\'t become noise',
      html: `
<ul><li><b>No news is one line,</b> not a page. "14 links checked, all fine"</li><li><b>At most as much as you'll read.</b> Seven pull requests on Monday morning: nobody looks at those</li><li><b>An expiry date.</b> After three months: does anyone still need it?</li><li><b>It may fail loudly.</b> A job that has silently stopped running is worse than none. "Hasn't run since the 3rd" has to be noticed by somebody</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'on-a-schedule-1',
      title: 'A job for every Monday',
      instructions: `<p>Packages are to be updated every Monday. Write the job so that it still does good after half a year.</p>`,
      kind: 'doc',
      title: 'Scheduled task: packages',
facts: '<b>What you want</b><ul><li>Every Monday morning, before you begin</li><li>Not all packages at once: if something breaks, you want to know which one it was</li><li>At most as many as you can review on a Monday</li><li>Large leaps (from 3 to 4) aren\'t for the night, you want to decide those yourself</li><li>If the check is red, no pull request, only a note</li></ul>',
parts: [
  { id: 'when', label: 'When', rows: 1, need: [[['monday'], 'The day'], [{ number: true }, 'The time']] },
  { id: 'job', label: 'Job', rows: 3, need: [[['one', 'each', 'single'], 'One package per pull request'], [['check'], 'With the check'], [['at most', 'maximum', 'no more than'], 'With an upper limit']] },
  { id: 'not', label: 'Not', rows: 2, need: [[['large', 'major', 'leap'], 'Large leaps'], [['merge', 'main', 'red'], 'And what else it mustn\'t do']] },
  { id: 'back', label: 'What you read in the morning', rows: 2, need: [[['line', 'short', 'list'], 'Short'], [['nothing', 'none', 'no news'], 'What if there\'s nothing to do?']] }],
      solution: `when: Every Monday at 06:00.
job: Update outdated packages, one pull request for each package, at most three. Run npm run check for each one and put the result in the description.
not: No large leaps, for example from 3 to 4: only name them. Don't merge anything. If the check is red, no pull request, only a note.
back: A list with one line per package. If there's nothing to do, one line: "Nothing to do".`
    }
  ],
  quiz: [
    { q: 'Your scheduled job doesn\'t find anything. What should it report?', options: ['Nothing at all', 'One line, so that you know it ran', 'A page about how thoroughly it looked'], answer: 1, explain: 'Silence could also mean that it\'s broken.' },
    { q: 'Why one pull request per package?', options: ['If something breaks, you know at once which one it was', 'Because it looks like more work', 'Because Git demands it'], answer: 0, explain: 'And you can take over the good ones and leave the others.' },
    { q: 'You want to check every ten minutes whether today\'s pipeline is through. What fits?', options: ['A nightly job in the cloud', 'A calendar entry', 'A loop in the open session'], answer: 2, explain: 'For today, you don\'t need a plan for months.' }
  ],
  project:
  {
    id: 'on-a-schedule-p',
    title: 'Your weekly plan',
    instructions: `<p>Choose one or two jobs that should run by themselves.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The job and the rhythm', placeholder: '...', rows: 4 }, { label: '2. Where does it run?', placeholder: '...', rows: 4 }, { label: '3. What do you read, and when?', placeholder: '...', rows: 4 }, { label: '4. How do you notice that it no longer runs?', placeholder: '...', rows: 4 }, { label: '5. Expiry date', placeholder: '...', rows: 4 }],
    checklist: ['Together, they need less than ten minutes of my reading per week'],
    model: `<p><b>Job:</b> on the 1st, check all the links to sheet music shops.</p>
<p><b>Runs:</b> in the cloud, it only needs the pages.</p>
<p><b>Read:</b> one line, or a pull request with replacements.</p>
<p><b>Notice:</b> the line comes even if everything's fine. If it doesn't come, something's wrong.</p>
<p><b>Expiry:</b> summer.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
