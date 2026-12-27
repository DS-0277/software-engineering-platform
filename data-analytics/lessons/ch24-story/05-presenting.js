window.LESSONS.push({
  id: 'presenting',
  title: 'Presenting',
  summary: 'Structure, hard questions, "I don\'t know yet".',
  sections: [
    {
      heading: 'Before the talk',
      html: `
<p>Three questions before you open the slides:</p>
<ol><li><b>What should be different afterwards?</b> A decision, a yes, a date.</li><li><b>Who sits there, and what are they worried about?</b> Tess thinks of the costs, Milo of his shop, Ida of her campaign.</li><li><b>What is the one sentence they should tell others?</b></li></ol>
<p>And talk to the most important people <b>beforehand</b>. Nobody likes to be surprised in front of everyone. Milo has to know the numbers of Station Road before the meeting, not learn them there.</p>
`
    },
    {
      heading: 'The structure',
      html: `
<p>One message per slide, in the title. Before you talk about a chart, explain it: "Along the bottom you see the months, the green line is Online." Then wait for two seconds. Then say what it means.</p>
<p>Plan for half of the time. Questions are the best part.</p>
`,
      examples: [
        { caption: 'Ten minutes', noRun: true, lang: 'text', code: `1  The suggestion                          1 minute
2  Why now?                                1 minute
3  Three reasons, one chart each           4 minutes
4  What speaks against it, and what then   2 minutes
5  What I need from you today              1 minute
   A minute of air, then questions` }
      ]
    },
    {
      heading: 'Hard questions',
      html: `
<p><b>"That can't be right, my number is different."</b> Don't defend, clarify: "Interesting. Which period does yours cover?" It is nearly always a definition: with or without returns, by order date or by payment date.</p>
<p><b>"And how is it on Tuesdays in the rain?"</b> If it is important for the decision, note it down and deliver it. If not: "I can look it up. Would it change our decision today?"</p>
<p><b>"Are you sure?"</b> Say how sure: "That the drop came from the roadworks: very. That all customers come back: no, June was only one month."</p>
<p><b>"I don't know yet"</b> is a complete sentence. Add <b>when</b> you will know. Whoever guesses in front of everyone will be caught at some point, and then all the earlier numbers are in doubt as well.</p>
`,
      tip: 'Keep a page with the numbers behind the numbers (definitions, totals per year and shop) in your bag. It answers two thirds of all questions, and it calms you.'
    }
  ],
  exercises: [
    {
      id: 'presenting-1',
      title: 'Ten minutes about Station Road',
      instructions: `<p>Bring your talk into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['"I suggest: we keep Station Road open, and win back customers in September."', '"Why today? The lease has to be extended by 31 July."', '"The drop fits exactly with the roadworks." (chart with a note)', '"In June, the shop was back at last year\'s level." (chart)', '"What speaks against it: June is only one month."', '"I need a yes to the extension by one year, and $600 for the letter."']
    },
    {
      id: 'presenting-2',
      title: 'A question out of the blue',
      instructions: `<p>Tess asks: "What share of the returns is refunded in cash?" You have no idea. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"I don\'t know. Do you need it for today\'s decision? Otherwise you\'ll have it tomorrow by noon."', why: 'Honest, with a date, and it keeps the thread.' },
      { text: '"Good question!" and on to the next slide', why: 'Everyone notices.' },
      { text: '"About 40%."', why: 'If it is 12%, you have lost more than this answer.' },
      { text: '"That\'s not relevant."', why: 'Perhaps it is, for Tess.' }
    ],
      answer: 0,
      explain: '"I don\'t know yet" costs nothing if a date follows.'
    }
  ],
  quiz: [
    { q: 'What does the first minute of a talk belong to?', options: ['The agenda', 'The method', 'The suggestion', 'A joke'], answer: 2, explain: 'Then everybody knows what the rest is about.' },
    { q: '"My number is different." What do you ask first?', options: ['"Who gave it to you?"', '"Which period and which definition does it have?"', '"Do you have a degree?"', 'Nothing, you go on'], answer: 1, explain: 'Different numbers usually answer different questions.' },
    { q: 'You don\'t know an answer. What is best?', options: ['Estimate, and sound certain', '"I don\'t know yet, you\'ll have it by tomorrow noon"', 'Change the subject', 'Blame the data'], answer: 1, explain: 'And then deliver it by tomorrow noon.' }
  ],
  project:
  {
    id: 'presenting-p',
    title: 'Your ten minutes',
    instructions: `<p>Plan a talk about the subscriptions. Findings: 505 subscriptions since the beginning, 293 of them ended. Of those who came through Instagram, 79% have cancelled, through friends 34%. The team sits there: Rosa (decides), Ida (pays for the ads out of her budget), Tess (books).</p>`,
    kind: 'decision',
    prompts: [{ label: 'What should be different afterwards?', placeholder: '...', rows: 4 }, { label: 'Whom do you talk to beforehand, about what?', placeholder: '...', rows: 4 }, { label: 'The first sentence', placeholder: '...', rows: 4 }, { label: 'Slides: the titles only', placeholder: '...', rows: 4 }, { label: 'The hardest question, and your answer', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence is the suggestion', 'The titles of the slides alone tell the story', 'Ida doesn\'t hear about it for the first time in front of everyone', 'The answer to the hardest question says how sure you are'],
    model: `<p><b>Different afterwards:</b> in July, the $600 for Instagram subscriptions go into "bring a friend".</p>
<p><b>Beforehand:</b> with Ida, alone, two days before. She may know why it is like that (a voucher that attracted many who only wanted the first box).</p>
<p><b>First sentence:</b> "I suggest that in July we put the money for subscriptions into recommendations instead of Instagram, as a test for one month."</p>
<p><b>Titles:</b> More than half of all subscribers have cancelled. Those from Instagram leave twice as often as those from friends. A subscriber through a friend therefore brings much more. Test in July: $600 for "bring a friend". What we'll look at on 1 October.</p>
<p><b>Hardest question:</b> "But isn't it simply because the Instagram people are younger?" Answer: "Could be, I don't know their age. For the decision, it is enough that they leave. Whether the friends' way can be made larger is what the test shows."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
