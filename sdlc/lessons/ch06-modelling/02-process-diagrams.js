window.LESSONS.push({
  id: 'process-diagrams',
  title: 'Process diagrams',
  summary: 'Activity diagrams and BPMN.',
  sections: [
    {
      heading: 'Who does what, in which order',
      html: `
<p>Many processes cross several people: the customer sends a photo, Lena answers, Paul prints a label. An <b>activity diagram</b> (part of UML) shows this with a few signs:</p>
<ul><li>a filled <b>dot</b>: here it begins, a dot in a ring: here it ends</li><li>a box with round corners: <b>something is done</b></li><li>a <b>diamond</b>: a decision, with a condition on every way out</li><li>a thick bar: here two things happen <b>at the same time</b></li><li><b>lanes</b>, one per person or system: who does it</li></ul>
`
    },
    {
      heading: 'BPMN: when it\'s about the company',
      html: `
<p><b>BPMN</b> is a standard for business processes, looked after by the Object Management Group, like UML. It knows more signs: messages, timers ("after two days"), errors. There are programs that can even <b>run</b> such a diagram, for example Camunda.</p>
<p>When do you need it? When people from the business side draw with you, when the process crosses departments, or when it's to run by itself. For the way through one app, an activity diagram is enough. For a talk between two people, so is a sketch.</p>
`
    },
    {
      heading: 'First how it is, then how it should be',
      html: `
<p>Always draw how it's done <b>today</b> first. Not how the handbook describes it, but how Paul does it. Only then: how should it be? The difference between the two is your project.</p>
<p>If you only automate today's process, you get the same trouble, only faster.</p>
`,
      tip: 'Count the changes of lane in your drawing. Each one that you can remove saves more time than a quicker program.'
    }
  ],
  exercises: [
    {
      id: 'process-diagrams-1',
      title: 'Which sign?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Diamond', 'Box', 'Bar', 'Lane'],
      items: [
      { text: 'Is the plant poisonous?', bucket: 'Diamond', why: 'A decision with two ways out.' },
      { text: 'Print the label', bucket: 'Box', why: 'Something is done.' },
      { text: 'Send the message and free the time, both at once', bucket: 'Bar', why: 'At the same time.' },
      { text: 'Everything that Paul does', bucket: 'Lane', why: 'Who does it.' },
      { text: 'Make the photo smaller', bucket: 'Box', why: 'An activity.' },
      { text: 'Is the time still free?', bucket: 'Diamond', why: 'A decision.' }
    ]
    },
    {
      id: 'process-diagrams-2',
      title: 'Today first',
      instructions: `<p>The team wants to draw the new process at once. "Why waste time on the old one? We're replacing it." Your best reason for drawing the old one?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'In the old one there are rules that nobody has told us, because everybody takes them for granted.', why: 'For instance, that Paul keeps two times a day free for emergencies.' },
      { text: 'The client pays for it.', why: 'They\'d rather pay for something useful.' },
      { text: 'It looks good in the report.', why: 'Reports don\'t help Paul.' },
      { text: 'It\'s always done that way.', why: 'That\'s no reason.' }
    ],
      answer: 0,
      explain: 'The old process holds the exceptions that nobody mentions.'
    }
  ],
  quiz: [
    { q: 'What do the lanes in a process diagram show?', options: ['The order in time', 'Who does what', 'The cost'], answer: 1, explain: 'Every change of lane is a handover.' },
    { q: 'When is BPMN worth it?', options: ['When a process crosses departments, or a program is to run the diagram', 'For every little drawing', 'Only in banks'], answer: 0, explain: 'For one app, simpler drawings are usually enough.' },
    { q: 'Why do you draw today\'s process first?', options: ['Because it\'s prettier', 'To show who made mistakes', 'Because it holds rules and exceptions that nobody mentions by themselves'], answer: 2, explain: 'And because the difference to the new one is your project.' }
  ],
  project:
  {
    id: 'process-diagrams-p',
    title: 'A process with lanes',
    instructions: `<p>Draw a process that you know, with at least three lanes. Describe it here.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which process, and which lanes?', placeholder: '...', rows: 4 }, { label: '2. The steps in order, with the lane', placeholder: '...', rows: 4 }, { label: '3. Decisions, with the condition on each way out', placeholder: '...', rows: 4 }, { label: '4. How many changes of lane? Which one could go?', placeholder: '...', rows: 4 }],
    checklist: ['It shows how it really is', 'Every decision has conditions', 'I found one handover that isn\'t needed'],
    model: `<p><b>Returning a parcel.</b> Lanes: me, neighbour, parcel service, shop.</p>
<p><b>Steps:</b> I pack it. The neighbour hands it over. The service brings it. The shop checks it. The shop sends money.</p>
<p><b>Decision:</b> is the parcel complete? Yes: money. No: message to me.</p>
<p><b>Changes of lane:</b> five. The neighbour could go: with a parcel box at the station I'd do it myself. That's where it waited for four days last time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
