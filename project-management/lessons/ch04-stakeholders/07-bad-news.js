window.LESSONS.push({
  id: 'bad-news',
  title: 'Giving bad news',
  summary: 'Early, clear and with options, and what not to say.',
  sections: [
    {
      heading: 'Bad news doesn\'t get better with age',
      html: `
<p>You find out on Tuesday that the café will probably open a week late. The first impulse is to wait. Perhaps it will still work out. On Friday it is certain. On Monday you have still said nothing, and now you need two explanations: why it is late, and why you kept quiet about it.</p>
<p>People forgive a delay much more easily than the feeling of having been left in the dark. So the rule is: <b>As soon as you seriously expect it, say it, even if you don't know everything yet.</b></p>
`
    },
    {
      heading: 'Four steps',
      html: `
<ol><li><b>Say it, in the first sentence.</b> "Rosa, I have bad news: we will probably miss 14 May." No run-up, no "Do you want to hear the good or the bad news first?"</li><li><b>What it means.</b> "It's about a week. The festival would take place without the café."</li><li><b>What is possible.</b> Two or three ways, with their price. If you don't have any yet: "I'll have three options for you by tomorrow at noon."</li><li><b>What you need.</b> A decision, time, or only that the person knows.</li></ol>
<p>And then be quiet. Let the other person be annoyed for a moment. You don't have to fill the silence.</p>
`
    },
    {
      heading: 'What you should leave out',
      html: `
<ul><li><b>Blame.</b> "Omar ordered the wrong one." It may be true. Whoever hears that tells you nothing any more. Look into the cause afterwards, without the name (Lesson 25.2).</li><li><b>Playing it down.</b> "A small thing." The other person decides whether it is small.</li><li><b>Playing it up.</b> "A catastrophe." Now everybody panics instead of thinking.</li><li><b>"We".</b> "We made a mistake" when it was you. "I didn't check it" sounds braver, and it is.</li></ul>
`,
      tip: 'Before a hard call, write down your first sentence and practise it aloud once. Most calls go wrong in the first ten seconds.'
    }
  ],
  exercises: [
    {
      id: 'bad-news-1',
      title: 'Not certain yet',
      instructions: `<p>You have a feeling that the delivery will be late. The supplier says that everything is fine. When do you say something to Rosa?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'At once: "The delivery will be late."', why: 'You don\'t know that. If it comes on time, your next warning will count less.' },
      { text: 'Now, and exactly as sure as you are: "I have doubts about the delivery. On Friday I will know more. If it doesn\'t come, we need plan B, and that costs $900."', why: 'Rosa isn\'t surprised later, and she knows how much weight to give it.' },
      { text: 'Not at all, you might be wrong.', why: 'That is what risks are: something that might happen.' },
      { text: 'Only when it\'s certain.', why: 'Then only the most expensive options are left.' }
    ],
      answer: 1
    },
    {
      id: 'bad-news-2',
      title: 'The first minute',
      instructions: `<p>Put the first minute of a hard call in order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['"I have bad news: we will probably miss 14 May."', '"It\'s about a week. The festival would take place without the café."', 'You are quiet for a moment.', '"I see two ways. The first one costs $900 ..."', '"I need your decision by tomorrow noon."']
    }
  ],
  quiz: [
    { q: 'When do you pass on bad news?', options: ['When you know all the details', 'At the next regular meeting', 'As soon as you seriously expect it, and with how sure you are', 'When there is a solution'], answer: 2, explain: 'The number of ways out gets smaller every day.' },
    { q: 'What belongs in the first sentence?', options: ['A friendly introduction', 'The cause', 'The bad news itself', 'Who is responsible'], answer: 2, explain: 'Every run-up makes it worse for the listener.' },
    { q: 'The sponsor asks: "Whose fault is it?" What is a good answer?', options: ['The name', '"Nobody\'s"', 'What you yourself could have done better, and that the cause will be looked at when the problem is solved', '"The sponsor\'s"'], answer: 2, explain: 'Otherwise people learn to hide problems from you.' }
  ],
  project:
  {
    id: 'bad-news-p',
    title: 'Write the first five sentences',
    instructions: `<p>The ordering app has mixed up the data of eleven customers. For two hours, they could see each other's names and phone numbers. Mina has fixed it. Nobody has complained so far.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your first sentence to Rosa', placeholder: '...', rows: 4 }, { label: '2. What does it mean, and what do you not know yet?', placeholder: '...', rows: 4 }, { label: '3. What do you suggest for the eleven customers?', placeholder: '...', rows: 4 }, { label: '4. What do you do about Mina, who is completely shattered?', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence contains the bad news', 'I say what I don\'t know', 'The customers hear it from us, not by accident', 'Nobody is named as the guilty one'],
    model: `<p><b>First sentence:</b> "Rosa, this morning, eleven customers could see the names and phone numbers of others in the app, for two hours."</p>
<p><b>What it means:</b> "It is fixed. No payments, no addresses. What I don't know yet is whether we have to report it to an authority. Tess is finding that out by three o'clock."</p>
<p><b>The customers:</b> "I suggest that I call all eleven today, tell them what happened and apologise."</p>
<p><b>Mina:</b> I say to her: "You found it and fixed it in two hours. Today we need you with a clear head. On Thursday we will look at how we could have noticed it before." And I don't mention her name to anybody who asks for one.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
