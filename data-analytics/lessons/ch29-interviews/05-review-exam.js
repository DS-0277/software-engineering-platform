window.LESSONS.push({
  id: 'review-exam',
  title: 'Review and final exam',
  summary: 'The whole course on one page, a look for gaps, and 100 questions.',
  sections: [
    {
      heading: 'The whole course in fifteen sentences',
      html: `
<ol><li>An analysis begins with a decision that somebody has to make, not with data (Chapters 1, 2).</li><li>First ask what one row stands for, and who is missing (3).</li><li>In a spreadsheet, every number is either an input or a formula, and one can see which (4, 5).</li><li>Look before you clean, count what you remove, and reconcile with a trusted total (6).</li><li>Whatever you do twice, record in a query (7).</li><li>After each join, count the rows (8).</li><li>An average hides more than it shows. Look at the spread and the groups (9).</li><li>Numbers wobble. Small groups wobble most (10).</li><li>Together isn't because. Ask what would have happened otherwise (11, 12).</li><li>A chart answers one question, and its title says the answer (13, 24).</li><li>A metric without a definition is a quarrel in waiting (14, 15).</li><li>Compare the same with the same, and give each forecast a range (16).</li><li>If a number moves: is it real, where is it, and only then why (17).</li><li>A model has facts in the middle and dimensions around them. A measure is calculated anew in each cell (18 to 23).</li><li>Show people only what they may see, check what an AI writes, and write down what you decided (25 to 27).</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>There are <b>100 questions</b> from the whole course. Afterwards you see for <b>each chapter</b> how many you had right, with links to those that are worth another look.</p>
<ul><li>Take your time: about an hour.</li><li>Read the explanation after each question, also when you were right.</li><li>80 out of 100 is a very good result. Under 60? Repeat the weak chapters, and try again in a week.</li></ul>
<p>You will find it at the very bottom of the list on the left, or <a href="#/final">here</a>.</p>
`,
      tip: 'Don\'t take the exam straight after learning. After a night\'s sleep, it shows what has really stayed.'
    }
  ],
  exercises: [
    {
      id: 'review-exam-1',
      title: 'One last case',
      instructions: `<p>Rosa calls: "The website sold twice as much yesterday as usual! What did we do right?" What is your first sentence?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Great, I\'ll write a success story"', why: 'About what?' },
      { text: '"I\'m glad! Let me first look at whether they were many customers or one large order, and whether each order was only counted once"', why: 'Is it real, where is it, then why. You\'ve got it.' },
      { text: '"That was surely Ida\'s post"', why: 'Perhaps. That can be checked, right after the first question.' },
      { text: '"One day says nothing"', why: 'Often true, but twice as much deserves a look.' }
    ],
      answer: 1,
      explain: 'Friendly, curious, and in the right order.'
    }
  ],
  quiz: [
    { q: 'Which skill remains when all the tools have been replaced?', options: ['Knowing the menus by heart', 'Turning a vague wish into a question, and testing the answer', 'The names of the functions', 'The colours of the logo'], answer: 1, explain: 'Tools change every few years. "What is one row?" has been the first question for decades.' },
    { q: 'What do you do with a chapter that was weak in the exam?', options: ['Ignore it', 'Do its exercises again, and try the questions once more a few days later', 'Read the summary ten times', 'Start the course from the beginning'], answer: 1, explain: 'Doing it yourself brings more than reading.' },
    { q: '"The number is wrong!" What is your first sentence from now on?', options: ['"It\'s always the data."', '"I checked it."', '"Which number did you expect, and where does it come from?"', '"Refresh the page."'], answer: 2, explain: 'Two numbers, two definitions. The rest is searching.' }
  ],
  project:
  {
    id: 'review-exam-p',
    title: 'What stays with you?',
    instructions: `<p>Four short answers. In half a year, you'll be glad that you wrote them down.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What surprised you most?', placeholder: '...', rows: 4 }, { label: 'What will you use first?', placeholder: 'This week, at work or at home', rows: 4 }, { label: 'What do you still not understand?', placeholder: 'And which lesson might help', rows: 4 }, { label: 'Your next project', placeholder: 'A question, a data source, a date', rows: 4 }],
    checklist: ['The project has a question, not just a topic', 'It fits into four evenings', 'Somebody else could understand it from your notes'],
    model: `<p><b>Surprising:</b> how often the total looks fine while a part of it is collapsing. And that the most important minute is the one before the first query.</p>
<p><b>First:</b> the list of our club's members: clean it, reconcile it, and make the monthly update a query.</p>
<p><b>Not understood:</b> the difference between a table calculation and a level of detail in Tableau. Lesson 22.3 once more.</p>
<p><b>Next project:</b> At which stop does bus line 7 lose the most time? Open data of the city, a page with one chart and a suggestion. Until 31 January.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
