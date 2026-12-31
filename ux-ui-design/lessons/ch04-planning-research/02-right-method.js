window.LESSONS.push({
  id: 'right-method',
  title: 'The right method',
  summary: 'What people say, what they do, how many and why.',
  sections: [
    {
      heading: 'Two axes are enough',
      html: `
<p>There are dozens of research methods. Two questions sort them all:</p>
<ul><li><b>Say or do?</b> Do you hear what people think, or do you see what they do? The two often differ. Nobody lies. We just don't remember our own habits well.</li><li><b>Why or how many?</b> Do you want to understand (with few people, in depth), or count (with many)?</li></ul>
<p>The first kind is called <b>qualitative</b>, the second <b>quantitative</b>. You need both: numbers tell you <b>where</b> something is wrong. Conversations and watching tell you <b>why</b>.</p>
`
    },
    {
      heading: 'From the question to the method',
      html: `
<p>Don't start with the method ("Let's do a survey!"), start with the question:</p>
<div class="tbl"><table><tr><th>You want to know</th><th>Then</th></tr><tr><td>What does Leila's morning look like?</td><td>Interview, watching</td></tr><tr><td>Where do people get stuck while buying?</td><td>Usability test</td></tr><tr><td>How many leave on which page?</td><td>Website numbers</td></tr><tr><td>Which word do people use for a return?</td><td>Listen at the window, search terms</td></tr><tr><td>Do 70 of 100 finish now?</td><td>Count again</td></tr></table></div>
`
    },
    {
      heading: 'One is no one',
      html: `
<p>Each method has a blind spot. In interviews, people sound more sensible than they are. Numbers don't show those who never came. When watching, you see today and not last winter.</p>
<p>If two methods with different blind spots say the same thing, you can rely on it much more. That's called <b>triangulation</b>, like finding a place on a sea chart with two landmarks.</p>
`,
      tip: 'If you only have one day: spend the morning with the numbers to find the place, and the afternoon with three people to find the reason.'
    }
  ],
  exercises: [
    {
      id: 'right-method-1',
      title: 'Say or do?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['What people say', 'What people do'],
      items: [
      { text: '"I always buy in advance."', bucket: 'What people say', why: 'Perhaps. Look at the sales.' },
      { text: '62% of tickets are bought less than an hour before departure', bucket: 'What people do', why: 'Counted, not told.' },
      { text: 'Marek photographs the timetable', bucket: 'What people do', why: 'You\'ve seen it.' },
      { text: '4 of 5 stars in the survey', bucket: 'What people say', why: 'An opinion, in the form of a number.' },
      { text: 'Two of five tap on the picture instead of the button', bucket: 'What people do', why: 'Seen in the test.' },
      { text: 'A wish list in an e-mail to the company', bucket: 'What people say', why: 'It\'s worth reading, but it\'s still a statement.' }
    ]
    },
    {
      id: 'right-method-2',
      title: 'Two sources contradict each other',
      instructions: `<p>In the interviews, eight of nine say: "I read the notes about the weather." The website shows that 3 of 100 open the page. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Watch some of them on a windy morning', why: 'The contradiction is a find. Now you know where to look.' },
      { text: 'The people are lying', why: 'They aren\'t. They may mean the board, or they\'d like to be someone who reads it.' },
      { text: 'The numbers are wrong', why: 'Possible, but check before you say so.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What do website numbers tell you, and what don\'t they?', options: ['What many people did, but not why', 'Why people leave, but not how many', 'What people think about the website, in detail'], answer: 0, explain: 'For the "why", you have to meet people.' },
    { q: '"Would you use this?" Why are the answers unreliable?', options: ['People don\'t like answering questions', 'Hardly anyone knows their own future, and nearly everyone is polite', 'The question is too long'], answer: 1, explain: 'Better: ask about the past, or let people really try it.' },
    { q: 'What does triangulation mean in research?', options: ['Three people from the team ask the same question', 'Every person gets asked three times', 'Checking the same thing with methods that have different blind spots'], answer: 2, explain: 'If both say the same, you can rely on it more.' },
    { q: 'Which method shows where people get stuck in a design?', options: ['A survey sent to all customers of the last twelve months', 'A usability test', 'An interview about their habits'], answer: 1, explain: 'They do a task, and you watch.' }
  ],
  project:
  {
    id: 'right-method-p',
    title: 'Choose the methods',
    instructions: `<p>A swimming pool wants to know why fewer people come on weekday mornings.</p>`,
    kind: 'decision',
    prompts: [{ label: 'A question about "how many", and the method for it', placeholder: '...', rows: 4 }, { label: 'A question about "why", and the method for it', placeholder: '...', rows: 4 }, { label: 'What do people say, and how do you see what they do?', placeholder: '...', rows: 4 }, { label: 'What\'s the blind spot of each method?', placeholder: '...', rows: 4 }, { label: 'In which order would you do it, in one week?', placeholder: '...', rows: 4 }],
    checklist: ['I began with the questions, not with the methods', 'At least one method looks at behaviour'],
    model: `<p><b>How many:</b> entries per hour for the last two years, from the till. <b>Why:</b> talks with six people who used to come and don't any more.</p>
<p><b>Say:</b> the interviews. <b>Do:</b> two mornings at the entrance: who turns round at the door, and at what time?</p>
<p><b>Blind spots:</b> the till doesn't know who stayed away. In the interviews, they'll say "no time", as everybody does.</p>
<p><b>Order:</b> Monday the till, since it says <b>when</b> it began. Tuesday and Wednesday the entrance, Thursday the talks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
