window.LESSONS.push({
  id: 'cloud-agents',
  title: 'Cloud agents',
  summary: 'Handing off work that runs elsewhere.',
  sections: [
    {
      heading: 'Close the lid',
      html: `
<p>Agents in the cloud work on somebody else's computer: you hand over a task, close the laptop, and an hour later, there's a pull request. Each task gets its own fresh machine, so they can't get in each other's way.</p>
<div class="tbl"><table><tr><th></th><th>On your computer</th><th>In the cloud</th></tr><tr><td>Watching and steering</td><td>at once</td><td>possible, but slower</td></tr><tr><td>Your files and database</td><td>there</td><td>only what's in Git</td></tr><tr><td>Damage</td><td>can hit your computer</td><td>stays on the throwaway machine</td></tr><tr><td>Secrets</td><td>yours, careful!</td><td>only those you store there</td></tr><tr><td>Runs with the lid closed</td><td>no</td><td>yes</td></tr><tr><td>Good for</td><td>what's new and unclear</td><td>what's clear and well tested</td></tr></table></div>
`
    },
    {
      heading: 'What it needs from you',
      html: `
<p>A cloud agent can't quickly ask, and there's nobody next to it who knows "how you start this". So</p>
<ul><li><b>The project has to start with one command,</b> on an empty computer. That's the most frequent stumbling block</li><li><b>The brief has to be complete:</b> goal, place, limits, proof (Chapter 5)</li><li><b>The proof has to run there.</b> Whatever only works on your computer can't be checked by it</li><li><b>The network is limited.</b> Many only let packages through. Good (Lesson 12.4)!</li></ul>
<p>The big ones: Claude Code on the web, Codex Cloud, Grok Build's cloud agents, GitHub's Copilot. With Copilot, a session lasts at most 59 minutes: another reason for small tasks.</p>
`
    }
  ],
  exercises: [
    {
      id: 'cloud-agents-1',
      title: 'Cloud or here?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Cloud', 'Here'],
      items: [
      { text: '"Add a test for each of the 14 formatting functions"', bucket: 'Cloud', why: 'Clear, well checkable, boring' },
      { text: '"The page somehow feels sluggish"', bucket: 'Here', why: 'You\'ll want to look and talk about it' },
      { text: '"Update the package date-tools and repair what breaks"', bucket: 'Cloud', why: 'The tests decide' },
      { text: '"Why does the scale\'s export only fail on my computer?"', bucket: 'Here', why: 'The bug lives here' },
      { text: '"Repair issue 71, steps are in it"', bucket: 'Cloud', why: 'A good issue is a good brief' },
      { text: '"What should the page for stallholders look like?"', bucket: 'Here', why: 'Taste needs a conversation' }
    ]
    }
  ],
  quiz: [
    { q: 'What does a cloud agent usually fail at?', options: ['At programming, because only small models run there', 'At the project not starting on an empty computer', 'At the weather'], answer: 1, explain: 'One command for setting up is worth its weight in gold.' },
    { q: 'Which task do you keep on your own computer?', options: ['One where you want to look, talk and change your mind', 'One with a clear test, because you can then watch it turn green', 'A boring one'], answer: 0, explain: 'What\'s unclear needs short distances.' },
    { q: 'What\'s safer about the cloud?', options: ['Nothing', 'Everything: a cloud agent can\'t make mistakes that have consequences for you or your customers', 'Damage stays on a throwaway machine without your secrets'], answer: 2, explain: 'That doesn\'t replace a review of the result.' }
  ],
  project:
  {
    id: 'cloud-agents-p',
    title: 'Ready for the cloud?',
    instructions: `<p>Check whether a stranger's empty computer could build your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The commands from git clone to green tests', placeholder: '...', rows: 4 }, { label: '2. What\'s missing there? Secrets, data, programs?', placeholder: '...', rows: 4 }, { label: '3. A task that\'s clear enough', placeholder: '...', rows: 4 }, { label: '4. The complete brief for it', placeholder: '...', rows: 4 }, { label: '5. If you\'ve tried it: what came back?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tested the commands in an empty folder', 'No real secret is needed for the tests'],
    model: `<p><b>Commands:</b> git clone, npm ci, npm run check. Three!</p>
<p><b>Missing:</b> the photos. For the tests, three small ones are enough, they're in test/photos.</p>
<p><b>Task:</b> "Spelling mistakes in all concert texts. Only change text, no dates."</p>
<p><b>Came back:</b> 11 corrections, 2 of them wrong ("Händel" became "Handel"). Rule added.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
