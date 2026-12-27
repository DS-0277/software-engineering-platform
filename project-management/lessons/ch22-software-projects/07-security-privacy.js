window.LESSONS.push({
  id: 'security-privacy',
  title: 'Security, privacy and access',
  summary: 'Bringing them in early.',
  sections: [
    {
      heading: 'The expensive late question',
      html: `
<p>Two weeks before the launch, somebody asks: "By the way, what are you storing about customers?" Now it's getting expensive. Three topics that people like to forget, and that are cheap at the beginning and expensive at the end:</p>
<ul><li><b>Security:</b> who mustn't get at it, and how do we prevent that?</li><li><b>Privacy:</b> which personal data do we have, what for, and when do we delete them?</li><li><b>Accessibility:</b> can somebody use it who can't see well, can't hear, or can't use a mouse?</li></ul>
<p>As a project manager, you don't have to solve them. You have to make sure that <b>the right people are asked in week 1</b>.</p>
`
    },
    {
      heading: 'Five questions for week 1',
      html: `
<ol><li>Which data of people do we collect? <b>Do we really need every single one?</b> (What you don't have can't be stolen.)</li><li>Who may see what?</li><li>What would be the worst thing that somebody could do with it?</li><li>How long do we keep it, and who deletes it?</li><li>Who can't use it as we're planning it?</li></ol>
<p>Depending on the country, laws come on top: in the EU the <b>GDPR</b> for data, and since June 2025 the <b>European Accessibility Act</b> for many digital services. Whether and how they apply to you, a specialist has to say. Your task's to ask them early.</p>
`,
      tip: 'Make "Which data, what for, until when?" a fixed line in every story that has something to do with customers. It takes one minute and saves whole weeks.'
    }
  ],
  exercises: [
    {
      id: 'security-privacy-1',
      title: '"Take the date of birth as well"',
      instructions: `<p>Marketing would like the date of birth when ordering, "that could be useful some day". What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"That\'s forbidden."', why: 'Not necessarily. But they ought to have a good reason.' },
      { text: '"Make it voluntary."', why: 'Better. But the question of what for remains.' },
      { text: '"Fine, one more field."', why: 'And one more thing that can be stolen and has to be explained and deleted.' },
      { text: '"What would we do with it, concretely, in the next three months? If nothing, we leave it out."', why: 'The best protection is not having it.' }
    ],
      answer: 3
    },
    {
      id: 'security-privacy-2',
      title: 'Which topic is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Security', 'Privacy', 'Accessibility'],
      items: [
      { text: 'Omar\'s password is "omar"', bucket: 'Security', why: '' },
      { text: 'Somebody can see other people\'s orders by changing the number in the address', bucket: 'Security', why: '' },
      { text: 'Addresses from 2019 are still stored', bucket: 'Privacy', why: '' },
      { text: 'Nobody knows why we store the phone number', bucket: 'Privacy', why: '' },
      { text: 'Light grey text on a cream background', bucket: 'Accessibility', why: '' },
      { text: 'The button can only be used with a mouse', bucket: 'Accessibility', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'When do you ask about security and privacy?', options: ['Before the launch', 'In the first week', 'When something\'s happened', 'Never, that\'s for the engineers'], answer: 1, explain: 'Cheap at the beginning, expensive at the end.' },
    { q: 'What\'s the best protection for data that you don\'t need?', options: ['A long password', 'Not collecting them in the first place', 'Encryption', 'A second copy'], answer: 1, explain: 'What you don\'t have can\'t be stolen.' },
    { q: 'What\'s the project manager\'s role in security?', options: ['Finding the gaps themselves', 'Seeing to it that the right people are asked early and that there\'s time for it in the plan', 'None', 'Forbidding everything'], answer: 1, explain: 'You don\'t have to know it, but you do have to ask.' }
  ],
  project:
  {
    id: 'security-privacy-p',
    title: 'Five questions to yourself',
    instructions: `<p>Take a list, a file or an app with data about other people (club list, class list, photos).</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s in it, and do you need every single thing?', placeholder: '...', rows: 4 }, { label: '2. Who has access? Who really should?', placeholder: '...', rows: 4 }, { label: '3. What\'s the worst that could happen?', placeholder: '...', rows: 4 }, { label: '4. What do you delete today? When next?', placeholder: '...', rows: 4 }],
    checklist: ['I found something that I don\'t need', 'I really removed one access', 'There\'s a date for the next time'],
    model: `<p><b>Club list, 64 people.</b> Name, phone, address, birthday, bank details, allergies(!).</p>
<p><b>Needed:</b> name, phone. Bank details only for the treasurer. Allergies: from a trip in 2022.</p>
<p><b>Access:</b> 19 people, because the link has been in the chat since 2021. Should be: three.</p>
<p><b>Worst case:</b> bank details in the wrong hands.</p>
<p><b>Deleted today:</b> allergies, birthdays, 11 people who left. New link. <b>Next:</b> every January after the general meeting.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
