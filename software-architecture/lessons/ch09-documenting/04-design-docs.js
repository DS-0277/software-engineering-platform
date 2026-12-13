(function () {
  window.LESSONS.push({
    id: 'design-docs',
    title: 'Design Docs and RFCs',
    summary: 'For larger changes, teams write a design document (or RFC) before building: the problem, goals and non-goals, the proposed design, alternatives and risks. Reviewing a document is far cheaper than reviewing a half-built system.',
    sections: [
      {
        heading: 'Thinking on paper, early',
        html: `
          <p>An ADR records one decision. A <b>design doc</b> (many companies call it an <b>RFC</b>, "request for comments") explains a whole piece of work before it is built: why it is needed, what it will and will not do, how it will work, and what else was considered. Writing forces clear thinking; reviewing lets others find problems while they are still cheap to fix.</p>
          <p>Write one when the work takes more than a few weeks, crosses team boundaries, changes a public interface or data model, or carries real risk. Skip it for small, reversible changes.</p>`
      },
      {
        heading: 'A typical structure',
        html: `
          <ol>
            <li><b>Title, authors, status, reviewers, date.</b></li>
            <li><b>Context and problem:</b> what is wrong or missing today, with numbers if possible.</li>
            <li><b>Goals and non-goals:</b> what success means, and what this explicitly will not solve. Non-goals prevent endless scope growth.</li>
            <li><b>Proposed design:</b> diagrams (C4 context and containers, a sequence for the key flow), interfaces, data, and how it meets the quality goals.</li>
            <li><b>Alternatives considered:</b> each with why it lost.</li>
            <li><b>Cross-cutting concerns:</b> security, privacy, observability, cost, migration and rollout, rollback.</li>
            <li><b>Risks and open questions.</b></li>
            <li><b>Plan:</b> milestones, and how you will know it worked.</li>
          </ol>`
      },
      {
        heading: 'Read an annotated design doc',
        html: '<p>Click each part of this short design doc for Lunchbox group orders to see what makes it good, and the mistake writers often make there.</p>'
      },
      {
        heading: 'Reviewing well',
        html: `
          <ul>
            <li><b>Share early as a draft.</b> A doc shared at 30% invites real changes; one shared at 100% invites rubber stamps.</li>
            <li><b>Name the reviewers and the decision maker,</b> and a deadline for comments.</li>
            <li><b>Comment on the problem and trade-offs first,</b> wording last.</li>
            <li><b>Close the loop:</b> mark the doc approved or rejected, and record the key decisions as ADRs.</li>
          </ul>`,
        tip: 'If reviewers keep asking the same question, the doc is missing a section, not the reviewers missing the point.'
      },
      {
        heading: 'arc42: a template for whole-system documentation',
        html: `
          <p>Design docs cover a change. To document a whole system, many teams use <b>arc42</b>, a free template with twelve sections: introduction and goals, constraints, context and scope, solution strategy, building block view, runtime view, deployment view, cross-cutting concepts, architecture decisions, quality requirements, risks and technical debt, and a glossary. It fits well with C4 diagrams for the views and ADRs for the decisions section. Fill in only the sections that help your readers.</p>`
      }
    ],
    mistakes: [
      'Writing the doc after the system is built, as a formality.',
      'No non-goals, so the scope keeps growing during review.',
      'Alternatives that are obviously bad straw men.',
      'Ignoring rollout, migration and rollback.',
      'Reviews that never end because nobody owns the decision.'
    ],
    recap: [
      'A design doc / RFC explains a significant change before it is built.',
      'Core parts: problem, goals and non-goals, design, alternatives, cross-cutting concerns, risks, plan.',
      'Share drafts early, name reviewers and a decider, set a deadline.',
      'arc42 is a template for whole-system documentation that pairs with C4 and ADRs.'
    ],
    exercises: [
      {
        id: 'dd-need',
        kind: 'scenario',
        type: 'sort',
        title: 'Design doc, ADR, or neither?',
        instructions: '<p>How much writing does each change deserve?</p>',
        buckets: ['Design doc', 'ADR only', 'Neither'],
        items: [
          { text: 'A three-month project to add group ordering across the app, API and payments', bucket: 'Design doc', why: 'Large, cross-team, risky.' },
          { text: 'Choosing a managed queue instead of running one ourselves', bucket: 'ADR only', why: 'One significant decision.' },
          { text: 'Renaming a private function', bucket: 'Neither', why: 'Trivial and reversible.' },
          { text: 'Splitting the orders database into two services\' databases', bucket: 'Design doc', why: 'Data migration and many teams.' },
          { text: 'Upgrading a logging library\'s minor version', bucket: 'Neither', why: 'Routine.' },
          { text: 'Standardising on OpenTelemetry for all services', bucket: 'ADR only', why: 'One decision affecting everyone; a short record is enough.' }
        ],
        hint: 'Size, reach and reversibility.'
      },
      {
        id: 'dd-nongoal',
        kind: 'scenario',
        type: 'choice',
        title: 'Spot the non-goal',
        instructions: '<p>Which line belongs under <b>Non-goals</b> in the group-orders design doc?</p>',
        options: [
          { text: 'Up to 20 people can add items to one shared basket.', why: 'That is a goal.' },
          { text: 'Splitting the bill between people is out of scope for this version; one person pays.', why: 'Yes. It names something reasonable that this work deliberately does not do.' },
          { text: 'The basket must update within one second for all members.', why: 'A quality goal.' },
          { text: 'We considered WebSockets and polling.', why: 'That is the alternatives section.' }
        ],
        answer: 1,
        hint: 'Something reasonable you are choosing not to do.'
      }
    ],
    quiz: [
      { q: 'What are non-goals for?', options: ['Listing bugs', 'Stating what the work deliberately will not do, to keep scope in check', 'Listing team members', 'Nothing'], answer: 1, explain: 'They stop scope creep.' },
      { q: 'When is a design doc usually worth it?', options: ['For every change', 'For large, cross-team, risky or hard-to-reverse work', 'Never', 'Only after launch'], answer: 1, explain: 'Small, reversible changes do not need one.' },
      { q: 'Why share a draft early?', options: ['To look busy', 'Reviewers can still change the direction cheaply', 'Drafts are shorter', 'It is a legal rule'], answer: 1, explain: 'Late docs get rubber-stamped.' },
      { q: 'arc42 is…', options: ['A programming language', 'A template for documenting a whole system\'s architecture', 'A cloud provider', 'A diagram tool only'], answer: 1, explain: 'Twelve optional sections.' },
      { q: 'After a design doc is approved, key decisions should…', options: ['Stay only in the doc comments', 'Be recorded as ADRs', 'Be forgotten', 'Go into the README title'], answer: 1, explain: 'ADRs outlive the doc.' }
    ],
    project: {
      id: 'dd-project',
      kind: 'decision',
      title: 'Write a design doc summary',
      instructions: '<p>Lunchbox wants <b>scheduled orders</b>: customers order now for delivery at a chosen time up to 7 days ahead. Restaurants must see them at the right moment, and prices may change in between. Write the one-page summary of the design doc.</p>',
      prompts: [
        { label: 'Problem and goals', rows: 3 },
        { label: 'Non-goals', rows: 2 },
        { label: 'Proposed design (in words)', rows: 4 },
        { label: 'Alternatives considered', rows: 3 },
        { label: 'Risks and rollout', rows: 3 }
      ],
      checklist: [
        'Goals are measurable (for example "orders reach the restaurant 30 minutes before the slot, 99.9% of the time").',
        'At least one sensible non-goal (recurring orders, changing an order after payment).',
        'Design covers storage of scheduled orders, a scheduler that releases them, price locking and payment timing.',
        'Real alternatives, such as a cron job versus delayed messages versus a workflow engine.',
        'Risks (scheduler failure, time zones, restaurant closed) and a staged rollout with a feature flag.'
      ],
      model: `<p><b>Problem:</b> 18% of survey users want to order lunch the evening before. <b>Goals:</b> schedule up to 7 days ahead; the order reaches the restaurant 30 minutes before the slot, 99.9% of the time; the price is locked at order time.</p>
        <p><b>Non-goals:</b> recurring orders; editing after payment; scheduling across time zones.</p>
        <p><b>Design:</b> orders saved with status "scheduled" and a release time. A scheduler service polls every minute for orders due in the next 30 minutes and publishes OrderReleased; the existing flow handles the rest. Card authorised at order time, captured at release. If the restaurant is closed at release, the customer is notified and refunded.</p>
        <p><b>Alternatives:</b> delayed messages in the queue (simpler, but limited delays and hard to cancel); a workflow engine (powerful, a big new dependency for one feature).</p>
        <p><b>Risks and rollout:</b> scheduler outage (run two with a lock and alert on lag); daylight-saving bugs (store UTC). Behind a flag for 5% of users in one city, then wider.</p>`,
      hint: 'Goals you can measure; non-goals you can defend.'
    }
  });
})();
