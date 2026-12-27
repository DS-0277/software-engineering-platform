window.LESSONS.push({
  id: 'fix-scope',
  title: 'Fix-it set: scope',
  summary: 'Five documents from other projects at Fern & Field. Each has a mistake that would become expensive.',
  sections: [
    {
      heading: 'How to use a fix-it set',
      html: `
<p>In this kind of lesson there is nothing new. You get five pieces of work that look finished. Each one hides a mistake that you know from this chapter. Look first, think, and only then change something.</p>
<p>Before you start, a warm-up: find the vague words in a real list of requirements.</p>
`,
      tip: 'If you get stuck, go back to the lesson. Looking it up isn\'t cheating, it\'s what you would do at work.'
    }
  ],
  exercises: [
    {
      id: 'fix-scope-1',
      title: 'Ticket 1: The perfect website',
      instructions: `<p>Milo wrote this requirement for the new website. The developer has already asked three times what it means. Make two clear requirements out of it.</p>`,
      kind: 'doc',
      title: 'Website',
facts: '<b>What Milo says when you ask</b><p>"If somebody looks for a plant, it has to be there right away, two seconds at most. And my mother has to be able to use it. She is 74. If she finds the opening hours without calling me, I\'m happy. Say, within one minute."</p>',
parts: [{ id: 'a', label: 'R1, instead of "The search is super fast"', rows: 2, start: 'The search is super fast.', need: [[{ all: ['2 seconds'] }, 'The time that Milo names'], [{ not: ['super', 'fast'] }, 'No vague word']] },
{ id: 'b', label: 'R2, instead of "The website is intuitive for all"', rows: 2, start: 'The website is intuitive for all.', need: [[['opening hours'], 'What people should find'], [{ all: ['minute'] }, 'In what time'], [{ not: ['intuitive', 'easy', 'simple'] }, 'No vague word']] }],
      solution: `a: When somebody searches for a plant, the result appears within 2 seconds.
b: 4 of 5 people over 70 find the opening hours within one minute, without help.`
    },
    {
      id: 'fix-scope-2',
      title: 'Ticket 2: The greenhouse roof',
      instructions: `<p>Somebody wrote a scope statement for a new greenhouse roof. The price was too low by a third in the end. Look at the notes: what isn't mentioned anywhere?</p>`,
      kind: 'doc',
      title: 'Scope: new roof',
facts: '<b>From the diary of the project</b><ul><li>Week 2: "Who takes the old glass away? 2 tons!"</li><li>Week 3: "Where do the plants go in the meantime? The roof is open for 9 days."</li><li>Week 5: "The town wants a calculation for the snow."</li></ul>',
parts: [{ id: 'in', label: 'We deliver', rows: 3, start: 'New roof made of safety glass, 120 square metres.', need: [[['old glass', 'removal', 'taken away', 'disposal', 'remove'], 'What happens to the old roof'], [['plants', 'shelter', 'moved'], 'What happens to the plants'], [['calculation', 'snow', 'permission'], 'What the town wants']] },
{ id: 'out', label: 'We don\'t deliver', rows: 2, start: '', need: [[{ min: 3 }, 'At least one thing that somebody could expect']] }],
      solution: `in: New roof made of safety glass, 120 square metres. Old glass removed and taken away.
+ Shelter for the plants for nine days. Calculation for the snow load, accepted by the town.
out: New heating and new lamps in the greenhouse.`
    },
    {
      id: 'fix-scope-3',
      title: 'Ticket 3: The tree with holes',
      instructions: `<p>A WBS as a board: each column is a part of the festival. Three cards aren't work packages. Remove them. Then something is missing in the column "Afterwards": add a card "Site cleared and clean" there, as a task.</p>`,
      kind: 'board',
      cards: `W1 | Permission of the town | task | - | Site
W2 | Power and water connected | task | - | Site
W3 | Omar | task | - | Site
W4 | Stage checked and signed off | task | - | Stage
W5 | Miscellaneous | task | - | Stage
W6 | Programme with confirmed musicians | task | - | Stage
W7 | Eight confirmed food stands | task | - | Food
W8 | Buy tape | task | - | Food
W9 | All bills paid | task | - | Afterwards`,
      columns: 'Site | Stage | Food | Afterwards', can: ['move', 'add', 'remove', 'edit'],
      goals: [
      { t: 'A person, a "miscellaneous" and something much too small are gone', f: function (s, h) { return (!h.has('W3') && !h.has('W5') && !h.has('W8')); } },
      { t: 'The six good packages are still there', f: function (s, h) { return (['W1','W2','W4','W6','W7','W9'].every(i => h.has(i))); }, keep: true },
      { t: '"Site cleared and clean" is in "Afterwards"', f: function (s, h) { return (h.in('Afterwards').some(i => /clear/i.test(h.card(i).title))); } }
    ],
      hint: 'Ask each card: could one person be responsible for it, and would you see that it is done?',
      solution: `remove W3
remove W5
remove W8
add W10 | Site cleared and clean | task | - | Afterwards`
    },
    {
      id: 'fix-scope-4',
      title: 'Ticket 4: Accepted by whom?',
      instructions: `<p>The bakery was to deliver the birthday cake for the company's anniversary. It came, and there was a quarrel. These were the criteria. Repair them.</p>`,
      kind: 'doc',
      title: 'Cake for the anniversary',
facts: '<b>What happened</b><ul><li>The cake was enough for 40 people. 120 had come.</li><li>Two people couldn\'t eat it because of the nuts.</li><li>It arrived at 17:30. The speech was at 15:00.</li><li>The baker said: "I checked it myself, it was fine."</li></ul>',
parts: [{ id: 'size', label: 'Instead of "large enough"', rows: 1, start: 'The cake is large enough.', need: [[{ all: ['120'] }, 'For how many people'], [{ not: ['large enough', 'big'] }, 'No "large enough"']] },
{ id: 'all', label: 'Instead of "good for everybody"', rows: 1, start: 'The cake is good for everybody.', need: [[['nut', 'nuts'], 'What mustn\'t be in it']] },
{ id: 'time', label: 'Instead of "in the afternoon"', rows: 1, start: 'It arrives in the afternoon.', need: [[(t) => /\b1[0-4][:.]\d\d|\b1[0-4] ?(h|o'clock)|\b[12](:\d\d)? ?pm/i.test(t), 'A time before 15:00']] },
{ id: 'who', label: 'Who accepts it?', rows: 1, start: 'The baker.', need: [[{ not: ['baker', 'bakery'] }, 'Not the person who made it'], [{ min: 1 }, 'A name or a role']] }],
      solution: `size: The cake is enough for 120 people, one piece each.
all: There are no nuts in half of the cake, and that half is marked.
time: It is in the yard by 14:00.
who: Ida, before the van drives away.`
    },
    {
      id: 'fix-scope-5',
      title: 'Ticket 5: Everything is a must',
      instructions: `<p>The board shows the wishes for the shop on Station Road, with their effort in points. Everything is under "Must". Sort it again: ask what would happen without it on the first day. <b>Must</b> may take at most 60% of all points. The law and the cash register stay a must.</p>`,
      kind: 'board',
      cards: `A1 | Emergency exit sign (law) | task | 2 | Must
A2 | Cash register works | task | 5 | Must
A3 | Shelves for the plants | task | 8 | Must
A4 | New logo on the window | task | 5 | Must
A5 | Music system | task | 3 | Must
A6 | Coffee corner | task | 8 | Must
A7 | Light in the storeroom | task | 3 | Must
A8 | Golden door handles | task | 6 | Must`,
      columns: 'Must | Should | Could | Won\'t', can: ['move'],
      goals: [
      { t: 'Exit sign, cash register and shelves stay under "Must"', f: function (s, h) { return (['A1','A2','A3'].every(i => h.col(i) === 'Must')); }, keep: true },
      { t: '"Must" has at most 60% of the 40 points', f: function (s, h) { return (h.points('Must') <= 24); } },
      { t: 'The golden door handles are under "Won\'t"', f: function (s, h) { return (h.col('A8') === "Won't"); } },
      { t: '"Should" and "Could" aren\'t empty', f: function (s, h) { return (h.in('Should').length > 0 && h.in('Could').length > 0); } }
    ],
      hint: 'Without a logo and music, the shop can open. Without light in the storeroom it\'s annoying, but possible with a torch.',
      solution: `move A4 to Should
move A7 to Should
move A5 to Could
move A6 to Could
move A8 to Won't`
    }
  ],
  quiz: [
    { q: 'A requirement contains the word "intuitive". What do you do?', options: ['Leave it, everybody knows what it means', 'Ask: who should be able to do what, in how much time, without help?', 'Delete the requirement', 'Replace it with "easy"'], answer: 1, explain: '"Easy" is the same word in other clothes.' },
    { q: 'What was missing in the scope of the greenhouse roof?', options: ['The price of the glass', 'The colour', 'Everything around it: the old glass, the plants in the meantime, the calculation', 'The date'], answer: 2, explain: 'Think of before, during and after.' },
    { q: 'All wishes are under "must". What does this mean for the project?', options: ['That it\'s especially important', 'That there is nothing to give away when something goes wrong', 'That it needs more people', 'Nothing, it\'s only a list'], answer: 1, explain: 'Something always goes wrong.' }
  ],
  project:
  {
    id: 'fix-scope-p',
    title: 'What do you look for now?',
    instructions: `<p>You have repaired five documents. Write a small checklist for yourself with which you would have found all five mistakes beforehand.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five questions that you ask of every scope document', placeholder: '...', rows: 4 }, { label: '2. Which mistake do you make yourself most easily?', placeholder: '...', rows: 4 }, { label: '3. Whom do you show the next document to before it is signed?', placeholder: '...', rows: 4 }],
    checklist: ['Each question would have found one of the five mistakes', 'The questions can be answered with yes or no', 'The list fits on a card'],
    model: `<p><b>Questions:</b> 1. Is there a word in it that two people understand differently? 2. Does it say what happens to the old thing, and what happens in the meantime? 3. Is every box a result that one person can be responsible for? 4. Does the acceptance have numbers, and is it done by somebody who didn't build it? 5. Could we open without it?</p>
<p><b>My own:</b> I forget what comes afterwards: clearing up, disposal, handover.</p>
<p><b>Who reads it:</b> Kim. Kim sees everything that remains when the others have gone home.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
