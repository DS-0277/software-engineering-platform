window.LESSONS.push({
  id: 'idea-on-one-page',
  title: 'The idea on one page',
  summary: 'Problem, people, first version, what it isn\'t.',
  sections: [
    {
      heading: 'Everything you\'ve learned, once in a row',
      html: `
<p>This chapter builds Market Day from the very beginning, as you'd do it with an agent. You already know many pieces: now, you'll see how they fit together. Nine lessons, one Saturday at the end.</p>
<p>It begins without an agent. Mara, the organiser, says: "At nine, the rye's gone, and at noon, Abel takes twenty rolls home again. Can't we have people order beforehand?"</p>
`
    },
    {
      heading: 'The page',
      html: `
<p>Not a specification. <b>One page</b> that fits on the table between the two of you:</p>
<ul><li><b>The problem,</b> in the words of the people who have it</li><li><b>For whom?</b> Two or three kinds of people, by name</li><li><b>The first version:</b> as little as possible that really helps</li><li><b>What it isn't:</b> just as important. Otherwise, the agent (and you) will build it</li><li><b>How do we notice that it helps?</b> One number</li><li><b>What we don't know</b></li></ul>
<p>An agent is a good sparring partner here: "Read this page. Ask me the five questions whose answers would change the most." It's a bad author: it'll happily write ten pages, and nobody will read them.</p>
`
    }
  ],
  exercises: [
    {
      id: 'idea-on-one-page-1',
      title: 'Market Day on one page',
      instructions: `<p>Write the page. Mara is going to read it, and the agent as well.</p>`,
      kind: 'doc',
      title: 'docs/idea.md',
facts: '<b>From the talk with Mara</b><ul><li>12 stalls, around 200 customers each Saturday, 8 to 12</li><li>"At nine, the rye\'s gone. At noon, Abel takes rolls home."</li><li>"Bea has an old phone, and she doesn\'t like apps"</li><li>"Paying? On the spot, as always"</li><li>"Delivery? No. People are supposed to come!"</li><li>Orders should close on Friday at 18:00, because Abel bakes at night</li></ul>',
parts: [
  { id: 'prob', label: 'The problem', rows: 2, need: [[['rye', 'bread', 'gone', 'sold out'], 'What happens today'], [['home', 'left over', 'too much', 'throw'], 'And on the other side']] },
  { id: 'who', label: 'For whom', rows: 2, need: [[['customer', 'ada'], 'Those who order'], [['stall', 'abel', 'bea'], 'Those who sell']] },
  { id: 'v1', label: 'The first version', rows: 3, need: [[['order'], 'Ordering beforehand'], [['friday', '18:00'], 'Until when?'], [{ max: 60 }, 'At most 60 words']] },
  { id: 'not', label: 'What it isn\'t', rows: 2, need: [[['pay'], 'Paying online'], [['deliver'], 'Delivery']] },
  { id: 'num', label: 'How we notice that it helps', rows: 1, need: [[{ number: true }, 'A number'], [['week', 'saturday', 'month', 'after'], 'By when?']] }],
      solution: `prob: At nine, the rye is gone and people go home disappointed. At noon, Abel takes twenty rolls home again.
who: Customers like Ada who come regularly. Stallholders like Abel and Bea, some of them with an old phone.
v1: Customers see the stalls and order until Friday 18:00. Each stall gets a list on Friday evening. Collecting and paying on Saturday, on the spot.
not: No online payment, no delivery, no app from a shop, no accounts for customers.
num: After four Saturdays, at least 40 orders per week, and Abel takes home fewer than 5 rolls.`
    }
  ],
  quiz: [
    { q: 'What belongs on the page, apart from what you want to build?', options: ['What it isn\'t', 'The names of the files', 'The choice of the database'], answer: 0, explain: 'Otherwise, the agent will build it, and you\'ll have to look after it.' },
    { q: 'What\'s a good role for the agent with the idea?', options: ['Author: it writes the whole 30-page plan, and you sign it at the end', 'Sparring partner: "Which five questions would change the most?"', 'None'], answer: 1, explain: 'Questions, not pages.' },
    { q: 'How do you notice that version 1 helps?', options: ['It\'s finished', 'People say something nice about it when you ask them', 'A number that you\'ve fixed beforehand has changed'], answer: 2, explain: '40 orders, fewer than 5 rolls left over.' }
  ],
  project:
  {
    id: 'idea-on-one-page-p',
    title: 'Your page',
    instructions: `<p>Write the page for a small project of your own. You'll be able to use it in the capstone.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The problem, as a sentence that somebody has really said', placeholder: '...', rows: 4 }, { label: '2. For whom', placeholder: '...', rows: 4 }, { label: '3. The first version, in 60 words', placeholder: '...', rows: 4 }, { label: '4. What it isn\'t', placeholder: '...', rows: 4 }, { label: '5. The one number', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'I\'ve read it out to one of the people it\'s for'],
    model: `<p><b>Problem:</b> "I never know which key is where" (from the choir's caretaker).</p>
<p><b>For whom:</b> the caretaker, and nine people with keys.</p>
<p><b>First version:</b> a page with all keys: who has it, since when. A button "I've got it", a button "Passed on to ...".</p>
<p><b>Isn't:</b> no alarm system, no accounts, no history over years.</p>
<p><b>Number:</b> in four weeks, no more messages of the kind "Who has the key?" (12 last month).</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
