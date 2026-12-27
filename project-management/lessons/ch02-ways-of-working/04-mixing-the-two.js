window.LESSONS.push({
  id: 'mixing-the-two',
  title: 'Mixing the two',
  summary: 'Hybrid projects: different parts need different ways of working, and the seams need care.',
  sections: [
    {
      heading: 'One project, two kinds of ground',
      html: `
<p>On 14 May the café opens. On the same day, guests should be able to order at the table with their phone. The building has walls, permits and a fixed date. The ordering screen is new, and nobody knows whether people will use it.</p>
<p>So you don't choose one way for the whole project. You choose <b>for each part</b>. That is a <b>hybrid</b> project, and in practice it is the most common kind.</p>
<div class="tbl"><table><tr><th>Part</th><th>What it is like</th><th>Way</th></tr><tr><td>Ground, walls, roof</td><td>Known, expensive to undo</td><td>Predictive</td></tr><tr><td>Kitchen safety check</td><td>Rules from outside</td><td>Predictive</td></tr><tr><td>Ordering at the table</td><td>New, cheap to change</td><td>Adaptive</td></tr><tr><td>Menu and prices</td><td>Can be tried out in the shop</td><td>Adaptive</td></tr></table></div>
`
    },
    {
      heading: 'The seams',
      html: `
<p>Inside each part things run well. Trouble comes where they touch:</p>
<ul><li><b>The electrician</b> needs to know in March where the tablets will hang. The app team says: "We'll see in April."</li><li><b>The app team</b> shows something new every two weeks. <b>Tom</b> plans once and expects that it stays like that.</li><li><b>Rosa</b> gets two kinds of report and can't compare them.</li></ul>
<p>Three things help. <b>Fixed points:</b> a few dates at which one side must have decided something, even in an adaptive part. "By 12 March we fix where the tablets hang. What is on the screen stays open until May." <b>One shared calendar</b> with only these points. <b>One report</b> in one language: what is safe, what is open, what do we need?</p>
`,
      tip: 'Don\'t argue about which way is better. Ask of every part: "What does it cost if we are wrong, and how soon will we notice?"'
    }
  ],
  exercises: [
    {
      id: 'mixing-the-two-1',
      title: 'The cables',
      instructions: `<p>The electrician comes on 15 March and has to know where the tablets will hang. The app team isn't sure whether there will be tablets at all, or whether guests use their own phones. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You ask for the cheapest decision that keeps both ways open: empty pipes in the wall at three places, for $180.', why: 'You buy yourself time to learn. That is a typical good move at a seam.' },
      { text: 'You leave out the tablets.', why: 'Perhaps right in the end, but nobody knows it yet.' },
      { text: 'You tell the electrician to come back in May.', why: 'The walls will be closed by then.' },
      { text: 'You force the app team to decide everything now.', why: 'They would guess, and then hold on to the guess.' }
    ],
      answer: 0,
      explain: 'At a seam, the best question is often: "What do we have to decide today, and what can stay open for a small price?"'
    },
    {
      id: 'mixing-the-two-2',
      title: 'A fixed point is agreed on',
      instructions: `<p>How do you agree on a fixed point between a predictive and an adaptive part?</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask what the predictive part has to know, and until when', 'Ask the adaptive part which piece of it can already be decided', 'Look for a cheap way to keep the rest open', 'Write down the date and the decision where both teams see it', 'Check one week before whether it will really be ready']
    }
  ],
  quiz: [
    { q: 'What is a hybrid project?', options: ['A project with two project managers', 'A project in which different parts use different ways of working', 'A project that starts agile and ends badly', 'A project with people in two countries'], answer: 1, explain: 'Most real projects are hybrid, even if nobody calls them that.' },
    { q: 'Where does trouble in hybrid projects come from most often?', options: ['From the predictive parts', 'From the adaptive parts', 'From the places where the parts touch', 'From the reports'], answer: 2, explain: 'That is why seams get dates and a shared calendar.' },
    { q: 'What is a fixed point?', options: ['A date at which one part has decided something that the other part needs', 'A price that can\'t change', 'The last day of the project', 'A meeting that can\'t be moved'], answer: 0, explain: 'It says what must be decided. Everything else may stay open.' }
  ],
  project:
  {
    id: 'mixing-the-two-p',
    title: 'Two rhythms for the festival',
    instructions: `<p>Fern & Field organises a garden festival on 15 May: stage, electricity, food stands, a programme with workshops, and a website with registration.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which parts do you plan ahead? Why?', placeholder: '...', rows: 4 }, { label: '2. Which parts do you develop in small steps? Why?', placeholder: '...', rows: 4 }, { label: '3. Two seams: where does one part need something from the other?', placeholder: '...', rows: 4 }, { label: '4. One fixed point with a date for each seam', placeholder: '...', rows: 4 }],
    checklist: ['I decided for each part, not for the whole festival', 'My reasons are about the cost of being wrong', 'Each seam has a date', 'Something cheap keeps the open part open'],
    model: `<p><b>Plan ahead:</b> stage, electricity, permission of the town. They have delivery times, and mistakes are dangerous.</p>
<p><b>Small steps:</b> the workshop programme and the website. We open registration early with three workshops and see what fills up.</p>
<p><b>Seams:</b> 1. The town wants to know how many people come. The number comes from the registration. 2. The electrician has to know how many stands need power. The food stands are still being chosen.</p>
<p><b>Fixed points:</b> 1 April: we tell the town "at most 600", whatever the registration says. 20 April: number of stands with power is fixed. Which stands they are stays open until 5 May.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
