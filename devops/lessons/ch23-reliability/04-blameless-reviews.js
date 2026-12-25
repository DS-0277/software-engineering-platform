window.LESSONS.push({
  id: 'blameless-reviews',
  title: 'Blameless reviews',
  summary: 'What the outage can teach you, if nobody needs to be afraid.',
  sections: [
    {
      heading: 'Why without blame?',
      html: `
<p>"Ben deleted the database." End of the review? Then everybody learns one thing: next time, better keep quiet. <b>Blameless</b> means: we assume that everyone acted sensibly with what they knew at that moment. The question is not "Who?", but <b>"Why was that possible, and why did it seem right?"</b></p>
<ul><li>Why did the staging console look the same as the production one?</li><li>Why could a single command delete it?</li><li>Why did it take 40 minutes for us to notice?</li></ul>
<p>This is not kindness. It is the only way to get the truth.</p>
`
    },
    {
      heading: 'What goes into it',
      html: `
<ol><li><b>Summary</b>: three sentences that the kitchen understands too.</li><li><b>Effect</b>: how many guests, for how long, how much of the budget?</li><li><b>Timeline</b>: facts with times. Also: when could we have noticed?</li><li><b>Contributing causes</b>: several! There is almost never just one.</li><li><b>What went well</b>: this must remain as it is.</li><li><b>Actions</b>: few, small, each with a name and a date.</li></ol>
`
    },
    {
      heading: 'Several causes',
      html: `
<p>Ask "Why?" several times, but do not stop at one line. An outage needs several holes, one behind the other: the bug <b>and</b> the missing test <b>and</b> the canary that was skipped <b>and</b> the alarm that came too late. Each hole is a place where you can stop the next one.</p>
`
    },
    {
      heading: 'Actions that get done',
      html: `
<p>"Be more careful" is not an action. "Improve monitoring" is not one either. A good action changes the system, fits into a week, has a name and a date, and goes on the same board as all other work. Three that get done are better than twelve that do not.</p>
`,
      tip: 'Read old reviews aloud, once a month, over cake. It is the cheapest training there is, and shows new colleagues that one may talk about mistakes here.'
    }
  ],
  exercises: [
    {
      id: 'blameless-reviews-1',
      title: 'The review of 4 November',
      instructions: `<p>Notes from the channel: "14:02 release 1.6.0 (Ben). 14:07 first complaints on social media. 14:31 Ann sees them by chance. 14:33 no alarm? It was silenced since Monday because of maintenance. 14:40 rollback doesn't work, the pipeline demands a review, nobody is there. 14:58 Cleo comes back from lunch and approves. 15:01 good again." Write the core of the review.</p>`,
      kind: 'decision',
      prompts: [{ label: 'Summary', placeholder: 'Three sentences', rows: 4 }, { label: 'How long until noticed, how long until repaired?', placeholder: 'From the timeline', rows: 4 }, { label: 'Contributing causes', placeholder: 'At least three', rows: 4 }, { label: 'Two actions', placeholder: 'With a name and a date', rows: 4 }],
      checklist: ['Nobody is presented as the guilty person', 'The causes contain the silenced alarm and the blocked rollback', 'Both actions change the system'],
      model: `<p><b>Summary:</b> On 4 November, about a third of all orders failed for 59 minutes after a release. We only learned of it by chance, because the alarm was silenced. The rollback was delayed by 18 minutes because the pipeline demands a review for it too.</p>
<p><b>Times:</b> 29 minutes until somebody noticed, 30 more until it was repaired.</p>
<p><b>Contributing causes:</b></p>
<ol><li>1.6.0 contains an error that only appears with several products. No test covers that.</li><li>The release went to all guests at once, without a canary.</li><li>The silence from Monday's maintenance had no end.</li><li>The rule "a review for each change" makes no exception for rollbacks.</li></ol>
<p><b>Actions:</b></p>
<ol><li>Silences last at most 4 hours, the tool enforces this. (Ann, 11 November)</li><li>A rollback to a version that has already been live needs no review. (Cleo, 13 November)</li></ol>`,
      hint: 'Go back to the lesson and use its words.'
    }
  ],
  quiz: [
    { q: 'What does "blameless" mean?', options: ['Mistakes have no consequences at all', 'Names must never be mentioned', 'One asks why it was possible and seemed right, not who is guilty', 'The review is secret'], answer: 2, explain: 'With fear, the most important facts are missing from the review.' },
    { q: 'Which action is the best?', options: ['"Everybody should be more careful with releases"', '"Improve monitoring"', '"Silences end automatically after 4 hours. Ann, by 11 November"', '"Talk to Ben"'], answer: 2, explain: 'It changes the system, it is small, and has a name and a date.' },
    { q: 'How many causes does a review usually find?', options: ['Exactly one, the root cause', 'Several that came together', 'None', 'As many as there are people involved'], answer: 1, explain: 'And each one is a place at which you could have stopped it.' }
  ],
  project:
  {
    id: 'blameless-reviews-p',
    title: 'A review of your own',
    instructions: `<p>Choose a mishap of your own (a missed train, a burnt cake, a lost file) and write a blameless review about it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Timeline |', placeholder: '', rows: 4 }, { label: 'Three contributing causes |', placeholder: '', rows: 4 }, { label: 'What went well? |', placeholder: '', rows: 4 }, { label: 'One action that changes the system |', placeholder: '', rows: 4 }],
    checklist: ['"I should have been more careful" does not appear'],
    model: `<p><b>Burnt cake.</b> 15:00 in the oven. 15:10 telephone call. 15:50 smoke.</p>
<p><b>Causes:</b> 1. The oven has no timer, and I relied on my memory. 2. The telephone is in another room, where one smells nothing. 3. The recipe says "about 40 minutes", but our oven is hotter.</p>
<p><b>Went well:</b> The smoke detector rang, and the window was open.</p>
<p><b>Action:</b> A magnetic timer hangs on the oven door, and one can only close the door by touching it. (Me, by Saturday)</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
