window.LESSONS.push({
  id: 'navigation',
  title: 'Ways to move around',
  summary: 'Menus, tabs, links, breadcrumbs.',
  sections: [
    {
      heading: 'Three questions on every page',
      html: `
<p>Imagine someone drops you by parachute onto any page of the site. (That's exactly what a search engine does.) You ought to be able to tell at once:</p>
<ol><li><b>Where am I?</b> Heading, highlighted menu item, logo.</li><li><b>Where can I go from here?</b> Menu, links, buttons.</li><li><b>How do I get back or to the beginning?</b> Back button, logo, breadcrumb.</li></ol>
<p>That's what <b>navigation</b> is for. It's the signposting of your site map.</p>
`
    },
    {
      heading: 'The other signposts',
      html: `
<ul><li><b>Links in the text</b> take people from one topic to the related one: "Bicycles use the <i>left ramp</i>". The words of the link say where it leads. Never "here".</li><li><b>Breadcrumbs</b> ("Start > Prices > Rowan") show the way up. Worth it from three levels on.</li><li><b>The footer</b> collects what everybody looks for down there: contact, imprint, conditions.</li><li><b>Back</b> has to work the way the device does it. If somebody presses Back and loses everything they typed in, trust is gone.</li></ul>
`,
      tip: 'Do the parachute test: print out any page, cover the address, and ask somebody: "What site is this, where in it are you, and how do you get to the prices?"'
    }
  ],
  exercises: [
    {
      id: 'navigation-1',
      title: 'Find the faults in the signposts',
      instructions: `<p>Someone has landed on this page from a search engine. Click the parts that make finding the way difficult.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=14 title="A page"
  head frame dir=row justify=between
    logo text "Lantern Ferries" weight=700 color=teal
    menu icon name=menu size=26
  title text "Welcome" size=26 weight=700
  txt text "Bicycles go up the left ramp. You'll find the prices here." 
  here text "here" color=teal weight=600
  times text "Timetable to Rowan" color=teal weight=600
  bar frame dir=row cols=3 gap=6 fill=sand pad=10 radius=10
    t1 text "Times" size=15
    t2 text "Prices" size=15
    t3 text "Help" size=15`,
      mark: {"title":"\"Welcome\" could stand on any page. This one is about bicycles.","here":"Where does it lead? A screen reader reads out: \"Link: here\".","bar":"None of the items is highlighted, so nobody sees where they are."},
      fine: {"logo":"It's in its place and leads back to the start.","times":"This link says where it leads."},
      find: 'Find the three missing signposts',
      hint: 'Go through the three questions: where am I, where can I go, how do I get back?'
    },
    {
      id: 'navigation-2',
      title: 'Which signpost fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bar below', 'Tabs', 'Breadcrumb', 'Footer'],
      items: [
      { text: 'Four areas that Leila needs daily on the phone', bucket: 'Bar below', why: 'Always there.' },
      { text: 'Switching between the prices of three islands', bucket: 'Tabs', why: 'Equal parts of one topic.' },
      { text: 'A help page on the fourth level', bucket: 'Breadcrumb', why: 'Shows the way up.' },
      { text: 'Imprint and conditions of carriage', bucket: 'Footer', why: 'People look for them there.' },
      { text: 'Outward and return journey side by side', bucket: 'Tabs', why: 'The same content twice.' },
      { text: 'Today, times, tickets, help', bucket: 'Bar below', why: 'Four areas, one thumb.' }
    ]
    },
    {
      id: 'navigation-3',
      title: 'A bar with seven items',
      instructions: `<p>The team can't agree, and now there are seven icons without words in the bar. What do you suggest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The four most frequent with words, the rest under "More"', why: 'The frequency figures decide.' },
      { text: 'Two rows', why: 'Then half the screen is a menu.' },
      { text: 'Smaller icons', why: 'Harder to hit and still a puzzle.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which three questions does navigation answer?', options: ['Who, what, when', 'How much, how long, and which means of payment are accepted here', 'Where am I, where can I go, how do I get back?'], answer: 2, explain: 'On every page, for people who land there by parachute.' },
    { q: 'When is a bar at the bottom of the screen the right choice?', options: ['Three to five areas that are often needed', 'For everything there is', 'Only for areas that hardly anyone needs, so that they\'re not forgotten'], answer: 0, explain: 'With words under the icons.' },
    { q: 'What\'s wrong with a link called "here"?', options: ['It\'s too short to click', 'Links ought to begin with a capital letter', 'It doesn\'t say where it leads'], answer: 2, explain: 'Especially for people who jump from link to link.' }
  ],
  project:
  {
    id: 'navigation-p',
    title: 'The parachute test',
    instructions: `<p>Choose three pages deep inside three websites that you reach through a search engine.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The three pages', placeholder: '...', rows: 4 }, { label: 'Where am I? Could you tell? By what?', placeholder: '...', rows: 4 }, { label: 'Where can I go?', placeholder: '...', rows: 4 }, { label: 'How do I get back to the beginning?', placeholder: '...', rows: 4 }, { label: 'Which one was the best, and what do you copy from it?', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t land on the start page', 'I looked at one of them on the phone'],
    model: `<p><b>1. A recipe:</b> "Where am I?" clear from the heading. Behind it 14 advertisements. The logo leads to the start.</p>
<p><b>2. Opening times of the swimming pool:</b> heading "Details". No menu item highlighted. I only knew it from the address.</p>
<p><b>3. The tax office:</b> a breadcrumb with five levels. Ugly, but I always knew where I was.</p>
<p><b>I'd copy:</b> the breadcrumb of the tax office. Never thought I'd write that.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
