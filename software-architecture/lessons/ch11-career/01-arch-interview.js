(function () {
  window.LESSONS.push({
    id: 'arch-interview',
    title: 'The Architecture Interview',
    summary: 'What architecture interviews actually score, how they differ from a "design Twitter" system design round, and a reliable shape for a strong 45-minute answer.',
    sections: [
      {
        heading: 'What is being tested',
        html: `
          <p>An architecture interview is rarely about the "right" answer. Interviewers watch <b>how you think</b>: do you find the real drivers, see more than one option, reason about trade-offs, make a decision and own it, and explain it so others can follow? Typical scoring areas:</p>
          <ul>
            <li><b>Requirements and drivers:</b> did you ask about business goals, constraints, team and quality attributes before drawing?</li>
            <li><b>Options and trade-offs:</b> did you compare at least two approaches honestly?</li>
            <li><b>Decision and justification:</b> did you choose, and link the choice to the drivers?</li>
            <li><b>Communication:</b> clear diagrams at the right zoom level, structured talk, checking in with the interviewer.</li>
            <li><b>Risks and evolution:</b> what could go wrong, and how the design changes over time.</li>
          </ul>`
      },
      {
        heading: 'Architecture vs system design rounds',
        html: `
          <p>A <b>system design</b> round ("design a URL shortener") leans on scale: traffic estimates, storage, caching, partitioning. The System Design course prepares you for it. An <b>architecture</b> round leans on structure and decisions: "Our monolith is slowing three teams down. What would you do?", "Choose an architecture for this new product", "How would you migrate off this vendor?". The questions are often messier, with organisational and people factors mixed in.</p>`
      },
      {
        heading: 'A strong answer, minute by minute',
        html: '<p>Step through a strong 45-minute answer to "Our monolith slows three teams down. What would you do?". Notice how little drawing happens in the first ten minutes.</p>'
      },
      {
        heading: 'The shape of a good answer',
        html: `
          <ol>
            <li><b>Clarify (5-8 min):</b> goals, pain, constraints, team, timeline. Restate the problem in one sentence.</li>
            <li><b>Drivers and characteristics (3-5 min):</b> name the top three qualities and what does not matter.</li>
            <li><b>Options (8-10 min):</b> two or three candidates with trade-offs tied to the drivers.</li>
            <li><b>Decide and draw (10 min):</b> pick one, draw context and containers, walk one key scenario.</li>
            <li><b>Risks and evolution (5-8 min):</b> top risks, mitigations, what you would revisit and when.</li>
            <li><b>Summary (2 min):</b> the decision in two sentences, as an ADR would say it.</li>
          </ol>`,
        tip: 'Say your structure out loud at the start: "I\'ll ask some questions, then compare a few options, pick one and draw it, then talk about risks." Interviewers relax when they know where you are going.'
      },
      {
        heading: 'Common traps',
        html: `
          <ul>
            <li><b>Solution first:</b> "We should use microservices with Kafka" in minute one.</li>
            <li><b>Buzzword bingo:</b> naming technologies instead of reasoning.</li>
            <li><b>Fence-sitting:</b> "it depends" without ever deciding.</li>
            <li><b>Ignoring people:</b> team skills, ownership and migration cost are part of architecture.</li>
            <li><b>Monologue:</b> 20 minutes without checking in with the interviewer.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Drawing before understanding the drivers.',
      'Listing technologies instead of reasoning about trade-offs.',
      'Never committing to a decision.',
      'Forgetting migration, team and cost.',
      'Not checking in with the interviewer.'
    ],
    recap: [
      'Interviewers score reasoning: drivers, options, trade-offs, decision, communication, risks.',
      'Architecture rounds are about structure and decisions; system design rounds about scale.',
      'Shape: clarify, drivers, options, decide and draw, risks and evolution, summary.',
      'Say "it depends", then say on what, and then decide.'
    ],
    exercises: [
      {
        id: 'ai-order',
        kind: 'scenario',
        type: 'order',
        title: 'Order a strong answer',
        instructions: '<p>Put the parts of a strong architecture interview answer in order.</p>',
        items: ['Clarify goals, pain and constraints', 'Name the top quality attributes', 'Compare two or three options', 'Decide and draw the design', 'Discuss risks and how it evolves', 'Summarise the decision'],
        hint: 'Understand, then compare, then commit.'
      },
      {
        id: 'ai-first',
        kind: 'scenario',
        type: 'choice',
        title: 'Your first sentence',
        instructions: '<p>The interviewer says: "Our checkout keeps going down on sale days. How would you re-architect it?" What is the best way to start?</p>',
        options: [
          { text: '"Move checkout to microservices on Kubernetes with Kafka."', why: 'Solution before understanding.' },
          { text: '"Before I propose anything: what goes down exactly, how often, what is the traffic on sale days, and what constraints do we have on team and time?"', why: 'Yes. Find the drivers and the real failure first.' },
          { text: '"It depends."', why: 'True, but useless without saying on what.' },
          { text: '"I would rewrite it from scratch."', why: 'A huge decision with no information.' }
        ],
        answer: 1,
        hint: 'Questions before answers.'
      }
    ],
    quiz: [
      { q: 'What do architecture interviews mainly score?', options: ['Memorised technologies', 'Reasoning: drivers, options, trade-offs, decisions, communication', 'Typing speed', 'Knowing one framework deeply'], answer: 1, explain: 'How you think.' },
      { q: 'How do architecture rounds differ from system design rounds?', options: ['They are identical', 'They focus more on structure, decisions and organisational factors than raw scale', 'They have no diagrams', 'They only test code'], answer: 1, explain: 'Different emphasis.' },
      { q: 'Roughly how long should clarifying take in a 45-minute round?', options: ['None', 'About 5-8 minutes', '30 minutes', 'The whole time'], answer: 1, explain: 'Enough to find the drivers.' },
      { q: 'Which is a trap?', options: ['Checking in with the interviewer', 'Naming technologies in minute one before understanding the problem', 'Comparing options', 'Summarising'], answer: 1, explain: 'Solution first.' },
      { q: 'A good way to handle "it depends" is…', options: ['Stop there', 'Say what it depends on, assume a value, and decide', 'Refuse to answer', 'Change the subject'], answer: 1, explain: 'Then commit.' }
    ],
    project: {
      id: 'ai-project',
      kind: 'decision',
      title: 'Plan your first ten minutes',
      instructions: '<p>Question: "We are a 60-person engineering company with one large monolith. Three product teams keep blocking each other. What would you do?" Write what you would say and ask in the first ten minutes.</p>',
      prompts: [
        { label: 'Your opening (structure you announce)', rows: 2 },
        { label: 'Five clarifying questions', rows: 5 },
        { label: 'The top three drivers you expect, and what probably does not matter', rows: 3 }
      ],
      checklist: [
        'Announces a structure.',
        'Asks about the actual blocking (deploys, shared code, database, releases), team ownership, timeline and appetite for change.',
        'Asks about quality goals (availability, performance) and constraints (budget, skills, cloud).',
        'Drivers likely: team autonomy, deployability, safe incremental change.',
        'Names what probably does not matter now, such as massive scale.'
      ],
      model: `<p><b>Opening:</b> "I\'ll ask a few questions to understand where teams block each other, then compare two or three options, pick one, sketch it, and finish with risks and a migration plan."</p>
        <p><b>Questions:</b> How do teams block each other: shared deploys, merge conflicts, one database schema, release trains? Which parts does each team own? How often do you deploy, and how long does a release take? Any quality problems (outages, slowness) or is it purely speed? What is the appetite and timeline: one quarter or two years?</p>
        <p><b>Drivers:</b> team autonomy, independent deployability, and safe incremental change without stopping feature work. Probably not driving it: web-scale traffic or multi-region.</p>`,
      hint: 'Where exactly do they block each other?'
    }
  });
})();
