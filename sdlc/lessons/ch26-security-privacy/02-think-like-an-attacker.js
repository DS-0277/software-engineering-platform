window.LESSONS.push({
  id: 'think-like-an-attacker',
  title: 'Thinking like an attacker',
  summary: 'A simple threat model in one hour.',
  sections: [
    {
      heading: 'Four questions',
      html: `
<p>Threat modelling sounds like a big thing. Adam Shostack has boiled it down to four questions:</p>
<ol><li><b>What are we building?</b> A sketch: who talks to whom, where are the data?</li><li><b>What can go wrong?</b></li><li><b>What are we going to do about it?</b></li><li><b>Did we do a good job?</b></li></ol>
<p>For question 2, <b>STRIDE</b> helps, six words from Microsoft, one for each kind of trouble:</p>
<p>Letter | In plain words | At Plant Clinic <b>S</b>poofing | Pretending to be somebody else | Signing in as Lena <b>T</b>ampering | Changing something secretly | $25 becomes $0 on the way <b>R</b>epudiation | "It wasn't me!" | Who refunded these $400? <b>I</b>nformation disclosure | Seeing something you shouldn't | Other people's photos <b>D</b>enial of service | So much that nothing works any more | 100,000 photos at night <b>E</b>levation of privilege | Taking rights | A customer opens the staff page</p>
`
    },
    {
      heading: 'Where to look',
      html: `
<p>Threats live where something crosses a <b>border</b>: from the phone to the server, from the server to the payment service, from a customer to staff. Draw the borders into your sketch with a dashed line, and go along them.</p>
<p>And don't forget the ordinary ones: the nosy colleague, the angry ex-boyfriend, the lost laptop. They come far more often than a hacker in a hood.</p>
`
    },
    {
      heading: 'Not everything needs an answer',
      html: `
<p>For each threat, there are four answers: <b>prevent</b> it, make it <b>smaller</b>, hand it to <b>somebody else</b> (the payment service keeps the card numbers), or <b>live with it</b>, written down with a name. "Somebody in the queue looks over your shoulder" is something you can live with.</p>
`,
      tip: 'Do it with people who don\'t write code. Paul had the best idea in the entire hour: "I just call and say I\'m Mrs. Yilmaz. You always believe me."'
    }
  ],
  exercises: [
    {
      id: 'think-like-an-attacker-1',
      title: 'Which letter is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Spoofing', 'Tampering', 'Repudiation', 'Information disclosure', 'Denial of service', 'Elevation of privilege'],
      items: [
      { text: 'Paul calls and says he\'s Mrs. Yilmaz', bucket: 'Spoofing', why: 'Pretending to be somebody else' },
      { text: 'Somebody changes the price in the browser before sending it', bucket: 'Tampering', why: 'Changed on the way' },
      { text: 'A visit was deleted, and nobody can say by whom', bucket: 'Repudiation', why: 'No trace' },
      { text: 'The error message shows the names of the tables', bucket: 'Information disclosure', why: 'Seen what they shouldn\'t' },
      { text: 'A script books all 14 visits every day', bucket: 'Denial of service', why: 'Nobody else can get in' },
      { text: 'Whoever changes "role=customer" to "role=staff" is staff', bucket: 'Elevation of privilege', why: 'Taken rights' }
    ]
    }
  ],
  quiz: [
    { q: 'What are the four questions of a threat model?', options: ['Who, when, where, how much?', 'What are we building, what can go wrong, what do we do about it, did we do a good job?', 'Red, yellow, green, black?'], answer: 1, explain: 'One hour, one page.' },
    { q: 'Where do most threats live?', options: ['In the logo', 'At the borders, where something goes from one side to another', 'In the middle of a function'], answer: 1, explain: 'Draw them in with a dashed line.' },
    { q: 'May you leave a threat without doing anything about it?', options: ['Yes, if it\'s a decision, written down, by somebody who\'s allowed to decide it', 'Never', 'Yes, just don\'t mention it'], answer: 0, explain: 'Living with it is an answer. Overlooking it isn\'t.' }
  ],
  project:
  {
    id: 'think-like-an-attacker-p',
    title: 'One hour, one page',
    instructions: `<p>Make a threat model for one part of your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What are we building? Describe the sketch: who, what, where are the borders?', placeholder: '...', rows: 4 }, { label: '2. What can go wrong? At least six, with a letter from STRIDE', placeholder: '...', rows: 4 }, { label: '3. The three worst: what do you do about them?', placeholder: '...', rows: 4 }, { label: '4. What do you live with, and who decided that?', placeholder: '...', rows: 4 }, { label: '5. How will you check that it works?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody who doesn\'t write code took part', 'At least one threat comes from inside', 'Each of the three has a ticket'],
    model: `<p><b>Building:</b> the counter's page, my laptop, the file with members. Border: the library's wifi, which the public uses as well.</p>
<p><b>Wrong:</b> S: anybody at the laptop is "Ana". T: a loan is deleted. R: nobody knows by whom. I: the list with telephone numbers lies open. D: laptop stolen. E: there are no roles, so nothing to take.</p>
<p><b>Three:</b> lock the screen after 5 minutes; write down every deletion; encrypt the disk.</p>
<p><b>Live with it:</b> Tom sees Karl's loans. Ana decided.</p>
<p><b>Check:</b> I'll try it myself on Saturday, as a "thief".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
