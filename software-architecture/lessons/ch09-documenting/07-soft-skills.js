(function () {
  window.LESSONS.push({
    id: 'soft-skills',
    title: 'The Architect\'s Soft Skills',
    summary: 'Most architecture work happens through people: explaining trade-offs to different audiences, negotiating, leading teams you do not manage, and running governance that helps instead of blocks.',
    sections: [
      {
        heading: 'Architecture is a team sport',
        html: `
          <p>A brilliant design that nobody understands or agrees with will not be built. Architects rarely manage the developers who build their designs, so they lead through <b>clarity, trust and influence</b>. The skills in this lesson are not extras: they decide whether your technical skill turns into working systems.</p>`
      },
      {
        heading: 'One decision, three audiences',
        html: '<p>Lunchbox needs to move off its single database server. Step through how the same decision is explained to a developer, a product manager and the finance director. Same facts, different language.</p>'
      },
      {
        heading: 'Explaining trade-offs',
        html: `
          <ul>
            <li><b>Start from their goal,</b> not your solution: revenue and risk for finance, dates and features for product, effort and clarity for engineers.</li>
            <li><b>Show options, not just a verdict.</b> Two or three choices with costs and consequences let people decide with you instead of being told.</li>
            <li><b>Use numbers and stories.</b> "Last Friday\'s 40-minute outage lost about £18,000 in orders" lands better than "availability risk".</li>
            <li><b>Say what you do not know</b> and how you will find out.</li>
            <li><b>Prefer a picture.</b> A context diagram and one sentence often beat ten slides.</li>
          </ul>`
      },
      {
        heading: 'Negotiating and handling push-back',
        html: `
          <p>Push-back usually means you have missed someone\'s concern, not that they are wrong. Ask what worries them and repeat it back. Look for the interest behind the position: "we cannot use Kafka" may really mean "we cannot support another system at night". Separate the person from the problem, and find options that meet both sides\' interests. Know in advance what you can give up and what you cannot (often a security or data rule).</p>
          <p>When agreement is impossible, <b>disagree and commit</b>: record the dissent in the ADR, agree who decides, and then support the decision fully.</p>`,
        tip: 'Never win an argument by making someone look foolish in a meeting. You will need their help next month.'
      },
      {
        heading: 'Leading without authority, and governance that helps',
        html: `
          <ul>
            <li><b>Earn trust by staying hands-on:</b> pair on hard code, review pull requests, be on the incident call.</li>
            <li><b>Make the right way the easy way:</b> templates, paved roads, shared libraries and fitness functions persuade more than rules.</li>
            <li><b>Delegate decisions:</b> set principles and guard rails, then let teams choose within them. Write down which decisions need an architect and which do not.</li>
            <li><b>Run reviews as help:</b> an architecture review or advisory forum should feel like asking experienced colleagues, with quick answers and written outcomes (ADRs), not a gate that adds weeks.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Explaining a decision in technical terms to people who care about money and dates.',
      'Presenting one option as the only possibility.',
      'Treating push-back as an attack instead of missing information.',
      'Architecture review boards that block for weeks and explain nothing.',
      'Ivory-tower architects who stop writing and reviewing code.'
    ],
    recap: [
      'Architects lead through clarity, trust and influence, rarely through authority.',
      'Tailor the same facts to each audience\'s goals: risk, money, dates or effort.',
      'Offer options with trade-offs; use numbers and stories.',
      'Find the interest behind a position; disagree and commit when needed.',
      'Good governance makes the right way the easy way.'
    ],
    exercises: [
      {
        id: 'ss-audience',
        kind: 'scenario',
        type: 'sort',
        title: 'Who cares about what?',
        instructions: '<p>Which audience would care most about each point?</p>',
        buckets: ['Developers', 'Product manager', 'Finance director'],
        items: [
          { text: 'The migration adds $1,400 a month to the cloud bill', bucket: 'Finance director', why: 'Cost.' },
          { text: 'The new feature launch slips by two weeks', bucket: 'Product manager', why: 'Dates and scope.' },
          { text: 'We will use logical replication and a cut-over script', bucket: 'Developers', why: 'How it works.' },
          { text: 'A full outage costs about £18,000 an hour in lost orders', bucket: 'Finance director', why: 'Money at risk.' },
          { text: 'Queries move to a new connection string behind a feature flag', bucket: 'Developers', why: 'Their daily work.' },
          { text: 'Customers stop seeing Friday checkout errors', bucket: 'Product manager', why: 'Customer experience.' }
        ],
        hint: 'How, when, or how much?'
      },
      {
        id: 'ss-pushback',
        kind: 'scenario',
        type: 'choice',
        title: 'Push-back in the meeting',
        instructions: '<p>You propose an event stream for order events. The operations lead says, firmly: "No. We are not running Kafka." What is the best next move?</p>',
        options: [
          { text: 'Explain again, more loudly, why Kafka is the industry standard.', why: 'You have not learned their concern yet.' },
          { text: 'Drop the idea to keep the peace.', why: 'The need is still there; you have given up too early.' },
          { text: 'Ask what worries them about it, and listen.', why: 'Yes. Maybe it is night-time support, cost or skills. A managed service or a simpler queue may meet both sides\' interests.' },
          { text: 'Escalate to their manager after the meeting.', why: 'Damages trust before you understand the problem.' }
        ],
        answer: 2,
        hint: 'Find the interest behind the position.'
      }
    ],
    quiz: [
      { q: 'How do most architects lead?', options: ['By direct authority over developers', 'Through clarity, trust and influence', 'By writing all the code', 'By approving every change'], answer: 1, explain: 'They rarely manage the builders.' },
      { q: 'Explaining a decision to a finance director, you should lead with…', options: ['The replication protocol', 'Money at risk, cost and payback', 'The class diagram', 'The framework version'], answer: 1, explain: 'Start from their goal.' },
      { q: '"Disagree and commit" means…', options: ['Keep arguing after the decision', 'Record your dissent, then fully support the decision once made', 'Leave the team', 'Agree with everything'], answer: 1, explain: 'Record it, then back it.' },
      { q: 'Which makes governance help rather than block?', options: ['Long approval queues', 'Paved roads, templates and fitness functions that make the right way easy', 'Secret rules', 'Monthly meetings only'], answer: 1, explain: 'Persuade with convenience.' },
      { q: 'Push-back on a proposal usually means…', options: ['The person is wrong', 'You have missed someone\'s concern', 'The idea is bad', 'Nothing'], answer: 1, explain: 'Ask and listen.' }
    ],
    project: {
      id: 'ss-project',
      kind: 'decision',
      title: 'One decision, three messages',
      instructions: '<p>You have decided Lunchbox should move from calling the card provider directly to a payment service with timeouts, retries and a second provider as backup. It costs 6 developer-weeks and $300 a month, and delays the loyalty-points feature by two weeks. Last quarter, provider outages lost about £40,000 in orders. Write the key message for each audience.</p>',
      prompts: [
        { label: 'Developers (3-4 sentences)', rows: 3 },
        { label: 'Product manager (3-4 sentences)', rows: 3 },
        { label: 'Finance director (3-4 sentences)', rows: 3 }
      ],
      checklist: [
        'Developers: what changes in the code, how it works, how it is tested and rolled out.',
        'Product: customer impact, the two-week delay and what is gained, options to soften the delay.',
        'Finance: money at risk versus cost, and a payback period.',
        'Each message is honest about costs and offers a choice where one exists.'
      ],
      model: `<p><b>Developers:</b> "Checkout will call a new payment service instead of the provider. It adds a 2-second timeout, idempotent retries and fails over to a second provider. It will be built behind a flag and tested with fault injection; the ADR has the details."</p>
        <p><b>Product:</b> "Provider outages made about 1 in 50 Friday checkouts fail last quarter. This work removes almost all of those. It delays loyalty points by two weeks; we could ship points for web first to keep the date."</p>
        <p><b>Finance:</b> "Provider outages cost about £40,000 in lost orders last quarter. The fix costs 6 developer-weeks once and $300 a month. It pays for itself within the first quarter, and lowers the risk of a large outage on a peak day."</p>`,
      hint: 'Same facts, different first sentence.'
    }
  });
})();
