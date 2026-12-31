window.LESSONS.push({
  id: 'beyond-like',
  title: 'Beyond "I don\'t like it"',
  summary: 'Talking about design in terms of what it should achieve.',
  sections: [
    {
      heading: 'Two sentences, one screen',
      html: `
<p>Grace looks at the new first page and says: "I don't like the green." Now you can defend green. Or paint it blue, and next week somebody doesn't like blue.</p>
<p>A better way: go back to the <b>goal</b>. "The green should say: go ahead, here you can buy. Is it something else you associate with it?" Perhaps Grace then says: "On our boats, green is the colour for <i>closed</i>." <i>That's</i> a real reason, and it wasn't about taste at all.</p>
`
    },
    {
      heading: 'Saying what works',
      html: `
<p>A useful remark has three parts:</p>
<ol><li><b>What I see:</b> "The price is in small grey letters at the bottom."</li><li><b>What it causes:</b> "On first sight, I thought the ticket was free."</li><li><b>What it's measured against:</b> "We wanted nobody to be surprised while paying."</li></ol>
<p>There's no "nice" in it and no "ugly", and no solution either. That way, the person who made it can think along instead of defending themselves.</p>
`
    },
    {
      heading: 'Giving it and taking it',
      html: `
<p><b>When you give feedback:</b> first ask what the person wants to hear about. In the first week, it's the idea, not the spacing. Say what works too, and mean it.</p>
<p><b>When you get feedback:</b> write it down and ask one question before you answer. You are not your screen. And you don't have to do everything that's said. But you should be able to say <b>why</b> you didn't.</p>
<p><b>If two opinions stand against each other:</b> don't vote. Ask: "How could we find out?" Often the answer is a test with five people on Thursday.</p>
`,
      tip: 'Forbid yourself the words "nice", "ugly", "modern" and "clean" for one week. You\'ll be surprised how much more you say.'
    }
  ],
  exercises: [
    {
      id: 'beyond-like-1',
      title: 'Opinion, effect or order?',
      instructions: `<p>What kind of remark is it?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Opinion', 'Effect', 'Order'],
      items: [
      { text: '"I find it boring."', bucket: 'Opinion', why: 'It says something about the speaker.' },
      { text: '"I looked at the picture for five seconds before I saw the price."', bucket: 'Effect', why: 'It describes what the design does.' },
      { text: '"Make the button red."', bucket: 'Order', why: 'A solution without its problem.' },
      { text: '"I thought the grey field couldn\'t be pressed."', bucket: 'Effect', why: 'What happened, without judging.' },
      { text: '"Really cool!"', bucket: 'Opinion', why: 'Pleasant, and you still don\'t know what works.' },
      { text: '"Move that to the left."', bucket: 'Order', why: 'Ask back: "What\'s getting lost on the right?"' }
    ]
    },
    {
      id: 'beyond-like-2',
      title: 'Rewrite three remarks',
      instructions: `<p>Turn the remarks into useful ones: what you see, what it causes, and what it's measured against.</p>`,
      kind: 'doc',
      title: 'Notes from the review',
facts: '<p>The goal of the page: <b>people buy the right ticket within three minutes.</b></p><ul><li>"The font is awful." (The price is written in thin, 12-pixel letters.)</li><li>"Too colourful." (Five sailings have five different colours.)</li><li>"I don\'t like the pop-up." (After choosing a time, a window asks for a rating of the app.)</li></ul>',
parts: [
  { id: 'font', label: '"The font is awful."', rows: 3, need: [[['thin', 'small', '12'], 'What you see'], [['read', 'see', 'miss', 'overlook'], 'What it causes'], [{ not: ['awful', 'ugly', 'bad'] }, 'No verdict']] },
  { id: 'colour', label: '"Too colourful."', rows: 3, need: [[['five', 'colour', 'colours'], 'What you see'], [['mean', 'wonder', 'think', 'look for', 'confus', 'guess'], 'What it causes'], [{ not: ['ugly', 'too colourful'] }, 'No verdict']] },
  { id: 'popup', label: '"I don\'t like the pop-up."', rows: 3, need: [[['rating', 'window', 'pop-up'], 'What you see'], [['buy', 'buying', 'ticket', 'three minutes', 'goal'], 'What it\'s measured against'], [{ not: ['like', 'annoying'] }, 'No verdict']] }
],
check: ['The person who made the page could go on working with it at once'],
      hint: 'Start with "I see ...", go on with "so that ...", and end with "but we want ...".',
      solution: `font: The price is in thin 12-pixel letters. Outdoors, I couldn't read it, so I bought without knowing the price.
colour: Each of the five sailings has its own colour. I wondered what the colours mean and looked for a key, instead of comparing times.
popup: After choosing a time, a window asks for a rating. It interrupts the way to the ticket, and people should buy within three minutes.`
    },
    {
      id: 'beyond-like-3',
      title: 'Two opinions',
      instructions: `<p>Priya wants the picture of the ferry at the top. Theo wants the list of sailings there. Both have good reasons. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Put both on top', why: 'Then neither of them is really at the top.' },
      { text: 'Try both with five passengers on Thursday', why: 'The question can be answered, so you don\'t have to argue about it.' },
      { text: 'Let Grace decide, as the managing director', why: 'Fast. But then you know what Grace likes, not what works.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What makes feedback useful?', options: ['It\'s friendly', 'It says what you see and what it causes', 'It contains a solution, so that nobody has to think for long'], answer: 1, explain: 'Then the person who made it can decide how to change it.' },
    { q: 'Grace says: "I don\'t like the green." What\'s your first step?', options: ['Suggest another colour', 'Explain why green is right and which studies say so', 'Ask what the green makes Grace think of'], answer: 2, explain: 'There may be a real reason behind the taste, or only taste. You find out by asking.' },
    { q: 'You get feedback you don\'t agree with. What\'s fair?', options: ['Note it, ask back, and say why you decide otherwise', 'Do it anyway, since the others outnumber you', 'Ignore it silently'], answer: 0, explain: 'Not every remark has to be followed, but every one deserves an answer.' },
    { q: 'Two people have different opinions, and both sound reasonable. What helps most?', options: ['A vote', 'A small test with passengers', 'A longer meeting with everybody who\'s involved'], answer: 1, explain: 'If a question can be answered, answer it.' }
  ],
  project:
  {
    id: 'beyond-like-p',
    title: 'Three useful sentences',
    instructions: `<p>Choose a poster, a website or an app and write feedback that you could really send.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is its goal, as far as you can see?', placeholder: '...', rows: 4 }, { label: 'Something that works: what I see, what it causes', placeholder: '...', rows: 4 }, { label: 'Something that doesn\'t: what I see, what it causes, compared with the goal', placeholder: '...', rows: 4 }, { label: 'A question I\'d like to ask the designer', placeholder: '...', rows: 4 }],
    checklist: ['The words "nice", "ugly", "modern" and "clean" don\'t occur', 'I didn\'t give any orders', 'The person would want to write back'],
    model: `<p><b>Poster for a concert in the park. Goal:</b> people come on Saturday.</p>
<p><b>Works:</b> the date is half as high as the poster. I could read it from the bus.</p>
<p><b>Doesn't work yet:</b> the place is in the same colour as the trees in the background. I noticed the poster three times before I knew where it was, and by then the bus had gone on.</p>
<p><b>Question:</b> was there a reason to put the sponsors above the place?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
