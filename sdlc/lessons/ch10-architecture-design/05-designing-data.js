window.LESSONS.push({
  id: 'designing-data',
  title: 'Designing the data',
  summary: 'Entities, keys and growth.',
  sections: [
    {
      heading: 'Data outlive programs',
      html: `
<p>The app from today will be rewritten in five years. The customers' data will still be there. So the design of the data deserves an afternoon.</p>
<p>You already have the words from Lesson 6.3: customer, plant, photo, booking, slot, visit. Now each of them becomes a <b>table</b>, and you ask three questions:</p>
<ol><li><b>What identifies one of them?</b> (the key)</li><li><b>What belongs to whom?</b> (the links)</li><li><b>What's stored only once?</b> (no double truth)</li></ol>
`
    },
    {
      heading: 'Keys',
      html: `
<p>A <b>key</b> names exactly one row. Never use something that people can change: not the email address, not the phone number. Take a number or a random id that means nothing.</p>
<p>Something that means nothing never has to be corrected.</p>
`
    },
    {
      heading: 'A price that must not change',
      html: `
<p>In March a visit costs $25, from June on $28. What does the bill from April show? If the booking only points to the price list, it suddenly shows $28.</p>
<p>So the booking <b>keeps</b> the price that was true when it was made. That looks like a double truth, but it's a different one: "the price today" and "the price that was agreed".</p>
<p>The last line is worth more than ten checks in the program. Even if two people click in the same second, <b>the database says no to one of them</b>. SQL and databases in depth are courses of their own in this library.</p>
`,
      examples: [
        { caption: 'The heart of the model', noRun: true, lang: 'sql', code: `CREATE TABLE booking (
  id          uuid PRIMARY KEY,
  plant_id    uuid NOT NULL REFERENCES plant(id),
  slot_id     uuid NOT NULL REFERENCES slot(id),
  price_cents integer NOT NULL,          -- agreed at that time
  status      text NOT NULL,             -- waiting, paid, cancelled, visited
  created_at  timestamptz NOT NULL
);
-- at most one booking that counts per slot. The database watches over it itself:
CREATE UNIQUE INDEX one_booking_per_slot ON booking (slot_id) WHERE status IN ('waiting', 'paid', 'visited');` }
      ]
    },
    {
      heading: 'How much will it be?',
      html: `
<p>Work it out once: 300 photos a week at 4 MB are about 62 GB a year. Bookings: 60 a week, that's 3,000 rows a year. That's next to nothing. So <b>only the photos need thought</b>, and they don't belong in the database.</p>
`,
      tip: 'Money in whole cents, times with a time zone, texts for ids. Three habits that save you from three famous mistakes.'
    }
  ],
  exercises: [
    {
      id: 'designing-data-1',
      title: 'One table or two?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['One table', 'Two tables'],
      items: [
      { text: 'Name and phone number of a customer', bucket: 'One table', why: 'Each customer has one of each here.' },
      { text: 'A customer and their plants', bucket: 'Two tables', why: 'One customer, many plants.' },
      { text: 'A plant and its photos', bucket: 'Two tables', why: 'Many photos.' },
      { text: 'Start and length of a slot', bucket: 'One table', why: 'They belong to it.' },
      { text: 'A booking and the visit that really took place', bucket: 'Two tables', why: 'Two different things (Lesson 6.3).' },
      { text: 'The status of a booking', bucket: 'One table', why: 'One booking has one status at a time.' }
    ]
    },
    {
      id: 'designing-data-2',
      title: 'The address as a key',
      instructions: `<p>Priya wants to use the email address as the key for customers. "Everybody has exactly one." What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Good idea, it\'s unique."', why: 'Until somebody gets a new one.' },
      { text: '"And if Mrs. Yilmaz changes her address? Then we\'d have to change it in every booking. Let\'s take an id that means nothing, and only make sure that no address is there twice."', why: 'Key and rule are two things.' },
      { text: '"Take the phone number instead."', why: 'The same mistake.' },
      { text: '"Take name and birthday."', why: 'There are two Anna Bergers, born on the same day.' }
    ],
      answer: 1,
      explain: 'A key should never have a reason to change.'
    }
  ],
  quiz: [
    { q: 'What makes a good key?', options: ['It means nothing, so it never has a reason to change', 'It\'s easy to remember', 'It contains the date'], answer: 0, explain: 'Email addresses change, a random id doesn\'t.' },
    { q: 'Why does a booking keep its own price?', options: ['By mistake', 'Because the price of that day must stay true even if the price list changes', 'Because it\'s faster'], answer: 1, explain: '"Today" and "agreed at that time" are two different facts.' },
    { q: 'Two people book the same slot in the same second. What prevents it most safely?', options: ['A check in the phone app', 'A friendly request', 'A rule in the database itself'], answer: 2, explain: 'All ways lead through the database, and it can say no.' }
  ],
  project:
  {
    id: 'designing-data-p',
    title: 'Your data model',
    instructions: `<p>Draw the tables for something from your life: a library, a football club, recipes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Four or five tables with their most important columns', placeholder: '...', rows: 4 }, { label: '2. The keys', placeholder: '...', rows: 4 }, { label: '3. The links: one to many?', placeholder: '...', rows: 4 }, { label: '4. Which rule should the database watch over itself?', placeholder: '...', rows: 4 }, { label: '5. How much will it be in a year?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing is stored twice without a reason', 'No key can change', 'I\'ve done the sum about growth'],
    model: `<p><b>Recipes:</b> recipe (id, title, minutes), ingredient (id, name), used_in (recipe, ingredient, amount, unit), cooked (recipe, day, stars).</p>
<p><b>Links:</b> a recipe has many lines in used_in and has been cooked many times.</p>
<p><b>Rule:</b> the same ingredient only once per recipe. Stars from 1 to 5.</p>
<p><b>A year:</b> 50 recipes, 300 lines. A notebook would do.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
