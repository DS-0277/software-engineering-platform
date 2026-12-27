window.LESSONS.push({
  id: 'ai-good-at',
  title: 'What AI is good at here',
  summary: 'Drafts, formulas and explanations, and where it goes wrong.',
  sections: [
    {
      heading: 'A fast colleague without a memory of your shop',
      html: `
<p>An AI assistant has read enormous amounts of text: manuals, forums, books. So it can write SQL, DAX, formulas, titles and explanations, in seconds and in clean language. What it <b>doesn't</b> know: that Station Road is closed on Mondays, that cancelled orders are still in the table, and that "customer" means someone who bought something.</p>
<p>Think of it as a very well-read temp on the first day. Quick, polite, never tired, and <b>just as confident when wrong</b>.</p>
`
    },
    {
      heading: 'What it is good at, and what not',
      html: `
<div class="tbl"><table><tr><th>Good at</th><th>Weak at</th></tr><tr><td>A first draft of a query or formula</td><td>Knowing what your columns really mean</td></tr><tr><td>Explaining a formula that somebody else wrote</td><td>Knowing whether the number is plausible for your business</td></tr><tr><td>Translating: from SQL to DAX, from Excel to Power Query</td><td>Mental arithmetic with long lists</td></tr><tr><td>Suggesting ten titles, five questions, three charts</td><td>Deciding which question matters</td></tr><tr><td>Finding typing mistakes and missing brackets</td><td>Saying "I don't know" by itself</td></tr><tr><td>Practising: "Ask me ten interview questions about joins"</td><td>The latest changes in a tool</td></tr></table></div>
`
    },
    {
      heading: 'Why it calculates badly, and well',
      html: `
<p>A language model writes the next likely word. If you paste 500 numbers and ask for the sum, it can come out <b>nearly</b> right, and that is the worst kind of wrong.</p>
<p>But if the assistant writes a <b>formula or a query</b>, and a real program runs it, the calculation is exact. Many assistants do this by themselves today: they write a small program, let it run, and read out the result. So ask: "Show me the query you used." If there is one, you can check it. If there isn't, don't believe the number.</p>
`
    },
    {
      heading: 'The rule for this chapter',
      html: `
<p><b>You may let it write anything. You sign only what you have checked.</b></p>
<p>That is why this chapter comes so late. Whoever can't calculate a margin themselves can't see that the AI did it wrongly. You can, by now.</p>
`,
      tip: 'Ask it for the opposite: "What could be wrong with this analysis?" or "Under which conditions does this query give a wrong result?" As a critic, an assistant is often more useful than as an author.'
    }
  ],
  exercises: [
    {
      id: 'ai-good-at-1',
      title: 'Who does it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Let the AI draft it', 'Better do it yourself'],
      items: [
      { text: 'A regular expression that pulls postcodes out of addresses', bucket: 'Let the AI draft it', why: 'Tedious to write, easy to test.' },
      { text: 'Explain what a formula with five nested IFs does', bucket: 'Let the AI draft it', why: 'And then you compare with an example.' },
      { text: 'Decide whether returns count as sales', bucket: 'Better do it yourself', why: 'That is an agreement in your company.' },
      { text: 'Tell Milo that his shop is being looked at', bucket: 'Better do it yourself', why: 'A person tells another person.' },
      { text: 'Ten suggestions for a clearer chart title', bucket: 'Let the AI draft it', why: 'You choose, and check whether the title is true.' },
      { text: 'Judge whether 26% returns are plausible', bucket: 'Better do it yourself', why: 'Only somebody who knows the business can do that.' }
    ]
    },
    {
      id: 'ai-good-at-2',
      title: 'The long list',
      instructions: `<p>You paste 400 amounts into the chat and ask for the sum. The answer: "The total is $11,482.36." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask again and take the average of both answers', why: 'Two guesses don\'t make a sum.' },
      { text: 'Add it up in the spreadsheet, or have a formula written and run it there', why: 'Calculating is the job of a program, not of a text model.' },
      { text: 'Ask whether it is sure', why: 'It will say yes.' },
      { text: 'Use it, it even has cents', why: 'Decimal places are no proof.' }
    ],
      answer: 1,
      explain: 'Let it write the calculation, not do it in its head.'
    }
  ],
  quiz: [
    { q: 'What does an AI assistant not know by itself?', options: ['SQL', 'What your columns mean, and what is normal in your company', 'English', 'What an average is'], answer: 1, explain: 'You have to tell it.' },
    { q: 'Why isn\'t a language model a calculator?', options: ['It is too slow', 'It writes likely text. Exact numbers come from a program that it writes or runs', 'It knows no numbers', 'Calculating is forbidden'], answer: 1, explain: 'Ask for the query, not only for the result.' },
    { q: 'What do you sign?', options: ['Everything that sounds good', 'Nothing', 'Only what you have checked yourself', 'What the AI calls certain'], answer: 2, explain: 'The responsibility isn\'t handed over.' }
  ],
  project:
  {
    id: 'ai-good-at-p',
    title: 'Your division of work',
    instructions: `<p>Take a task from your everyday life or from this course (such as the Monday page) and split it into steps. For each one: AI, you, or both?</p>`,
    kind: 'decision',
    prompts: [{ label: 'The task and its steps', placeholder: '...', rows: 4 }, { label: 'What does the AI take over?', placeholder: '...', rows: 4 }, { label: 'What do you do in any case?', placeholder: '...', rows: 4 }, { label: 'How do you notice that something is wrong?', placeholder: '...', rows: 4 }],
    checklist: ['At least five steps', 'The definition and the decision stay with you', 'For every step the AI does, there is a check', 'Private data was thought of'],
    model: `<p><b>Task:</b> the Monday page. Steps: load the data, calculate the numbers, compare with the target, find what stands out, write three sentences, send it.</p>
<p><b>AI:</b> a first draft of the query, two suggestions for each sentence.</p>
<p><b>I:</b> the definitions, comparing with the till, deciding what stands out (it doesn't know about the roadworks), sending it.</p>
<p><b>Check:</b> the total must match the till. Each sentence must be visible in the chart. No customers' names go into the chat.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
