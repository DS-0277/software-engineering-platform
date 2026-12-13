(function () {
  window.LESSONS.push({
    id: 'subdomains',
    title: 'Ubiquitous Language and Subdomains',
    summary: 'Domain-driven design starts with the business, not the code: a shared language with domain experts, and a map of the business split into core, supporting and generic subdomains, so you know where to spend your best effort.',
    sections: [
      {
        heading: 'Why architects care about DDD',
        html: `
          <p><b>Domain-driven design</b> (DDD), from Eric Evans\'s 2003 book, is a way to shape software around the business it serves. It has two halves:</p>
          <ul>
            <li><b>Strategic DDD</b>: how to split a large business into parts, which parts matter most, and how the parts relate. This is architecture, and it is what this chapter covers.</li>
            <li><b>Tactical DDD</b>: patterns inside the code (entities, value objects, repositories). That is design, so we only touch it where it affects boundaries.</li>
          </ul>
          <p>Chapters 3 to 5 kept saying "split by business capability". Strategic DDD is the toolkit for finding those capabilities and their borders.</p>`
      },
      {
        heading: 'Ubiquitous language',
        html: `
          <p>The <b>ubiquitous language</b> is the set of words that developers and domain experts share, used the same way in conversations, documents and code. If the dispatcher says "a drop", the code has a <code>Drop</code>, not a <code>DeliveryStopRecord</code>.</p>
          <p>Why it matters for architecture: when the same word means different things to different people, that is a clue that you are looking at <b>two different parts of the business</b>. "Customer" in sales (a lead with a budget) is not "customer" in support (a person with a ticket). Those differences are where boundaries go (Lesson 6.2).</p>`,
        tip: 'Keep a glossary per area. When two teams argue about what a word means, do not force one meaning: write down both and ask whether they belong in different parts of the system.'
      },
      {
        heading: 'Core, supporting and generic',
        html: `
          <p>A <b>domain</b> is the whole business area (parcel delivery). It splits into <b>subdomains</b>, each a part of what the business does. DDD sorts them into three kinds:</p>
          <table class="tbl">
            <tr><th>Kind</th><th>What it is</th><th>Example (parcel delivery)</th><th>How to build it</th></tr>
            <tr><td><b>Core</b></td><td>What makes the business win; competitors cannot easily copy it</td><td>Route optimisation, delivery-time promises</td><td>Build in-house with your best people; invest in quality and design</td></tr>
            <tr><td><b>Supporting</b></td><td>Needed and specific to you, but not a differentiator</td><td>Driver shift planning, depot management</td><td>Build simply, or customise a product; good enough is fine</td></tr>
            <tr><td><b>Generic</b></td><td>Every business needs it and solves it the same way</td><td>Payments, email, accounting, sign-in</td><td>Buy or use a service; do not reinvent it</td></tr>
          </table>`
      },
      {
        heading: 'Map a delivery company',
        html: `
          <p>Step through the scene below: a parcel company\'s capabilities, sorted into the three kinds, and what each kind means for where the money and the best people go.</p>`
      },
      {
        heading: 'Why the split changes the architecture',
        html: `
          <ul>
            <li><b>Effort</b>: the core gets the careful modular design, the tests and the senior engineers. Over-engineering a generic subdomain wastes them.</li>
            <li><b>Boundaries</b>: subdomains are strong candidates for module or service boundaries, because each changes for different reasons.</li>
            <li><b>Buy vs build</b>: generic subdomains are where SaaS and open-source products belong. Wrap them behind your own interface so they can be swapped.</li>
            <li><b>It moves</b>: what is core today can become generic tomorrow (online maps were once a differentiator). Revisit the map every year or so.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Inventing technical names for things the business already has words for.',
      'Treating every part of the system as core and gold-plating payments or sign-in.',
      'Building generic subdomains in-house because "it is only a few weeks".',
      'Assuming the map never changes.'
    ],
    recap: [
      'Strategic DDD is architecture: how to split a business and where to invest.',
      'Ubiquitous language: one shared vocabulary in talk, documents and code.',
      'A word meaning different things in different places hints at a boundary.',
      'Core: build with your best people. Supporting: build simply. Generic: buy.',
      'Subdomains are good boundary candidates; revisit the map over time.'
    ],
    exercises: [
      {
        id: 'sd-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Sort a food-delivery company',
        instructions: '<p>A food-delivery start-up competes on <b>fast, accurate delivery-time estimates</b> and <b>clever courier matching</b>. Sort its capabilities.</p>',
        buckets: ['Core', 'Supporting', 'Generic'],
        items: [
          { text: 'Matching orders to couriers in real time', bucket: 'Core', why: 'This is how they win.' },
          { text: 'Predicting delivery time from kitchen and traffic data', bucket: 'Core', why: 'Their promise to customers.' },
          { text: 'Restaurant menu management', bucket: 'Supporting', why: 'Needed and specific, but not the reason customers choose them.' },
          { text: 'Courier onboarding and document checks', bucket: 'Supporting', why: 'Their own process, built simply.' },
          { text: 'Card payments', bucket: 'Generic', why: 'Use a payment provider.' },
          { text: 'Sending SMS and push notifications', bucket: 'Generic', why: 'Commodity service.' },
          { text: 'Payroll for office staff', bucket: 'Generic', why: 'Every company has it.' }
        ],
        hint: 'Ask: would a customer switch to a competitor if this were worse?'
      },
      {
        id: 'sd-word',
        kind: 'scenario',
        type: 'choice',
        title: 'One word, three meanings',
        instructions: '<p>In a car-rental company, "booking" means a reservation to the website team, a car-and-date slot to the fleet team, and an invoice line to finance. What should the architect conclude?</p>',
        options: [
          { text: 'Pick the website\'s meaning and make everyone use it.', why: 'Forcing one meaning creates a model that fits nobody.' },
          { text: 'These are probably three different parts of the business, each with its own model of a booking.', why: 'Yes. Different meanings hint at different bounded contexts (next lesson).' },
          { text: 'Rename it to BookingRecord everywhere.', why: 'A new name does not solve different meanings.' },
          { text: 'It does not matter for architecture.', why: 'It is one of the best clues for boundaries.' }
        ],
        answer: 1,
        hint: 'Language differences are clues.'
      }
    ],
    quiz: [
      { q: 'Which half of DDD is mostly architecture?', options: ['Tactical', 'Strategic', 'Neither', 'Both equally'], answer: 1, explain: 'Splitting the business and relating the parts.' },
      { q: 'What is the ubiquitous language?', options: ['A programming language', 'The shared vocabulary of developers and domain experts, used in code too', 'English', 'UML'], answer: 1, explain: 'Same words in talk and code.' },
      { q: 'A core subdomain is…', options: ['Anything with a database', 'What makes the business win and is hard to copy', 'Payments', 'The oldest code'], answer: 1, explain: 'Invest there.' },
      { q: 'How should you usually handle a generic subdomain like sign-in?', options: ['Build it carefully in-house', 'Buy or use a service, behind your own interface', 'Ignore it', 'Make it core'], answer: 1, explain: 'Do not reinvent commodities.' },
      { q: 'Why can subdomain classifications change?', options: ['They cannot', 'Markets move: a differentiator can become a commodity', 'Because of databases', 'Only when the CEO changes'], answer: 1, explain: 'Revisit the map.' }
    ],
    project: {
      id: 'sd-project',
      kind: 'decision',
      title: 'Where should a pet-insurance start-up invest?',
      instructions: `<p>A pet-insurance start-up has 10 engineers. It wants to win with <b>instant claim decisions from a photo of the vet bill</b> and <b>prices based on breed and age data</b>. It also needs policy admin, customer sign-in, card payments, emails, a vet directory and accounting.</p>
        <p>Classify the subdomains and say how each should be built.</p>`,
      prompts: [
        { label: 'Core subdomains, and how you will build them', rows: 3 },
        { label: 'Supporting subdomains, and how you will build them', rows: 3 },
        { label: 'Generic subdomains, and what you will buy or use', rows: 3 },
        { label: 'One thing that could move between categories in the next few years', rows: 2 }
      ],
      checklist: [
        'Core: instant claims decisions and risk-based pricing, built in-house with the strongest people.',
        'Supporting: policy admin and the vet directory, built simply or customised.',
        'Generic: sign-in, payments, email, accounting: bought, behind interfaces.',
        'Names a plausible shift (e.g. bill-reading becomes a commodity AI service).'
      ],
      model: `<p><b>Core:</b> Claims decisions (reading the bill, checking cover, deciding instantly) and Pricing (risk models from breed and age data). Built in-house by the senior engineers, with careful module design, strong tests and room to experiment.</p>
        <p><b>Supporting:</b> Policy administration and the vet directory. Needed and specific, but no customer picks an insurer for them. A simple CRUD app or a customised product is fine.</p>
        <p><b>Generic:</b> customer sign-in (identity provider), card payments (payment provider), emails (email service), accounting (SaaS). Each sits behind a small interface of ours so it can be replaced.</p>
        <p><b>May move:</b> reading vet bills from photos may become a cheap commodity AI service; then the core shifts to the decision rules and fraud checks, and the reading part becomes generic.</p>`,
      hint: 'Ask what customers would switch for.'
    }
  });
})();
