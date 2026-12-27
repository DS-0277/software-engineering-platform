window.LESSONS.push({
  id: 'decision-rights',
  title: 'Sponsor and decision rights',
  summary: 'Who decides what, when to ask upwards, and what a good sponsor does.',
  sections: [
    {
      heading: 'The person behind the project',
      html: `
<p>The <b>sponsor</b> gives the project its reason and its money, and stands up for it when others want the people or the budget. Without a sponsor, you are pushing a car uphill alone.</p>
<p>What you may expect: quick decisions, open doors to other departments, and an open ear for bad news. What the sponsor may expect from you: no surprises, and decisions prepared so well that they take five minutes.</p>
<p>If you don't have a sponsor, look for one before you look for anything else. "The management" isn't a sponsor. A sponsor has a first name.</p>
`
    },
    {
      heading: 'Three levels of decisions',
      html: `
<p>Most quarrels in projects aren't about <i>what</i> is right but about <i>who may say it</i>. Clear it up on the first day, in three steps:</p>
<div class="tbl"><table><tr><th>Level</th><th>Decides alone about</th><th>At the café</th></tr><tr><td><b>Team</b></td><td>How the work is done</td><td>Tom: screws or bolts</td></tr><tr><td><b>Project manager</b></td><td>Everything within the agreed limits</td><td>You: purchases up to $2,000, delays up to 3 days</td></tr><tr><td><b>Sponsor</b></td><td>Goal, large money, large dates, stopping</td><td>Rosa: a second terrace, a later opening</td></tr></table></div>
<p>The numbers in the middle are the <b>tolerance</b>: within them you act freely, and as soon as you <i>expect</i> to go beyond them, you speak up. Not when it has happened. When you see it coming.</p>
`
    },
    {
      heading: 'Escalating is not telling tales',
      html: `
<p>To <b>escalate</b> means to take a decision to the level where it belongs. Many wait too long, because it feels like failing. But a decision that lies around for three weeks costs more than an awkward talk.</p>
<p>A good escalation has four sentences:</p>
<ol><li><b>What:</b> "The oven comes three weeks later than promised."</li><li><b>What it means:</b> "We would open without a kitchen."</li><li><b>What is possible:</b> "Rent an oven for $900, or open later."</li><li><b>What I need:</b> "I recommend renting. Can you decide by Thursday?"</li></ol>
`,
      tip: 'If somebody has to decide above you, tell the people around you first that you are going there. Nobody likes to hear from the boss that somebody has complained.'
    }
  ],
  exercises: [
    {
      id: 'decision-rights-1',
      title: 'Four sentences',
      instructions: `<p>Put the parts of a good escalation in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['What has happened', 'What it means for the goal', 'Which ways are possible, with their price', 'What you recommend, and until when you need a decision']
    },
    {
      id: 'decision-rights-2',
      title: 'Two bosses',
      instructions: `<p>Rosa wants the counter on the left side. Omar, who runs the purchasing, tells the carpenter: "On the right, that is cheaper." The carpenter asks you. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You tell the carpenter to listen to Rosa and say nothing to Omar.', why: 'Omar hears about it on the site, and you have a new problem.' },
      { text: 'You call both together for five minutes: how much cheaper is it, and is it worth it to Rosa? Then the carpenter gets one answer from one person: you.', why: 'The decision is made by those who may make it, and orders come from one place only.' },
      { text: 'You let the carpenter decide.', why: 'The carpenter doesn\'t know why the two want different things.' },
      { text: 'You choose the middle.', why: 'That is nobody\'s wish, and it looks like it.' }
    ],
      answer: 1,
      explain: 'When several people give orders to a supplier, the supplier picks the one that is easiest, or sends a bill for both.'
    }
  ],
  quiz: [
    { q: 'What is a tolerance?', options: ['Patience with difficult people', 'An agreed limit within which the project manager decides alone', 'A mistake that may happen', 'The reserve in the budget'], answer: 1, explain: 'It is the reason why the sponsor doesn\'t have to be asked about everything.' },
    { q: 'When do you escalate?', options: ['When the limit has been exceeded', 'As soon as you expect that it will be exceeded', 'At the next monthly meeting', 'When everybody agrees'], answer: 1, explain: 'Early, there are still several ways. Late, there is often only one.' },
    { q: 'What makes a good sponsor?', options: ['Being present every day', 'Knowing every detail', 'Giving direction and money, deciding quickly, and standing up for the project', 'Leaving the project manager alone'], answer: 2, explain: 'And you help by preparing decisions well.' }
  ],
  project:
  {
    id: 'decision-rights-p',
    title: 'A page of rights',
    instructions: `<p>Write down the decision rights for the app test (ten weeks, $8,000, Mina, Ida, you, Rosa).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What does the team decide alone? Three examples', placeholder: '...', rows: 4 }, { label: '2. What do you decide? With limits in money and days', placeholder: '...', rows: 4 }, { label: '3. What does only Rosa decide?', placeholder: '...', rows: 4 }, { label: '4. How do you reach Rosa if it is urgent, and what happens if Rosa can\'t be reached?', placeholder: '...', rows: 4 }],
    checklist: ['Every level has real examples', 'My limits are numbers', 'There is a way for urgent cases', 'Mina and Ida would find it fair'],
    model: `<p><b>The team:</b> how the app is built, which words are on the buttons, where the shelf for the orders stands.</p>
<p><b>Me:</b> which function comes next. Expenses up to $500. Moving something by up to one week.</p>
<p><b>Rosa:</b> more money, a second shop, stopping early, everything that touches prices.</p>
<p><b>Urgent:</b> I call. If Rosa doesn't answer within half a day, Tess decides about anything up to $1,500. We have both agreed on that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
