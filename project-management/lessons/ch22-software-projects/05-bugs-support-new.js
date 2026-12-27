window.LESSONS.push({
  id: 'bugs-support-new',
  title: 'Bugs, support and new work',
  summary: 'Sharing capacity.',
  sections: [
    {
      heading: 'The invisible half',
      html: `
<p>The plan says: 40 stories, 10 weeks. Nobody's thought about the fact that the team has <i>had</i> a product since March, with customers who ring up. Bugs, questions, small wishes, an update that has to be done. In many teams, that's 30 to 50% of the time. If it isn't in the plan, then it's in the delay.</p>
<p>Three kinds of work, three questions:</p>
<ul><li><b>New:</b> what brings customers something?</li><li><b>Repair:</b> what's broken, and how badly?</li><li><b>Maintain:</b> what do we do so that nothing breaks (updates, tidying up)?</li></ul>
`
    },
    {
      heading: 'Not every bug is urgent',
      html: `
<p><b>Severity</b> (how bad is it?) and <b>priority</b> (how soon do we do it?) are two different things:</p>
<div class="tbl"><table><tr><th>Example</th><th>Severity</th><th>Priority</th></tr><tr><td>Nobody can order</td><td>high</td><td>at once</td></tr><tr><td>Crashes if you enter 9,999 pots</td><td>high</td><td>low: nobody does</td></tr><tr><td>Rosa's name on the start page is spelled wrong</td><td>low</td><td>today!</td></tr><tr><td>The colour is slightly off</td><td>low</td><td>some time</td></tr></table></div>
<p>The project team decides on it once a week together, in ten minutes. This is called <b>triage</b>, like in an emergency department. And it includes the honest answer: <b>"We won't fix this."</b></p>
`
    },
    {
      heading: 'Ways of sharing',
      html: `
<ul><li><b>A fixed share:</b> 60% new, 25% repair, 15% maintenance. The numbers come from the last weeks, not from the gut.</li><li><b>A guard:</b> one person per week takes in everything that arrives, the others have peace. Takes turns.</li><li><b>Zero-bug policy:</b> either fix it now or close it. No list with 300 bugs that nobody ever reads.</li></ul>
`,
      tip: 'Count for two weeks, with tally marks, what the time really goes on. The number nearly always surprises everybody, and after that nobody argues any more about whether support "takes time".'
    }
  ],
  exercises: [
    {
      id: 'bugs-support-new-1',
      title: 'Triage',
      instructions: `<p>Six bugs. Decide for each: "now", "next sprint" or "won't fix". Read the notes.</p>`,
      kind: 'board',
      cards: `W1 | Orders disappear if two come at the same time | bug | - | New | | text=Twice last week. A customer stood there without a plant.
W2 | App crashes with 9,999 pots | bug | - | New | | text=Noor found it when testing. No customer has ever ordered more than 12.
W3 | "Welcom" on the start page | bug | - | New | | text=Everybody sees it. Takes five minutes.
W4 | List loads in 4 seconds instead of 2 | bug | - | New | | text=Annoying, but it works. About half a day of work.
W5 | Wrong picture for the fig | bug | - | New | | text=Two customers have asked. An hour of work.
W6 | Looks odd on a phone from 2013 | bug | - | New | | text=One customer in the last year.`,
      columns: 'New | Now | Next sprint | Won\'t fix', can: ['move'],
      goals: [
      { t: 'What costs customers something, or takes five minutes and is seen by everybody, is done now', f: function (s, h) { return (['W1','W3'].every(i => h.col(i) === 'Now')); } },
      { t: 'What\'s annoying but works comes in the next sprint', f: function (s, h) { return (['W4','W5'].every(i => h.col(i) === 'Next sprint')); } },
      { t: 'What practically nobody will ever notice is honestly closed', f: function (s, h) { return (['W2','W6'].every(i => h.col(i) === "Won't fix")); } }
    ],
      ask: [
      { q: 'W2 crashes, W3 is a missing letter. Why does W3 come first?', options: [['Because everybody sees W3 every day and nobody will ever experience W2', 'Severity isn\'t priority.'], ['That\'s a mistake, crashes always come first', 'Even if they never happen to anybody?'], ['Because it\'s easier to repair', 'That\'s only part of it.']], answer: 0 }
    ],
      solution: `move W1 to Now
move W3 to Now
move W4 to Next sprint
move W5 to Next sprint
move W2 to Won't fix
move W6 to Won't fix`
    },
    {
      id: 'bugs-support-new-2',
      title: '"Why\'s there nothing new?"',
      instructions: `<p>Rosa: "For three weeks there's been nothing new in the app. What are they doing?" You know: 60% of the time went on questions and bugs. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"They\'re very busy."', why: 'That\'s what everybody says.' },
      { text: '"Of 60 days, 36 went on questions and bugs, more than half of them about opening hours and the search. If we fix those two, we\'ll get about 15 days back every three weeks."', why: 'Numbers, a cause, a proposal.' },
      { text: '"Bugs are part of it."', why: 'True. And next month?' },
      { text: '"We need more people."', why: 'Perhaps. But perhaps just opening hours on the start page.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'A misspelled name on the start page: severity and priority?', options: ['High and high', 'Low severity, high priority', 'High severity, low priority', 'Low and low'], answer: 1, explain: 'Not bad, but everybody sees it.' },
    { q: 'What\'s triage?', options: ['A test procedure', 'Sorting together, quickly and regularly: now, later or not at all', 'A kind of database', 'A meeting with customers'], answer: 1, explain: 'Including an honest "We won\'t fix this".' },
    { q: 'Support takes up 40% of the time, but the plan doesn\'t mention it. What happens?', options: ['Nothing', 'The team gets faster', 'The new work takes much longer than planned', 'Support gets cheaper'], answer: 2, explain: 'What isn\'t in the plan is in the delay.' }
  ],
  project:
  {
    id: 'bugs-support-new-p',
    title: 'Your three kinds of work',
    instructions: `<p>Look at last week (work, household, club).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What was new, what was repair, what was maintenance? In hours', placeholder: '...', rows: 4 }, { label: '2. How does that differ from what you\'d planned?', placeholder: '...', rows: 4 }, { label: '3. Which repair comes again and again? What would remove its cause?', placeholder: '...', rows: 4 }, { label: '4. Your split for next week', placeholder: '...', rows: 4 }],
    checklist: ['The three add up to the real week', 'I found something that keeps coming back', 'Maintenance isn\'t 0'],
    model: `<p><b>Household, 14 hours.</b> New: 1 (curtains). Repair: 5 (tap, bicycle, lost key, lost key, lost key). Maintenance: 8.</p>
<p><b>Planned:</b> three hours for the balcony.</p>
<p><b>Comes back:</b> the key. A hook, see last lesson but one.</p>
<p><b>Next week:</b> new 3, repair 2, maintenance 8, and one hour in which nobody wants anything.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
