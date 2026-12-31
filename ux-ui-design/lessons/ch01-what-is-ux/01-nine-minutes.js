window.LESSONS.push({
  id: 'nine-minutes',
  title: 'The ticket that took nine minutes',
  summary: 'Watch one person buy a ferry ticket, and see where the time goes.',
  sections: [
    {
      heading: 'Monday morning, 07:20',
      html: `
<p>Leila Haddad is a nurse. After a night shift, Leila wants one thing: the 09:40 ferry home to the island of Alder. The ticket costs $12, and the phone is in Leila's hand.</p>
<p>It takes <b>nine minutes</b>. Leila isn't slow, and the network is fine. The time disappears in small places: a word nobody uses, a field that wants a code, a message that doesn't say what's wrong.</p>
`
    },
    {
      heading: 'It\'s not the passenger\'s fault',
      html: `
<p>Most people who struggle like this say "I'm just bad with computers". Look at the list again: which of these problems did Leila cause? None. Each of them is a <b>decision</b> somebody made: to ask for a code, to say "pax", to empty the form.</p>
<p>What is a decision can be decided differently. That's the good news, and it's the whole idea of this course. Here is the same task after a few better decisions.</p>
`
    },
    {
      heading: 'Three questions for every bad moment',
      html: `
<p>Whenever something annoys you, a door, an app, a form, ask:</p>
<ol><li>What did the person <b>want</b> at that moment?</li><li>What did the thing in front of them <b>expect</b>?</li><li>Who could close the gap with less effort: the person or the designer?</li></ol>
<p>Nearly always, the answer to the third one is the designer. It costs the designer an hour, once. It costs passengers nine minutes, every time.</p>
`,
      tip: 'Start a list of annoying moments today. One line each: what I wanted, what happened. Designers live on such lists.'
    }
  ],
  exercises: [
    {
      id: 'nine-minutes-1',
      title: 'Whose decision was it?',
      instructions: `<p>Some things that went wrong were in the hands of the design. Others weren't.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A decision in the design', 'Not in the designer\'s hands'],
      items: [
      { text: 'The date only works in one way of writing', bucket: 'A decision in the design', why: 'The form could accept 4/12 or show a calendar.' },
      { text: 'All fields are empty after an error', bucket: 'A decision in the design', why: 'Keeping what people typed is a choice, and a kind one.' },
      { text: 'The word "pax"', bucket: 'A decision in the design', why: 'Somebody wrote it. Somebody can write "passengers".' },
      { text: 'The wind is too strong to sail', bucket: 'Not in the designer\'s hands', why: 'True. But how people find out is a design question again.' },
      { text: 'Leila\'s night shift was long', bucket: 'Not in the designer\'s hands', why: 'The design can\'t change it. It can expect tired people, though.' },
      { text: 'Nobody can tell which button sells tickets', bucket: 'A decision in the design', why: 'Four names, and none of them says "ticket".' }
    ],
      explain: 'The designer didn\'t cause the wind or the night shift. But a good design is made for a windy day and a tired person.'
    },
    {
      id: 'nine-minutes-2',
      title: 'What would help Leila most?',
      instructions: `<p>You may change one thing before tomorrow morning. Which one saves the most time?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A video that explains the form', why: 'Now it\'s nine minutes and a video.' },
      { text: 'Lists of islands instead of code fields', why: 'Three of the nine minutes went into finding the code, and an error becomes impossible.' },
      { text: 'A bigger "Submit" button', why: 'Leila found that one. It wasn\'t the problem.' },
      { text: 'A friendlier picture of a ferry on the first page', why: 'It would look nicer. Leila would still search for a code.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Leila needed nine minutes for a ticket. Where did most of the time go?', options: ['Into the slow network in the mornings, when many people use it', 'Into guessing what the form wanted', 'Into paying'], answer: 1, explain: 'The network was fine. Codes, unknown words and an error without an explanation cost the time.' },
    { q: 'What does this course mean by "decision"?', options: ['What passengers choose on a screen, such as the ferry or the time', 'What the managing director says about colours', 'Any detail of a product that somebody could have made differently'], answer: 2, explain: 'The word "pax", the date format, the empty fields: somebody chose each of them, on purpose or without thinking.' },
    { q: 'Someone says: "I\'m just too stupid for this app." What does a designer think?', options: ['The app expected something it didn\'t say', 'This person should take a course', 'The app is made for younger people, so that\'s normal'], answer: 0, explain: 'If many people fail at the same place, the place is the problem.' },
    { q: 'The form in the second version asks for less. What does the company lose?', options: ['The date of the trip', 'Nothing it needs', 'The number of passengers, because it\'s now guessed'], answer: 1, explain: 'It still learns from, to, when and who. The screen suggests likely answers, and people can change them.' }
  ],
  project:
  {
    id: 'nine-minutes-p',
    title: 'Your own nine minutes',
    instructions: `<p>Think of something you did this week that took longer than it should have: a form, a machine, an app, a sign.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What did you want?', placeholder: 'One sentence, without the name of the app', rows: 4 }, { label: '2. Write down the steps you really took, with the detours', placeholder: 'I opened ..., then I looked for ...', rows: 4 }, { label: '3. At which step did you lose the most time? Why there?', placeholder: '...', rows: 4 }, { label: '4. Which decision of the designer caused it?', placeholder: 'They decided that ...', rows: 4 }, { label: '5. What would you decide instead?', placeholder: '...', rows: 4 }],
    checklist: ['The first answer is a wish of a person, not a function of the app', 'I wrote what happened, not only how I felt', 'My idea would save time for others too, not just for me'],
    model: `<p><b>1.</b> I wanted to know if the pharmacy is open.</p>
<p><b>2.</b> I searched for the name, opened the page, closed a message about a newsletter, looked at "About us", looked at "Contact", scrolled past the map and found the hours in a picture that I had to enlarge.</p>
<p><b>3.</b> On the first page. I expected the hours there and read everything twice.</p>
<p><b>4.</b> They decided that the first page is for telling people how long the pharmacy has existed.</p>
<p><b>5.</b> Today's hours at the very top: "Open until 18:30". That's what most visitors come for.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
