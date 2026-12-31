window.LESSONS.push({
  id: 'journey-map',
  title: 'The user journey map',
  summary: 'Steps, feelings, problems and chances.',
  sections: [
    {
      heading: 'The whole way, not just the screen',
      html: `
<p>A <b>user journey map</b> shows what somebody goes through, from the first thought to long after: step by step, with what they do, think and feel. It makes visible what no single screen shows: the gaps <b>between</b> the screens.</p>
<p>It has the same rows nearly everywhere:</p>
<div class="tbl"><table><tr><th>Row</th><th>Question</th></tr><tr><td><b>Steps</b></td><td>What does the person do, one after the other?</td></tr><tr><td><b>Touchpoints</b></td><td>Where do they meet us: website, window, sign, crew?</td></tr><tr><td><b>Mood</b></td><td>How does it feel?</td></tr><tr><td><b>Problems</b></td><td>What gets in the way?</td></tr><tr><td><b>Chances</b></td><td>What could we do better here?</td></tr></table></div>
`
    },
    {
      heading: 'Read the curve',
      html: `
<ul><li><b>The lowest point</b> is where you start. Here: the way back. Nobody had thought of that one. Everybody was talking about the form.</li><li><b>The peak and the end</b> stay in the memory most strongly. Daniel Kahneman's research found it for unpleasant and pleasant experiences alike. A day with a horn and a bad ending becomes "nice, but ...".</li><li><b>Gaps:</b> between buying and the pier, there's silence for ten hours. Is somebody waiting for something there?</li></ul>
`
    },
    {
      heading: 'Rules for an honest map',
      html: `
<ol><li><b>One persona, one goal, one time span.</b> "All passengers" has no mood.</li><li><b>From research</b>, with quotes. Where you're guessing, draw a dashed line.</li><li><b>As it is today.</b> A map of the wish comes later, and separately.</li><li><b>Name the owner.</b> Who in the company could change this step?</li></ol>
`,
      tip: 'Do it on a wall with sticky notes and with the people from the window and the ferry. Bea knows the row "problems" by heart.'
    }
  ],
  exercises: [
    {
      id: 'journey-map-1',
      title: 'Put Leila\'s windy day in order',
      instructions: `<p>Sort the notes into the steps. Everything comes from the talks.</p>`,
      kind: 'wall',
      notes: `a | 06:00, on the ward: a look at the phone | butter
b | "Kaya's already written." | peach | thought
c | Website: "All sailings on schedule" | sky | touchpoint
d | 06:20: rings 555 0142, nobody there until 7 | butter
e | Lies down on the couch | butter
f | "I'd rather wait here than at the pier." | peach | thought
g | 09:20 at the pier: a sign written by hand | sky | touchpoint
h | "Is my ticket valid for this one?" | peach | thought
i | Asks Bea | butter
k | On board, asleep before the harbour wall | mint | lovely`,
      groups: ['1 Finding out', '2 Waiting', '3 At the pier', '4 Crossing'], fixed: true,
      goals: [
      { t: 'Finding out has four notes', f: function (s, h) { return (['a', 'b', 'c', 'd'].every(function (k) { return h.of(k) === '1 Finding out'; })); } },
      { t: 'Waiting', f: function (s, h) { return (h.same('e f') && h.of('e') === '2 Waiting'); } },
      { t: 'At the pier', f: function (s, h) { return (['g', 'h', 'i'].every(function (k) { return h.of(k) === '3 At the pier'; })); } },
      { t: 'And the crossing', f: function (s, h) { return (h.of('k') === '4 Crossing'); } }
    ],
      ask: [
      { q: 'Where\'s the lowest point, and what would help there?', options: [['While waiting', 'It\'s warm there and there\'s tea. Leila\'s own solution works.'], ['During the crossing', 'Leila\'s asleep. That\'s the best part.'], ['While finding out: at 6 a.m., the website is wrong and nobody answers the phone', 'Exactly there, one true sentence would change the morning.']], answer: 2 }
    ],
      solution: `a b c d -> 1 Finding out
e f -> 2 Waiting
g h i -> 3 At the pier
k -> 4 Crossing`
    },
    {
      id: 'journey-map-2',
      title: 'The good step',
      instructions: `<p>On Marek's map, the crossing is wonderful. Somebody says: "We can leave that out, there's nothing to do." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Then we\'ll make it even better."', why: 'Not where it hurts least.' },
      { text: '"Right, that saves space."', why: 'In the next round of savings, the horn is gone.' },
      { text: '"It stays, so that we know what we mustn\'t break."', why: 'A map also shows what\'s good.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a user journey map show that single screens don\'t?', options: ['What happens between them, and how it feels', 'The colours of the buttons', 'How the software is built and which systems it consists of'], answer: 0, explain: 'Problems often lie in the gaps, where nobody feels responsible.' },
    { q: 'Which part of an experience stays in people\'s memory?', options: ['The beginning', 'All parts to the same extent', 'The strongest moment and the end'], answer: 2, explain: 'That\'s why a bad way back spoils a good day.' },
    { q: 'A journey map for "all passengers". What\'s wrong?', options: ['It needs more colours', 'Nobody has the same mood and the same goal as all the others', 'Nothing, since then it\'s true for everybody'], answer: 1, explain: 'One persona, one goal, one time span.' }
  ],
  project:
  {
    id: 'journey-map-p',
    title: 'A map of your own',
    instructions: `<p>Draw the journey of one person through one experience: moving house, a visit to the dentist, a birthday present.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The person, the goal, the time span', placeholder: '...', rows: 4 }, { label: 'Six to eight steps with the mood from 1 to 5', placeholder: '...', rows: 4 }, { label: 'The lowest point: what\'s behind it?', placeholder: '...', rows: 4 }, { label: 'A gap in which nothing happens and somebody waits', placeholder: '...', rows: 4 }, { label: 'What\'s good and has to stay?', placeholder: '...', rows: 4 }],
    checklist: ['I asked somebody who went through it', 'The first step comes before the first contact, and the last one after it'],
    model: `<p><b>My neighbour at the dentist, one tooth, two weeks.</b></p>
<p><b>Steps:</b> pain (1), ringing up, engaged (2), appointment in 9 days (2), forgotten and found again (3), waiting room (2), treatment (3), "that was all?" (5), the bill three weeks later (2).</p>
<p><b>Lowest point:</b> the pain at night. What helps isn't the appointment but the question "Is it dangerous?"</p>
<p><b>Gap:</b> nine days with pain and no word.</p>
<p><b>Good:</b> the dentist says before every step what comes next. That's what my neighbour told everybody about.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
