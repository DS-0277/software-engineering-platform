window.LESSONS.push({
  id: 'spec-tools',
  title: 'Spec tools',
  summary: 'Spec Kit, Kiro and plan modes: what they give you, and what they cost.',
  sections: [
    {
      heading: 'Three sizes',
      html: `
<p>There are tools that turn "first the spec, then the code" into a fixed procedure:</p>
<div class="tbl"><table><tr><th></th><th>Plan mode</th><th>Spec Kit (GitHub)</th><th>Kiro (AWS)</th></tr><tr><td>What it is</td><td>a mode in your tool</td><td>templates and commands for many tools</td><td>an editor of its own, built around specs</td></tr><tr><td>Makes</td><td>one plan</td><td>principles, spec, plan, tasks</td><td>requirements, design, tasks</td></tr><tr><td>Files in the project</td><td>none, or one</td><td>about ten for each feature</td><td>three for each feature</td></tr><tr><td>Good for</td><td>most things</td><td>larger features, several people</td><td>teams that want a fixed procedure</td></tr><tr><td>Costs</td><td>five minutes</td><td>an hour of reading</td><td>a different editor</td></tr></table></div>
<p>The movement behind it is called <b>spec-driven development</b>. Its strongest idea: the spec is the source, and code follows from it. Its weakest point: somebody has to read all this text. An agent writes six pages in a minute. If you skim over them, you've approved six pages that you don't know.</p>
`,
      tip: 'Start with one page of your own and plan mode. If you notice that the same thing goes wrong again and again, for example that everybody writes different specs, then try a tool. Not the other way round.'
    }
  ],
  exercises: [
    {
      id: 'spec-tools-1',
      title: 'Six pages for a filter',
      instructions: `<p>Your team has introduced a spec tool. For "show only bread" it has produced six pages: principles, requirements in 14 points, design, tasks. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Away with the tool!"', why: 'For the larger feature last month, it was useful.' },
      { text: '"For something this small, a brief is enough. We\'ll use the tool from three files on"', why: 'The procedure should fit the task, not the other way round.' },
      { text: '"Great, everything\'s documented"', why: 'Who has read it? And who\'ll change it when the filter changes?' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s the strongest idea behind spec-driven development?', options: ['The spec is the source, and the code follows from it', 'Code is no longer needed, because the spec runs by itself', 'The more pages, the better'], answer: 0, explain: 'With the consequence that you change the spec first, then the code.' },
    { q: 'What\'s the greatest danger of these tools?', options: ['They\'re too expensive', 'They produce more text than anybody reads', 'They only work on Mondays'], answer: 1, explain: 'What nobody has read hasn\'t been approved, only waved through.' },
    { q: 'What do you begin with?', options: ['With the largest tool', 'With three tools side by side', 'With one page of your own and plan mode'], answer: 2, explain: 'Then you know what\'s missing, and which tool brings it.' }
  ],
  project:
  {
    id: 'spec-tools-p',
    title: 'Your measure',
    instructions: `<p>Decide how much procedure your work needs.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. My smallest usual task: what does it get?', placeholder: '...', rows: 4 }, { label: '2. My usual feature: what does it get?', placeholder: '...', rows: 4 }, { label: '3. The largest one this year: what would it get?', placeholder: '...', rows: 4 }, { label: '4. How many pages am I really willing to read?', placeholder: '...', rows: 4 }, { label: '5. Have I tried one of the tools? What did I notice?', placeholder: '...', rows: 4 }],
    checklist: ['Everything that gets written also gets read', 'Small tasks stay small'],
    model: `<p><b>Small:</b> a brief.</p>
<p><b>Usual:</b> one page of spec, then plan mode.</p>
<p><b>Large:</b> the new member area. Spec, plan, tasks, each in its own file. Read by Anna, too.</p>
<p><b>Pages:</b> two. After that, I skim.</p>
<p><b>Tried:</b> Spec Kit with the rehearsal feature. Good questions, too much text. I've taken over the questions.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
