window.LESSONS.push({
  id: 'continuous-delivery',
  title: 'Continuous delivery',
  summary: 'Small changes flowing through every phase, every day.',
  sections: [
    {
      heading: 'From rounds to a stream',
      html: `
<p>What if the step gets so small that one change goes through all phases on its own? Written in the morning, reviewed at noon, tested by itself, with the customers in the afternoon.</p>
<p>This is <b>continuous delivery</b>: every change that passes the checks <b>could</b> go to the customers at any time. If it goes there by itself, without anybody pressing a button, it's called <b>continuous deployment</b>.</p>
<p><b>DevOps</b> is the way of working behind it: the people who build it and the people who run it share the work, the tools and the responsibility. The <a href="../devops/index.html">DevOps course</a> shows how pipelines are built.</p>
`
    },
    {
      heading: 'Why small is safer',
      html: `
<p>It sounds dangerous: releasing twenty times a week? It's the other way round:</p>
<ul><li>If something breaks, it was the <b>one small change</b> from an hour ago, not one of 300.</li><li>Going back is easy.</li><li>Because you do it every day, <b>releasing becomes boring</b>. And boring is good.</li></ul>
<p>The research of the DORA team has shown for years that teams that release often are not automatically less stable. The best do both well. Lesson 27.2 shows how it's measured.</p>
`
    },
    {
      heading: 'What it takes',
      html: `
<ul><li>Tests that you trust, and that finish in minutes</li><li>A pipeline that does every step the same way (Chapter 23)</li><li>A way to hide unfinished things, for example behind a switch</li><li>Somebody who sees quickly that something is wrong</li></ul>
<p>And it doesn't fit everywhere. App stores check every release, so for phone apps you collect a few changes. A medical device isn't changed twenty times a week. But the habit of "always ready" helps there too.</p>
`,
      tip: 'Count for one month how long a finished change waits before a customer gets it. Many teams are surprised: hours of work, weeks of waiting.'
    }
  ],
  exercises: [
    {
      id: 'continuous-delivery-1',
      title: 'Which one is it?',
      instructions: `<p>Every change at Little Oak is tested by itself and packed. On Tuesdays and Thursdays, Kofi presses "Release" after a look at the list. What is that?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Code and fix', why: 'There are checks here.' },
      { text: 'Waterfall', why: 'Everything would come at the end.' },
      { text: 'Continuous delivery', why: 'It could go out at any time. A person decides when.' },
      { text: 'Continuous deployment', why: 'Then nobody would press a button.' }
    ],
      answer: 2,
      explain: 'Delivery: it could go. Deployment: it goes by itself.'
    },
    {
      id: 'continuous-delivery-2',
      title: 'Small and often, or collected?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Small and often', 'Collected'],
      items: [
      { text: 'A web page for booking', bucket: 'Small and often', why: 'You can release it at any time.' },
      { text: 'An app in the app store', bucket: 'Collected', why: 'A review comes before every release.' },
      { text: 'The server behind both of them', bucket: 'Small and often', why: 'Nobody has to install anything.' },
      { text: 'The program inside a heart monitor', bucket: 'Collected', why: 'Every version needs proof.' },
      { text: 'The help texts', bucket: 'Small and often', why: 'The smallest risk of all.' },
      { text: 'The program that Paul installs on the front desk computer', bucket: 'Collected', why: 'Updating it every day would disturb the work.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the difference between continuous delivery and continuous deployment?', options: ['There\'s none', 'With delivery every change could go out, with deployment it goes out by itself', 'Delivery is only for phone apps'], answer: 1, explain: 'The difference is one button.' },
    { q: 'Why are small releases usually safer?', options: ['If something breaks, there are few possible causes, and going back is easy', 'Because small changes have no mistakes', 'Because customers don\'t notice them'], answer: 0, explain: 'One change from an hour ago, not one of 300.' },
    { q: 'Which product is hard to release twenty times a week?', options: ['A web page', 'A server', 'An app that has to pass the review of a store'], answer: 2, explain: 'And products for which every version needs proof.' }
  ],
  project:
  {
    id: 'continuous-delivery-p',
    title: 'What stands in the way?',
    instructions: `<p>Take a team that releases every three months. Plan the way to every two weeks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What takes long today? Guess three things', placeholder: '...', rows: 4 }, { label: '2. Which of them would you change first, and how?', placeholder: '...', rows: 4 }, { label: '3. What must be true before you release without fear?', placeholder: '...', rows: 4 }, { label: '4. Who might be against it, and which good reason do they have?', placeholder: '...', rows: 4 }],
    checklist: ['I begin with one thing', 'The fear is taken seriously', 'Going back is part of my plan'],
    model: `<p><b>Takes long:</b> three weeks of testing by hand, a release night with 40 steps, waiting for a signature.</p>
<p><b>First:</b> a script for the 40 steps. It doesn't change what we do, only how. After that, the night is one hour.</p>
<p><b>Before we release without fear:</b> we can go back in ten minutes, and we've practised it.</p>
<p><b>Against it:</b> support. "Every release brings calls." They're right. So support sees the list two days before, and we start with small changes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
