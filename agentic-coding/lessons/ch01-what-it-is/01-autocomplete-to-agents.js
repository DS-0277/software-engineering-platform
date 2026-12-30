window.LESSONS.push({
  id: 'autocomplete-to-agents',
  title: 'From autocomplete to agents',
  summary: 'Suggestions, chat, agents: what changed, and what your job is now.',
  sections: [
    {
      heading: 'Three kinds of help',
      html: `
<p>For a long time, a computer could help you write code in one way: it finished the word you were typing. Then the help got bigger, step by step.</p>
<ul><li><b>Autocomplete</b> suggests the next few words or lines. You accept or keep typing</li><li><b>Chat</b> answers a question. You copy the answer into your project yourself, and you find out yourself whether it works</li><li><b>An agent</b> gets a task. It looks through your project, changes files, runs commands, reads the result and carries on until it thinks it's finished</li></ul>
<p>The big step is the last one. With a chat, <i>you</i> are the hands. With an agent, the program has hands of its own, and you've become the person who says what is wanted and decides whether it's good enough.</p>
`
    },
    {
      heading: 'What "agentic coding" means',
      html: `
<p><b>Agentic coding</b> is building software by directing agents: you describe a result, the agent works towards it in many small steps, and you check what comes out.</p>
<p>A good picture is a carpenter's workshop. The agent stands at the bench. It's fast, it knows every tool, and it never gets tired. But it has never met the customer, it can't see the house the shelf is for, and if your drawing says "about this wide", it'll pick a width.</p>
<p><b>You hold the plan and the measuring tape.</b> That's this whole course in one sentence.</p>
`
    },
    {
      heading: 'What stays the same',
      html: `
<p>Someone still has to know what the customer needs. Someone has to notice that a rule is missing. Someone has to answer when it breaks on Saturday morning. None of that got typed away.</p>
<p>What did change is where your time goes: less into writing lines, more into saying things clearly, and into checking. People who are good at those two get a lot out of agents. People who skip them get a lot of code.</p>
`,
      tip: 'You need to be able to read simple JavaScript in this course, not to write it quickly. If a function with an <code>if</code> in it still looks strange, do the first chapters of the <a href="../javascript/index.html">JavaScript course</a> first. Git basics are in the <a href="../devops/index.html">DevOps course</a>, and Chapter 4 here shows how to use them with agents.'
    }
  ],
  exercises: [
    {
      id: 'autocomplete-to-agents-1',
      title: 'Which kind of help is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Autocomplete', 'Chat', 'Agent'],
      items: [
      { text: 'You type function total( and grey text offers the rest of the line', bucket: 'Autocomplete', why: 'It only finishes what you started' },
      { text: '"Why does this give me NaN?" You get an explanation and paste the fix yourself', bucket: 'Chat', why: 'The answer is in the chat, the hands are yours' },
      { text: '"The total is wrong when the basket is empty. Fix it and show me the test." Ten minutes later there\'s a change to read', bucket: 'Agent', why: 'It looked, changed and checked on its own' },
      { text: 'It runs the tests, sees two fail, and changes its own code again', bucket: 'Agent', why: 'Reading the result and going on is what makes it an agent' },
      { text: 'Pressing Tab puts in the next three lines', bucket: 'Autocomplete', why: 'You decide line by line' },
      { text: 'You paste an error message and ask what it means', bucket: 'Chat', why: 'It sees only what you pasted' }
    ]
    }
  ],
  quiz: [
    { q: 'What makes a tool an agent and not a chat?', options: ['It gives longer and more detailed answers, and it remembers what you asked yesterday', 'It takes steps itself: reads files, runs things, looks at the result', 'It uses a newer model'], answer: 1, explain: 'The same model can sit behind a chat and an agent. The hands make the difference.' },
    { q: 'What does more of your time go into when agents do the typing?', options: ['Saying clearly what you want, and checking what you got', 'Typing faster', 'Choosing colours for the editor'], answer: 0, explain: 'That\'s why most of this course is about briefs and checks.' },
    { q: 'The brief says "about this wide". What does the agent do?', options: ['It refuses to start', 'It always asks for the exact width', 'It usually picks something that sounds normal and carries on'], answer: 2, explain: 'Gaps get filled with what is usual, which may not be what your customer needs.' }
  ],
  project:
  {
    id: 'autocomplete-to-agents-p',
    title: 'Your own starting point',
    instructions: `<p>Before you learn anything new, write down how you work today. You'll come back to this in the last chapter.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The last three things I built or changed, however small', placeholder: '...', rows: 4 }, { label: '2. Where did the time go: understanding, typing, checking, repairing?', placeholder: '...', rows: 4 }, { label: '3. What kind of help do I use now, and for what?', placeholder: '...', rows: 4 }, { label: '4. One job I\'d love to hand over', placeholder: '...', rows: 4 }, { label: '5. One job I wouldn\'t hand over, and why', placeholder: '...', rows: 4 }],
    checklist: ['The time is split into at least three parts', 'The job I\'d hand over has a result somebody could check', 'I gave a reason for the one I\'d keep'],
    model: `<p><b>Three things:</b> a contact form, a wrong date on an invoice, a page for our running club.</p>
<p><b>Time:</b> the invoice took four hours. Three of them were finding out which date the customer meant. Typing: five minutes.</p>
<p><b>Help now:</b> chat, for error messages.</p>
<p><b>Hand over:</b> renaming "customer" to "member" in forty files. I can check it: the tests stay green and a search finds nothing.</p>
<p><b>Keep:</b> deciding who may see the members' addresses. If that's wrong, I'm the one who explains it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
