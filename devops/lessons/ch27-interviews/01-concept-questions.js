window.LESSONS.push({
  id: 'concept-questions',
  title: 'Concept questions',
  summary: 'Good answers are short, have an example, and name the price.',
  sections: [
    {
      heading: 'What is really being asked',
      html: `
<p>"What is a container?" is not a question about a definition. The interviewer wants to know three things: have you <b>used</b> it, do you know <b>what it is not good for</b>, and can you <b>explain</b> it to a colleague?</p>
<p>A good answer therefore has four parts and takes a minute to a minute and a half:</p>
<ol><li><b>The core</b> in one sentence.</li><li><b>How it works</b>, in two or three sentences.</li><li><b>An example</b> of your own.</li><li><b>The price</b>: when would you not use it?</li></ol>
`,
      examples: [
        { caption: 'An example: "What does a readiness probe do?"', noRun: true, lang: 'text', code: `Core:     It tells the cluster whether a pod may receive guests.
How:      The kubelet asks an address every few seconds. If it
          fails, the pod leaves the Service, but keeps running.
Example:  With us, the API was "running" for eight seconds before it
          was connected to the database. Each release cost 30 errors.
          Since the probe: none.
Price:    If it checks too much, for example a foreign service,
          then all pods leave at once when that one fails.` }
      ]
    },
    {
      heading: 'If you do not know the answer',
      html: `
<p>This happens to everybody, and it is not bad. Bad is guessing with confidence. Say:</p>
<ul><li>"I have not used that yet. From the name, I would expect that …"</li><li>"I know it from Docker, in Kubernetes I would look it up under …"</li><li>"I do not know. I would find out by …"</li></ul>
`,
      tip: 'Before each interview, look at the job advertisement: each tool named there will come up. For each of them, prepare <b>one</b> story from your own experience.'
    }
  ],
  exercises: [
    {
      id: 'concept-questions-1',
      title: 'Which answer convinces?',
      instructions: `<p>The question: "Why do you use Kubernetes?" Sort the answers.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Convinces', 'Does not convince'],
      items: [
      { text: '"Because we had to release several times a day without an interruption. For our small shop, one server would have been enough."', bucket: 'Convinces', why: 'A reason and a limit.' },
      { text: '"It keeps the number of copies by itself. In March a node failed, and we only noticed the next morning."', bucket: 'Convinces', why: 'An example that you have experienced.' },
      { text: '"We decided against it: three services, two people. A managed container service was enough."', bucket: 'Convinces', why: 'Not using something is also experience.' },
      { text: '"Because it is the standard."', bucket: 'Does not convince', why: 'Then what do you need it for?' },
      { text: '"It is scalable, highly available and cloud-native."', bucket: 'Does not convince', why: 'Three words from a brochure.' },
      { text: '"The previous team had introduced it."', bucket: 'Does not convince', why: 'Honest, but what do you think about it?' }
    ]
    },
    {
      id: 'concept-questions-2',
      title: 'Four sentences to one question',
      instructions: `<p>Choose <b>one</b> of the questions: "What is GitOps?", "What is an error budget?", "Why multi-stage builds?" Write the answer the way you would say it.</p>`,
      kind: 'decision',
      prompts: [{ label: 'The core', placeholder: 'One sentence', rows: 4 }, { label: 'How it works', placeholder: 'Two or three sentences', rows: 4 }, { label: 'An example of your own', placeholder: 'From work, or from this course', rows: 4 }, { label: 'The price', placeholder: 'When not?', rows: 4 }],
      checklist: ['The first sentence can stand alone', 'The example contains a number or a name', 'I have read it aloud, and it took less than 90 seconds'],
      model: `<p><b>Core:</b> An error budget is the amount of failure that we allow ourselves.</p>
<p><b>How:</b> With a goal of 99.5 % per month, half a percent may fail, around three and a half hours. As long as some of it is left, we release. When it is used up, we first repair.</p>
<p><b>Example:</b> In the café project, a bad release used up 60 % of the budget in one evening. After that, we postponed two new features and built the canary.</p>
<p><b>Price:</b> It is of no use if nobody keeps to it. And for a service with a handful of requests per day, percentages say little.</p>`,
      hint: 'Go back to the lesson and use its words.'
    }
  ],
  quiz: [
    { q: 'How long should the answer to a concept question be?', options: ['As long as possible, so that nothing is missing', 'One to one and a half minutes, then wait whether more is wanted', 'One word', 'Ten minutes, with a drawing'], answer: 1, explain: 'The interviewer can ask further. After ten minutes, nobody can.' },
    { q: 'You do not know the tool that is asked about. What do you say?', options: ['You invent something plausible', 'That you have not used it, and what you would compare it with or how you would find out', '"Nobody needs that"', 'Nothing'], answer: 1, explain: 'At work, you will be in exactly this situation every week.' },
    { q: 'What makes an answer credible?', options: ['Technical terms', 'An example of your own, with its limits', 'Speed', 'The name of a famous company'], answer: 1, explain: 'Definitions can be learned by heart. Experience cannot.' }
  ],
  project:
  {
    id: 'concept-questions-p',
    title: 'Your three stories',
    instructions: `<p>Most conversations contain the same three requests. Prepare them, with facts from your work, your studies or the capstone projects of this course.</p>`,
    kind: 'decision',
    prompts: [{ label: '"Tell me about an outage."', placeholder: 'Situation, what you did, result, what changed afterwards', rows: 4 }, { label: '"What did you improve?"', placeholder: 'With a number before and after', rows: 4 }, { label: '"When were you wrong?"', placeholder: 'And how did you notice?', rows: 4 }, { label: 'A question that you ask **them**', placeholder: 'About on call, releases or how they deal with mistakes', rows: 4 }],
    checklist: ['Each story takes less than two minutes', '"I" is used where it was me, and "we" where it was us', 'Nobody is made to look bad', 'Practice projects are called practice projects'],
    model: `<p><b>Outage (a practice project):</b> In my practice cluster, a third of all requests failed after a release. I informed the "guests", undid the release after two minutes and then found two more faults that nobody had noticed: a worker with a wrong address and a missing node. Since then, each release goes through a canary, and there is an alarm for missing nodes.</p>
<p><b>Improved:</b> Our pipeline took 14 minutes. I measured the steps, stored the dependencies in a cache and ran two jobs at the same time. Now it is 5 minutes, and people wait for the result instead of forgetting it.</p>
<p><b>Wrong:</b> I was sure that the network was slow, and searched there for an hour. It was the number of connections to the database. Now I write down my guess and the test for it before I start searching.</p>
<p><b>My question:</b> "What happened after your last outage, and what is different today?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
