window.LESSONS.push({
  id: 'fix-risks',
  title: 'Fix-it set: registers',
  summary: 'Five registers that protect nobody.',
  sections: [
    {
      heading: 'Five tables, no protection',
      html: `
<p>Five projects, five registers. Each of them exists because somebody demanded it, and none of them would have prevented anything. Repair one row in each.</p>
<p>First, a warm-up: find the four cells that are no use.</p>
`,
      tip: 'The quickest test for a register: cover up the first column. Can you still tell what will be done, by whom, until when? Then it\'s good.'
    }
  ],
  exercises: [
    {
      id: 'fix-risks-1',
      title: 'Ticket 1: One word',
      instructions: `<p>The register of the website says "Risk: photos". That's all. Write the whole sentence.</p>`,
      kind: 'doc',
      title: 'Risk 3',
facts: '<b>What Milo tells you</b><p>"The photographer is a friend and does it for free, in the evenings. If something else comes up, we come last. Without photos, the pages can\'t go online on 1 June."</p>',
parts: [{ id: 'r', label: 'The risk', rows: 3, start: 'Photos.', need: [[{ all: ['because'] }, 'Begins with the cause (because ...)'], [{ all: ['may'] }, 'Names the event (... may ...)'], [{ all: ['so that'] }, 'Names the effect (so that ...)'], [['1 june', 'june 1', 'online'], 'What it does to the project']] }],
      solution: `r: Because the photographer works for free in the evenings, the photos may come late, so that the pages can't go online on 1 June.`
    },
    {
      id: 'fix-risks-2',
      title: 'Ticket 2: "Keep an eye on it"',
      instructions: `<p>"Because only Mina knows the app, work may stop if she falls ill." Good sentence. Measure: "Keep an eye on it." Owner: "Team." Make it better.</p>`,
      kind: 'doc',
      title: 'Risk 1: only Mina knows the app',
facts: '<b>What is possible</b><ul><li>Lee has two half days in the next week and knows the technology.</li><li>Mina could write down how to put a new version on the tablet: about three hours.</li><li>Today is 5 April.</li></ul>',
parts: [{ id: 'm', label: 'Measure with date', rows: 3, start: 'Keep an eye on it.', need: [[['lee'], 'Who learns it from Mina'], [['write', 'written', 'show', 'shows', 'learn', 'explain'], 'What exactly happens'], [{ date: true }, 'By when'], [{ not: ['keep an eye'] }, 'Without "keep an eye on it"']] }, { id: 'o', label: 'Owner', rows: 1, start: 'Team', need: [[['mina', 'lee'], 'One name'], [{ not: ['team'] }, 'Not the team']] }],
      solution: `m: Mina writes down how a new version gets onto the tablet, and Lee does it once alone by 16 April, with Mina beside them.
o: Mina`
    },
    {
      id: 'fix-risks-3',
      title: 'Ticket 3: Everything is red',
      instructions: `<p>In this register, everything has impact 5, "to be on the safe side". So everything is red, and nobody knows where to begin. The agreed scale: impact 1 under $500, 2 under $1,500, 3 under $4,000, 4 under $10,000, 5 above. Give column D the right marks and work out the rank in E.</p>`,
      kind: 'sheet',
      sheet: `Risk | Likelihood | Damage | Impact | Rank
Rain on the opening day | 4 | 900 | 5 | .
Kitchen builder bankrupt | 1 | 13000 | 5 | .
Second emergency exit | 4 | 2800 | 5 | .
Wrong colour of the chairs | 4 | 200 | 5 | .
Frame has to be replaced | 2 | 9000 | 5 | .
!format C2:C6 $#,##0
!width A 260
!input D2:E6`,
      goals: [
      { t: 'Column D follows the scale', f: function (s, h) { return (h.v('D2') === 2 && h.v('D3') === 5 && h.v('D4') === 3 && h.v('D5') === 1 && h.v('D6') === 4); } },
      { t: 'Column E: likelihood times impact', f: function (s, h) { return ([2,3,4,5,6].every(r => h.is('E' + r, '=B' + r + '*D' + r))); } }
    ],
      ask: [
      { q: 'What do you begin with?', options: [['The colour of the chairs, it is the most likely', 'Likely and harmless.'], ['The bankruptcy, it\'s the most expensive', 'It gets its own look (pay only after delivery). But not first.'], ['The second emergency exit: rank 12, and one conversation would settle it', 'Large and cheap to deal with: the best place to start.']], answer: 2 }
    ],
      solution: `D2: 2
D3: 5
D4: 3
D5: 1
D6: 4
E2: =B2*D2
fill E2 to E3:E6`
    },
    {
      id: 'fix-risks-4',
      title: 'Ticket 4: Plan B without a trigger',
      instructions: `<p>"If the band cancels, we'll look for another one." The band did cancel two days before. There was no other one left. Write the plan so that it would have worked.</p>`,
      kind: 'doc',
      title: 'Risk 4: the band',
facts: '<b>What was possible</b><ul><li>The school choir would sing for $150, but needs ten days to prepare.</li><li>The band had promised to sign by 1 May. They never did.</li><li>Festival: 15 May.</li></ul>',
parts: [{ id: 'b', label: 'Plan B', rows: 2, start: 'We\'ll look for another one.', need: [[['choir'], 'Who steps in?'], [['150', '$'], 'What it costs']] }, { id: 't', label: 'Trigger', rows: 2, need: [[['sign', 'signed', 'signature', 'contract'], 'The sign you can see'], [{ date: true }, 'The date at which you switch, early enough for the ten days']] }],
      solution: `b: The school choir sings for $150. Milo asks them now to keep the day free.
t: If the band hasn't signed by 2 May, we book the choir on the same day.`
    },
    {
      id: 'fix-risks-5',
      title: 'Ticket 5: The dear protection',
      instructions: `<p>Four measures were approved. Work out which of them are worth it (expected value without the measure, minus the expected value with it, minus its price).</p>`,
      kind: 'sheet',
      sheet: `Risk | Damage | Chance before | Chance after | Price of the measure | Worth it by
Chairs in the wrong colour | 200 | 40% | 0% | 350 | .
Timber late | 5000 | 30% | 3% | 400 | .
Rain at the opening | 900 | 45% | 10% | 100 | .
Till breaks down | 600 | 10% | 5% | 250 | .
!format B2:B5 $#,##0
!format C2:D5 0%
!format E2:F5 $#,##0;-$#,##0
!width A 260
!width E 170
!input F2:F5`,
      goals: [
      { t: 'Column F: damage times (chance before minus chance after), minus the price', f: function (s, h) { return ([2,3,4,5].every(r => h.is('F' + r, '=B' + r + '*(C' + r + '-D' + r + ')-E' + r))); } }
    ],
      ask: [
      { q: 'Which two measures would you cancel?', options: [['Chairs and till. They cost more than they protect', 'Accept these two risks and put the money somewhere else.'], ['Timber and rain', 'Those are the two that are worth it.'], ['None, safety first', 'Then the money is missing where it would really help.']], answer: 0 }
    ],
      hint: '<code>=B2*(C2-D2)-E2</code>',
      solution: `F2: =B2*(C2-D2)-E2
fill F2 to F3:F5`
    }
  ],
  quiz: [
    { q: 'What is the quickest test for a risk register?', options: ['Counting the rows', 'Covering up the first column: can you still see who does what by when?', 'Looking at the colours', 'Asking the auditor'], answer: 1, explain: 'If it says "keep an eye on it", it fails.' },
    { q: 'All the risks are red. What does that tell you?', options: ['The project is lost', 'The scale isn\'t being used, and nobody can see where to begin', 'The team is careful', 'More money is needed'], answer: 1, explain: 'Fix what 1, 3 and 5 mean, in days and dollars.' },
    { q: 'Plan B needs ten days to prepare. When must its trigger be?', options: ['On the day of the event', 'As soon as something goes wrong', 'At least ten days before, better a few more', 'One day before'], answer: 2, explain: 'Otherwise plan B exists only on paper.' }
  ],
  project:
  {
    id: 'fix-risks-p',
    title: 'The one-page register',
    instructions: `<p>Put together a register for the café: the five risks that you think are the most important. On one page.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five rows with sentence, rank, owner, measure and date, trigger', placeholder: '...', rows: 4 }, { label: '2. Which one is accepted, and how large is the reserve for it?', placeholder: '...', rows: 4 }, { label: '3. Which chance (good surprise) stands in it?', placeholder: '...', rows: 4 }, { label: '4. How does Rosa find out about it? What does she have to read, what not?', placeholder: '...', rows: 4 }],
    checklist: ['One page', 'Each row passes the cover test', 'At least one chance is on it', 'Rosa sees the top three and what she has to decide'],
    model: `<p><b>1 (12).</b> Because the kitchen has to be accepted by the town, a second exit may be demanded, so that a wall is opened. <b>Tom</b> shows the drawing to Ms Lind by 5 March. Trigger: no answer by 12 March, then I call her. <b>2 (12).</b> Timber from one sawmill ... <b>Tom</b> orders by 25 January, storage $400. <b>3 (10).</b> Oven ... <b>Omar</b>, rental oven reserved by 24 March. Trigger: no delivery note by 9 April. <b>4 (6).</b> Rock in the ground ... <b>accepted</b>, $1,200 in the reserve. Over by 20 February. <b>5 (chance).</b> The town may support timber buildings, $4,000. <b>Tess</b> sends the form by 31 January.</p>
<p><b>Rosa</b> gets three lines in the monthly report: the top three, what we're doing, and what she has to decide. The table is in the folder.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
