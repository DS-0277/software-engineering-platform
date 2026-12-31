window.LESSONS.push({
  id: 'site-map',
  title: 'The site map',
  summary: 'Broad or deep, and what belongs where.',
  sections: [
    {
      heading: 'The floor plan',
      html: `
<p>A <b>site map</b> shows all the pages and what's under what. It's the floor plan of a product: no colours, no furniture, only rooms and doors.</p>
<p>You draw it <b>before</b> the first screen. Shifting a box costs nothing. Shifting a finished page costs a week.</p>
`
    },
    {
      heading: 'Broad or deep',
      html: `
<ul><li><b>Broad and flat:</b> many items at the top, few levels. You see everything at once, but have to read a lot.</li><li><b>Narrow and deep:</b> few items at the top, many levels. Each choice is easy, but you need many, and if you're wrong in the first one, you wander about.</li></ul>
<p>Generally, broad beats deep as long as the items are clearly grouped. Every level is a decision <b>and</b> a guess at what's behind it. The much-quoted "three clicks rule" isn't supported by studies: people like to click a fourth time if each click feels right.</p>
`
    },
    {
      heading: 'How to draw it',
      html: `
<ol><li>The groups from the card sorting are the first level.</li><li>Put the pages from the inventory underneath. What's got no place shows you a mistake in the groups.</li><li>Mark what most people need. It gets an <b>extra door</b>: "Sailing today" stands on the start page, no matter what it's filed under.</li><li>Number the boxes. In conversations, "2.3" is clearer than "the page there".</li></ol>
<p>A page may have <b>several doors</b> but only <b>one home</b>. The bicycle prices live under "Bicycles, dogs, luggage", and "Prices" has a link to them.</p>
`
    }
  ],
  exercises: [
    {
      id: 'site-map-1',
      title: 'Give every page a home',
      instructions: `<p>The groups are fixed. Put the thirteen pages where a passenger would look first. One is needed by so many that it deserves the start page.</p>`,
      kind: 'wall',
      notes: `a | Is it sailing today? | peach | 40 calls a day
b | Timetable | butter
c | Last ferry back | butter
d | Single tickets | butter
e | Ten-trip card | butter
f | Children and families | butter | how much?
g | Bicycles | butter
h | Dogs | butter
i | Finding the pier | butter
j | Parking | butter
k | Get your money back | butter
l | Lost property | butter
m | Conditions of carriage | butter`,
      groups: ['Start page', 'Times', 'Prices', 'What you can take', 'The harbour', 'Help'], fixed: true,
      goals: [
      { t: 'Forty calls a day get a place right at the front', f: function (s, h) { return (h.of('a') === 'Start page'); } },
      { t: 'The start page stays free for that one thing', f: function (s, h) { return ((h.groups['Start page'] || []).length === 1); } },
      { t: 'Times and prices are in place', f: function (s, h) { return (h.of('b') === 'Times' && h.of('c') === 'Times' && ['d', 'e', 'f'].every(function (k) { return h.of(k) === 'Prices'; })); } },
      { t: 'What you take, and the harbour', f: function (s, h) { return (['g', 'h'].every(function (k) { return h.of(k) === 'What you can take'; }) && ['i', 'j'].every(function (k) { return h.of(k) === 'The harbour'; })); } },
      { t: 'Everything else is under "Help"', f: function (s, h) { return (['k', 'l', 'm'].every(function (k) { return h.of(k) === 'Help'; })); } }
    ],
      solution: `a -> Start page
b c -> Times
d e f -> Prices
g h -> What you can take
i j -> The harbour
k l m -> Help`
    },
    {
      id: 'site-map-2',
      title: 'Everything on the start page?',
      instructions: `<p>Every department wants its topic at the top of the start page. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Fine, then everybody\'s happy', why: 'Except for those looking for something there.' },
      { text: '"What do most of the visitors come for?" and show the figures', why: 'The start page belongs to the most frequent questions.' },
      { text: 'Only what the managing director wants', why: 'Grace also asks: "What do people need?"' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a site map show?', options: ['The colours and typefaces', 'Pages and what belongs under what', 'The way of a single person through the purchase, step by step'], answer: 1, explain: 'The floor plan. The way of a person is the user flow, in the next chapter.' },
    { q: 'Which is usually better?', options: ['Two items per level and six levels', 'Clear groups and few levels', 'As many items as possible on the first level, so that nothing\'s hidden'], answer: 1, explain: 'Every level is a decision and a guess.' },
    { q: 'Must everything be reachable within three clicks?', options: ['No, each click has to feel right', 'Yes, that\'s proven', 'Yes, otherwise search engines won\'t take the page into their index'], answer: 0, explain: 'People leave because of doubt, not because of the fourth click.' }
  ],
  project:
  {
    id: 'site-map-p',
    title: 'The floor plan of a website',
    instructions: `<p>Draw the site map of a small website or an app that you know, on paper, and then a better one.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What did you choose? How many levels does it have?', placeholder: '...', rows: 4 }, { label: 'The first level as it is today', placeholder: '...', rows: 4 }, { label: 'Your first level', placeholder: '...', rows: 4 }, { label: 'Which page gets an extra door, and why?', placeholder: '...', rows: 4 }, { label: 'Which page had no place?', placeholder: '...', rows: 4 }],
    checklist: ['Each page has exactly one home', 'The items on the first level answer questions'],
    model: `<p><b>The app of my gym</b>, four levels deep.</p>
<p><b>Today:</b> My world, Discover, Community, More.</p>
<p><b>Mine:</b> Courses, My bookings, Opening times, Contract.</p>
<p><b>Extra door:</b> "Cancel today's course" straight on the start page, because that's what you need when you're in a hurry.</p>
<p><b>No place:</b> "Challenges". Perhaps nobody misses it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
