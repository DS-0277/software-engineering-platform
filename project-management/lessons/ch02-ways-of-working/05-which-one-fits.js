window.LESSONS.push({
  id: 'which-one-fits',
  title: 'Which one fits?',
  summary: 'Five questions that lead to a sensible choice, and the wrong reasons to choose.',
  sections: [
    {
      heading: 'Five questions',
      html: `
<p>You don't choose a way of working because it is modern. You choose it by looking at the work.</p>
<ol><li><b>How much do we know?</b> Has somebody here done it before? Do we know what people want?</li><li><b>What does a change cost later?</b> A click, or a week with a hammer?</li><li><b>What do rules and contracts demand?</b> Some authorities want the full plan before the first step.</li><li><b>Can we show something early?</b> Half a bridge helps nobody. Half an app can.</li><li><b>How do the people work?</b> Is the team together for a long time? Has the customer time to look at something every two weeks?</li></ol>
<p>Much unknown, cheap changes and early results: work in small steps. Much known, expensive changes, strict rules: plan ahead. Mixed answers: split the project up.</p>
`
    },
    {
      heading: 'Wrong reasons',
      html: `
<p>These sentences come up often, and none of them is about the work:</p>
<ul><li>"Everybody does Scrum now."</li><li>"We have always done it like this."</li><li>"Agile, because we have no time for a plan."</li><li>"A detailed plan, so that the boss calms down."</li></ul>
<p>The last one is understandable. But a detailed plan for unknown work gives you false calm. When it breaks in week three, trust breaks with it.</p>
`
    },
    {
      heading: 'You may change your mind',
      html: `
<p>A choice at the start is a guess too. Often a project starts with much unknown and gets clearer. Then you begin in small steps and plan ahead later, when you know what is needed. Look at the choice again when something large changes, and say aloud that you are changing it.</p>
<div class="home-box"><b>At a real job</b><p>Most companies have a house style. You won't always choose. But inside it there is almost always room: short steps inside one phase, a fixed point inside a sprint, a first version before the big contract. Ask for the reason behind a rule before you fight it.</p></div>
`
    }
  ],
  exercises: [
    {
      id: 'which-one-fits-1',
      title: 'A choice with numbers',
      instructions: `<p>Five questions, three projects. Each question gets 1 to 5 points: <b>5 means "speaks for small steps"</b>, 1 means "speaks for planning ahead". Not every question is equally important, so they have a weight.</p>
<p>Work out the weighted average of each project in row 8 and see where it points.</p>`,
      kind: 'sheet',
      sheet: `Question | Weight | Foundation of the café | Ordering app | Move to new cash registers
How much is unknown? | 3 | 1 | 5 | 2
Are later changes cheap? | 3 | 1 | 4 | 2
Do the rules leave room? | 1 | 1 | 4 | 3
Can we show something early? | 2 | 1 | 5 | 4
Is the customer available? | 1 | 3 | 4 | 3
.
Weighted average
!width A 230
!width C 160
!width E 180
!format C8:E8 0.0
!input C8:E8`,
      goals: [
      { t: 'C8 works out the weighted average of the foundation: points times weight, added up, divided by the sum of the weights', f: function (s, h) { return (h.is('C8', '=SUMPRODUCT($B$2:$B$6,C2:C6)/SUM($B$2:$B$6)')); } },
      { t: 'D8 and E8 do the same for the other two projects', f: function (s, h) { return (['D','E'].every(c => h.is(c + '8', '=SUMPRODUCT($B$2:$B$6,' + c + '2:' + c + '6)/SUM($B$2:$B$6)'))); } }
    ],
      ask: [
      { q: 'The cash registers get 2.6. What does that tell you?', options: [['Look at the single questions: showing something early is possible, but changes are expensive. A mix could fit', 'You could move one shop first, learn, and then plan the other two in detail.'], ['It has to be done in small steps', '2.6 is close to the middle, not at the top.'], ['It has to be planned ahead', 'Not clearly. Look at the single questions.']], answer: 0 }
    ],
      hint: 'SUMPRODUCT multiplies two columns line by line and adds it up: <code>=SUMPRODUCT($B$2:$B$6,C2:C6)/SUM($B$2:$B$6)</code>. The dollar signs keep the weights in place when you copy the formula.',
      solution: `C8: =SUMPRODUCT($B$2:$B$6,C2:C6)/SUM($B$2:$B$6)
fill C8 to D8:E8`
    },
    {
      id: 'which-one-fits-2',
      title: 'The boss wants a date',
      instructions: `<p>A manager says: "I don't care about agile. I need to know on Monday what the app can do in October, and what it costs." The app is new for everybody. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You write a detailed plan until October.', why: 'It would be invented, and in October it would be held against you.' },
      { text: '"The money and October are fixed. By then people can order and pay in one shop. What comes on top of that, we decide every two weeks together with you."', why: 'The manager gets date, cost and a core that you can promise, and a seat at the table for the rest.' },
      { text: '"Ask the team."', why: 'The team can\'t promise it either. Bringing this together is your job.' },
      { text: '"In agile projects there are no dates."', why: 'This ends the conversation, and it isn\'t true either.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which of these is a good reason to work in small steps?', options: ['It is modern', 'There is no time for a plan', 'Much is unknown, and changes are cheap', 'The team is small'], answer: 2, explain: 'Look at the work, not at the fashion.' },
    { q: 'The answers to the five questions differ from part to part. What do you do?', options: ['Take the average', 'Ask the sponsor which way they like best', 'Split the project and choose for each part', 'Plan everything ahead to be safe'], answer: 2, explain: 'A weighted average helps you to compare. It must not hide that the parts are different.' },
    { q: 'A project that began in small steps gets clearer after three months. What now?', options: ['Stay with it, a choice is a choice', 'Plan the rest ahead if that fits better now, and say so openly', 'Start again from the beginning', 'Change it quietly'], answer: 1, explain: 'The choice belongs to the work, and the work has changed.' }
  ],
  project:
  {
    id: 'which-one-fits-p',
    title: 'Choose for your project',
    instructions: `<p>Take the project that you described in Lesson 1.4, or another real one. Answer the five questions for it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How much is known, and how much is unknown?', placeholder: '...', rows: 4 }, { label: '2. What would be expensive to change later?', placeholder: '...', rows: 4 }, { label: '3. Which rules or contracts are there?', placeholder: '...', rows: 4 }, { label: '4. What could you show to somebody after a quarter of the time?', placeholder: '...', rows: 4 }, { label: '5. Your choice, in one sentence with "because"', placeholder: '...', rows: 4 }],
    checklist: ['My answers are about this project, not about projects in general', 'I split the project if the answers differ', 'My "because" is about the work, not about fashion', 'I know what would make me change my choice'],
    model: `<p><b>Project:</b> a small workshop in my garage.</p>
<p><b>Known:</b> walls and shelves, I have done that. <b>Unknown:</b> how I will really work in there.</p>
<p><b>Expensive to change:</b> electricity and the position of the workbench on the wall.</p>
<p><b>Rules:</b> an electrician must check the new line.</p>
<p><b>To show early:</b> a table and a lamp, after one weekend.</p>
<p><b>Choice:</b> I work in small steps for the arrangement, and I plan the electricity ahead, <b>because</b> I only find out by working where I need light, but I don't want to open the wall twice. So: a month with lamps on a long cable first, then the electrician.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
