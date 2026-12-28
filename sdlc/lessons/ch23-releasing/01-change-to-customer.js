window.LESSONS.push({
  id: 'change-to-customer',
  title: 'From change to customer',
  summary: 'Build once, try it out, carry the very same thing onwards.',
  sections: [
    {
      heading: 'Three words that get mixed up',
      html: `
<ul><li><b>Build:</b> the code becomes something that runs, a package. Web page, app, installer.</li><li><b>Deploy:</b> the package is put on a machine and runs there.</li><li><b>Release:</b> the customers get to use it.</li></ul>
<p>Deploying and releasing can be days apart. Rosa's new page can be running on the real server for a week without anybody seeing it, because the switch (Lesson 16.4) is still off.</p>
`
    },
    {
      heading: 'Build once',
      html: `
<p>The most important rule: <b>the package that you tested is the package that goes out.</b> Not one that was built again from "the same" code. Between two builds, a library may have changed, or a setting, or a clock.</p>
<p>So the package gets a number and is carried from place to place:</p>
<p>Place | What is it for? | Which data? Your computer | Building and trying out | A handful of invented ones Test | Automatic tests, Elif | Invented ones, fresh every time Staging | Dress rehearsal, as much like the real thing as possible | Invented ones, but as many as in real life Production | The real thing | Real people</p>
<p>What differs from place to place (addresses, keys, how many machines) isn't in the package. It's <b>configuration</b>, and comes from outside.</p>
`,
      tip: 'Write the version on the page, small, at the bottom: "1.4.0". Then every report from a customer begins with the right question answered.'
    }
  ],
  exercises: [
    {
      id: 'change-to-customer-1',
      title: 'From the merge to Mrs. Yilmaz',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The change is merged after its review', 'The pipeline builds one package and gives it a number', 'The automatic tests run against this package', 'The same package is installed on staging and tried out', 'The same package goes to production, with the switch still off', 'The switch is turned on for Fern & Field\'s own people', 'The switch is turned on for everybody']
    },
    {
      id: 'change-to-customer-2',
      title: 'Inside the package, or from outside?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the package', 'From outside'],
      items: [
      { text: 'The code of the pages', bucket: 'In the package', why: 'It\'s what you\'ve tested' },
      { text: 'The password of the database', bucket: 'From outside', why: 'Different everywhere, and secret' },
      { text: 'The libraries, in fixed versions', bucket: 'In the package', why: 'Otherwise it\'s not the same any more' },
      { text: 'The address of the payment service: test or real', bucket: 'From outside', why: 'Never test with real money' },
      { text: 'The program for changing the tables', bucket: 'In the package', why: 'Belongs to exactly this version' },
      { text: 'How many machines are running', bucket: 'From outside', why: 'Four on Monday, two on Sunday' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s the difference between "deploy" and "release"?', options: ['None', 'Deployed means it\'s running there; released means people can use it', 'Deploy is for phones'], answer: 1, explain: 'A switch lies between the two.' },
    { q: 'Why build only once?', options: ['So that exactly what was tested goes out', 'Because building costs money', 'Because Git can only do it once'], answer: 0, explain: 'Two builds are two different things, even from the same code.' },
    { q: 'Where do passwords belong?', options: ['In the code, but well hidden', 'In the package', 'Outside, in the configuration of each place'], answer: 2, explain: 'And never in Git.' }
  ],
  project:
  {
    id: 'change-to-customer-p',
    title: 'Your places',
    instructions: `<p>Draw the way of a change in your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which places are there? What\'s each one for?', placeholder: '...', rows: 4 }, { label: '2. Is it built once, or again at every place?', placeholder: '...', rows: 4 }, { label: '3. What comes from outside?', placeholder: '...', rows: 4 }, { label: '4. Which data are in each place?', placeholder: '...', rows: 4 }, { label: '5. Where can you see which version is running?', placeholder: '...', rows: 4 }],
    checklist: ['The package that\'s tested is the one that goes out', 'No real customer data on the test system', 'No passwords in the package'],
    model: `<p><b>Places:</b> my laptop, the old laptop at the back (staging), the laptop at the counter.</p>
<p><b>Built:</b> once. I copy the folder with the number in its name.</p>
<p><b>From outside:</b> a small file with the path to the data and the name of the printer.</p>
<p><b>Data:</b> 20 invented tools in the back, the real ones at the counter.</p>
<p><b>Version:</b> at the bottom of each page, next to the date.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
