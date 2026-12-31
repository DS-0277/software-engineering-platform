window.LESSONS.push({
  id: 'machines-displays',
  title: 'Ticket machines and big displays',
  summary: 'Standing, hurrying, wet gloves, distance.',
  sections: [
    {
      heading: 'The machine on pier 1',
      html: `
<p>Rain. A queue. Eleven minutes until the ferry leaves. On the screen: letters of 14 pixels, light grey, and the sun was in front of it an hour ago. In front of it: Henrik, with gloves and a stick. Behind Henrik: eight people.</p>
<p>A machine is no large phone. <b>People stand, hurry, aren't alone, don't know it, and can't take it with them.</b></p>
`
    },
    {
      heading: 'Rules for machines',
      html: `
<ul><li><b>The first page is the task.</b> Not "Welcome, touch to begin".</li><li><b>Targets of at least 2 centimetres,</b> 3 are better.</li><li><b>One question per page,</b> large letters (from about 24 points).</li><li><b>Within reach:</b> operable parts between about 40 and 120 centimetres in height. Standards such as EN 301 549 and the ADA say precisely what applies.</li><li><b>Audio through a headphone socket,</b> keys you can feel.</li><li><b>Ask about time</b> before you end. Then <b>erase everything</b>, for the next person.</li><li><b>Card and ticket:</b> say, show and sound. The card comes out first, otherwise it gets left behind.</li><li><b>Broken?</b> Say so on the first page, along with where the next machine is.</li></ul>
`
    },
    {
      heading: 'Big displays',
      html: `
<p>The board in the hall is read <b>while walking</b>, from 5 to 20 metres. A rule of thumb: <b>1 centimetre of letter height for every 3 metres</b>, better 2.5.</p>
<ul><li>Only what's coming: the next 5 sailings. No advertising in between: whoever looks up has 3 seconds.</li><li><b>If something's cancelled, it stays there</b> until its time has passed. Otherwise people look for their ferry.</li><li>Two languages alternate slowly, or stand side by side.</li><li>No scrolling text.</li></ul>
`,
      tip: 'Print the page at its original size, hang it on the wall, and go and stand at the real distance. In the rain, if possible.'
    }
  ],
  exercises: [
    {
      id: 'machines-displays-1',
      title: 'The first page of the machine',
      instructions: `<p>From "Welcome" to the task: three large destinations, a language button, and no small print. The frame is 480 wide, and 10 pixels are about 3 millimetres here.</p>`,
      kind: 'frame',
      design: `s frame w=480 pad=24 gap=16 title="Ticket machine"
  w text "Welcome to Lantern Ferries" size=22
  w2 text "Please touch the screen to begin" size=14 color=faint
  a button "Alder" w=130 h=36 kind=second
  b button "Rowan" w=130 h=36 kind=second
  c button "Tern" w=130 h=36 kind=second`,
      can: { w: ['text', 'size', 'weight'], a: ['w', 'h', 'text', 'kind', 'size'], b: ['w', 'h', 'text', 'kind', 'size'], c: ['w', 'h', 'text', 'kind', 'size'] }, remove: ['w2'], add: [['Language button', 'button "Text" kind=quiet h=70', 's']], check: ['contrast', 'small'],
      goals: [
      { t: 'The heading is a question or a task, at least 32 large', f: function (s, h) { return (+h.p('w', 'size') >= 32 && /where|ticket|\?/i.test(h.text('w')) && !/welcome/i.test(h.text('w'))); } },
      { t: '"Please touch" is gone', f: function (s, h) { return (!h.has('w2')); } },
      { t: 'All three destinations are at least 80 high and take up the width', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return h.n(k).h >= 80 && h.n(k).w >= 400; })); } },
      { t: 'The price is on each', f: function (s, h) { return (/12/.test(h.text('a')) && /15/.test(h.text('b')) && /18/.test(h.text('c'))); } },
      { t: 'There\'s a way to other languages', f: function (s, h) { return (h.all('button').some(function (x) { return /language|español|deutsch|ខ្មែរ|français/i.test(x.text || ''); })); } }
    ],
      hint: '"Where to?" at 40 and bold. "Alder, $12" with w=fill, h=90. Then "Other languages: ខ្មែរ, Deutsch".',
      solution: `remove w2
w "Where to?"
w size=40 weight=700
a "Alder, $12"
a w=fill h=90
b "Rowan, $15"
b w=fill h=90
c "Tern, $18"
c w=fill h=90
add lang button "Other languages: ខ្មែរ, Deutsch" kind=quiet h=70 w=fill in s`
    },
    {
      id: 'machines-displays-2',
      title: 'Letters for the board, read from 12 metres',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'At least 4 to 5 centimetres', why: '12 divided by 3, or better by 2.5.' },
      { text: 'As large as possible, only one line', why: 'Then the other four sailings are missing.' },
      { text: '1 centimetre', why: 'Readable from about 3 metres.' }
    ],
      answer: 0
    },
    {
      id: 'machines-displays-3',
      title: 'Phone, machine or board?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Machine', 'Board', 'Phone'],
      items: [
      { text: 'Ends with "Would you like more time?" and then erases everything', bucket: 'Machine', why: 'The next person is waiting.' },
      { text: 'Read for 3 seconds while walking', bucket: 'Board', why: 'Large, few lines.' },
      { text: 'Remembers the last trip', bucket: 'Phone', why: 'Belongs to one person.' },
      { text: 'Works with gloves, targets of 2 centimetres and more', bucket: 'Machine', why: 'Outdoors.' },
      { text: 'A cancelled ferry stays until its time is past', bucket: 'Board', why: 'Otherwise people look for it.' }
    ]
    }
  ],
  quiz: [
    { q: 'What should be on the first page of a ticket machine?', options: ['A greeting and "Touch to begin"', 'The task: "Where to?" with the destinations', 'The conditions, which people have to accept before they start the purchase'], answer: 1, explain: 'Everybody\'s in a hurry.' },
    { q: 'The time is up. What does a good machine do?', options: ['It ends at once, others are waiting', 'It waits for as long as it takes, even if nobody\'s standing in front of it', 'It asks "Would you like more time?" before it erases everything'], answer: 2, explain: 'Slow doesn\'t mean gone.' },
    { q: 'From how far can you read letters of 4 centimetres?', options: ['From about 10 to 12 metres', 'From about 2 metres', 'From about 50 metres, if they\'re printed in a light colour on dark'], answer: 0, explain: '1 centimetre for every 2.5 to 3 metres.' }
  ],
  project:
  {
    id: 'machines-displays-p',
    title: 'Watch a machine',
    instructions: `<p>Watch people at a machine for 20 minutes (tickets, parking, bottles), or use one attentively yourself.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which one, where?', placeholder: '...', rows: 4 }, { label: 'How long until the first right touch?', placeholder: '...', rows: 4 }, { label: 'Where did people hesitate? What did they do wrong?', placeholder: '...', rows: 4 }, { label: 'Light, height, distance, noise: what disturbed?', placeholder: '...', rows: 4 }, { label: 'Three improvements in order', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t disturb anybody or note down any codes'],
    model: `<p><b>Parking machine, 14 people.</b> First touch after 11 seconds on average.</p>
<p><b>Hesitated:</b> licence plate with or without a space? 6 of 14. Two put in the card before they were asked.</p>
<p><b>Disturbed:</b> the sun from 4 pm. A child read it out, since the father couldn't see anything.</p>
<p><b>Improvements:</b> 1. "Spaces don't matter". 2. A little roof. 3. Card slot always active.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
