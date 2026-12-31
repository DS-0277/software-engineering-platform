window.LESSONS.push({
  id: 'diaries',
  title: 'Diaries',
  summary: 'Experiences that last days or weeks.',
  sections: [
    {
      heading: 'A trip starts on Tuesday',
      html: `
<p>Marek's day trip is on Saturday. But it began on Tuesday, with a photo from a colleague. On Wednesday, Marek looked at prices. On Thursday, there was a discussion about bicycles, and on Friday evening, Marek checked the weather four times.</p>
<p>No interview would bring that up completely, and you can't stand behind Marek for a week. In a <b>diary study</b>, people write down for themselves what happens, at the moment when it happens. A few words and a photo each time, for days or weeks.</p>
`
    },
    {
      heading: 'Make it easy to write',
      html: `
<p>The biggest enemy of a diary is day three: people forget it. It helps if</p>
<ul><li>an entry takes <b>less than a minute</b>: three questions, not twelve,</li><li>people use what they have anyway: a message, a voice message, a photo,</li><li>you say <b>when</b> to write: "each time you think about the trip",</li><li>you answer now and then ("Thanks! What did the board look like?"),</li><li>the money comes in parts: some at half-time, some at the end.</li></ul>
<p>Three questions that nearly always fit: <b>What just happened? Where were you? How was it, from 1 to 5?</b></p>
`
    },
    {
      heading: 'And then talk',
      html: `
<p>The diary is the beginning. Afterwards, sit down with each person and go through the entries: "On Thursday at 22:10 you wrote 'again!' What was going on there?" With this support, people remember details that would otherwise be lost.</p>
`,
      tip: 'Test the diary on yourself for three days. If you forget it yourself, it\'s too long.'
    }
  ],
  exercises: [
    {
      id: 'diaries-1',
      title: 'Which question needs a diary?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How do families decide on a trip, over a whole week?', why: 'Long, in many small pieces, and in places where you can\'t be.' },
      { text: 'On which page do people leave the booking?', why: 'The numbers of the website tell you.' },
      { text: 'Can people find the button for bicycles?', why: 'A usability test shows it in five minutes.' }
    ],
      answer: 0
    },
    {
      id: 'diaries-2',
      title: 'Interview, watching or diary?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Diary', 'Watching', 'Interview'],
      items: [
      { text: 'How often, and when, do people think about the wind in one week?', bucket: 'Diary', why: 'Many short moments over several days.' },
      { text: 'What happens at window 1 when three people come at the same time?', bucket: 'Watching', why: 'One place, one hour.' },
      { text: 'Why did Leila buy a ten-trip card two years ago?', bucket: 'Interview', why: 'A story from the past.' },
      { text: 'What do islanders do while the ferry is out of service for two weeks?', bucket: 'Diary', why: 'Long, and spread out.' },
      { text: 'How do people hold their phone at the gate?', bucket: 'Watching', why: 'Nobody can describe that.' },
      { text: 'What does "a good trip" mean to Henrik?', bucket: 'Interview', why: 'Meanings come out in a talk.' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a diary study better than an interview?', options: ['When something takes days and people forget the small moments', 'When you need an answer today', 'When you want to know how many people do something'], answer: 0, explain: 'In an interview, only the big moments remain.' },
    { q: 'How long should an entry take?', options: ['About ten minutes, so that it\'s worth it', 'Less than one minute', 'As long as people like, but at least half a page'], answer: 1, explain: 'Otherwise it stops on day three.' },
    { q: 'What comes after the diary?', options: ['Nothing. The entries speak for themselves', 'A survey with the same questions', 'A talk about the entries'], answer: 2, explain: 'They\'re reminders for a much better interview.' }
  ],
  project:
  {
    id: 'diaries-p',
    title: 'A diary study in small',
    instructions: `<p>Plan a five-day diary with three participants on a topic from everyday life: snacks, noise, waiting, lost things.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which question should it answer?', placeholder: '...', rows: 4 }, { label: 'When do people write something, and how?', placeholder: '...', rows: 4 }, { label: 'The three questions for each entry', placeholder: '...', rows: 4 }, { label: 'What do you do on day 3, when the entries stop?', placeholder: '...', rows: 4 }, { label: 'Try it yourself for one day. What do you change?', placeholder: '...', rows: 4 }],
    checklist: ['An entry takes less than a minute', 'I tried it myself'],
    model: `<p><b>Question:</b> when does my family use the phone at the table, and what for?</p>
<p><b>When:</b> each time somebody picks it up. A photo of the table, sent to me, with one word.</p>
<p><b>Three questions:</b> What for? Who started? How did the conversation go on, 1 to 5?</p>
<p><b>Day 3:</b> I'll write "Yesterday there was only one entry. Was it quiet, or did you forget?" Both are fine.</p>
<p><b>Changed:</b> the photo alone is enough. For three questions, the soup gets cold.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
