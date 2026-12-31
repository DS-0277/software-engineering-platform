window.LESSONS.push({
  id: 'first-visit',
  title: 'The first visit',
  summary: 'Learning by doing, not by a tour.',
  sections: [
    {
      heading: 'Five pictures that nobody reads',
      html: `
<p>You open a new app. "Welcome! Swipe to find out more." Five slides with clouds and slogans. What do you do? You press "Skip", like nearly everybody.</p>
<p>A tour explains things <b>before</b> you need them. By the time you do, you've forgotten them. It's like explaining a kitchen to a guest who wants a glass of water.</p>
`
    },
    {
      heading: 'What helps instead',
      html: `
<ol><li><b>Straight to the matter.</b> Let people do what they came for, without registering first. Registering comes when it brings <i>them</i> something: "So that you can find your ticket on another phone".</li><li><b>Explain at the moment.</b> One hint, at the place, when it's needed. Once.</li><li><b>Good empty states.</b> The page "My tickets" is empty at first. That's the best place to say what will be here and how to get there.</li><li><b>An example</b> already filled in shows more than a description.</li></ol>
`
    },
    {
      heading: 'The first success',
      html: `
<p>Ask: what's the <b>first moment at which the app is worth it</b> to somebody? For Lantern Ferries: seeing when the next ferry goes. That has to take less than ten seconds, without an account and without permission for anything.</p>
<p>Ask for permissions (messages, location) <b>when they make sense</b>: "Shall we let you know if this ferry is cancelled?" after buying. Right at the start, most people say no, and on many phones you may ask only once.</p>
`,
      tip: 'Delete your own app once a month and install it anew. It\'s surprising what the team has forgotten.'
    }
  ],
  exercises: [
    {
      id: 'first-visit-1',
      title: 'The empty state',
      instructions: `<p>Marek opens "My tickets" for the first time. Turn the dead end into a beginning.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="My tickets"
  t text "My tickets" size=24 weight=700
  box frame pad=24 gap=10 fill=sand radius=12 align=center
    say text "No data available" size=17 talign=center`,
      can: { say: ['text', 'size'], t: ['text'] }, add: [['A line of text', 'text "Text"', 'box'], ['A button', 'button "Text"', 'box']],
      goals: [
      { t: 'It says what will be here', f: function (s, h) { return (/ticket/i.test(h.text('say')) && !/data|available/i.test(h.text('say'))); } },
      { t: 'There\'s a button to the first step', f: function (s, h) { return (h.all('button').length === 1 && /buy|choose|ferr|sailing/i.test(h.all('button')[0].text)); } },
      { t: 'It explains that it works without a signal, or where to find older tickets', f: function (s, h) { return (h.all('text').some(function (n) { return /signal|offline|internet|older|email|booking number/i.test(n.text); })); } }
    ],
      hint: 'First change the sentence. Then add a line and a button to the box.',
      solution: `say "Your tickets will be here as soon as you've bought one"
add more text "They work without a signal too" size=15 in box
add go button "Choose a sailing" in box`
    },
    {
      id: 'first-visit-2',
      title: 'Permission for messages',
      instructions: `<p>When do you ask Marek whether the app may send messages?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'At the first start', why: 'Marek doesn\'t know yet what for. "Don\'t allow."' },
      { text: 'After buying: "Shall we tell you if this ferry is cancelled?"', why: 'Now there\'s a reason, and it\'s Marek\'s.' },
      { text: 'Never, just send emails', why: 'Nobody reads an email at the pier.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s wrong with a tour at the start?', options: ['It explains before anybody needs it', 'It costs too much time to draw', 'Because the slides are usually only available in one language'], answer: 0, explain: 'Explain at the moment it\'s needed.' },
    { q: 'What\'s an "empty state"?', options: ['An error on the server', 'A page on which there\'s nothing yet', 'A screen on which the designer has deliberately left a lot of space'], answer: 1, explain: 'The best place for saying what to do.' },
    { q: 'When should someone create an account?', options: ['Right at the start', 'As soon as the app has shown its most important advantages', 'When it brings them something'], answer: 2, explain: 'For instance, to have the ticket on a second phone.' }
  ],
  project:
  {
    id: 'first-visit-p',
    title: 'Install something new',
    instructions: `<p>Install an app that you don't know, and note the first three minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which app, and what did you want from it?', placeholder: '...', rows: 4 }, { label: 'What came before the first useful moment?', placeholder: '...', rows: 4 }, { label: 'How long did it take?', placeholder: '...', rows: 4 }, { label: 'Which permissions did it ask for, and when?', placeholder: '...', rows: 4 }, { label: 'What would your first screen look like?', placeholder: '...', rows: 4 }],
    checklist: ['I skipped nothing without noting it down'],
    model: `<p><b>An app for identifying birds.</b> I wanted to know what's singing outside.</p>
<p><b>Before that:</b> 4 slides, an account, location, microphone, messages, a trial subscription.</p>
<p><b>Time:</b> 2 minutes 50. By then the bird had gone.</p>
<p><b>Permissions:</b> all three in a row, before the first sound.</p>
<p><b>My first screen:</b> one large button, "Listen". It asks for the microphone, because now I know what for. After the first bird: "Would you like to keep a list?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
