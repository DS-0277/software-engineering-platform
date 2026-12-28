window.LESSONS.push({
  id: 'screens-and-structure',
  title: 'Screens and structure',
  summary: 'Navigation, empty screens and errors, on the phone, the web and the desktop.',
  sections: [
    {
      heading: 'One screen is really five',
      html: `
<p>Theo has drawn a list of bookings. It looks good, with six of them in it. But the same screen has at least <b>five states</b>:</p>
<ol><li><b>Full:</b> as in the drawing</li><li><b>Empty:</b> the first day, no booking yet</li><li><b>Loading:</b> what's there in between?</li><li><b>Error:</b> the internet is gone</li><li><b>Too much:</b> 400 bookings, or a name with 60 letters</li></ol>
<p>If four of them aren't drawn, the developer draws them. At 17:50.</p>
`
    },
    {
      heading: 'Good words for bad moments',
      html: `
<p>An error message needs three things: <b>what happened, what it means for me, and what I can do now.</b></p>
<div class="tbl"><table><tr><th>Not like this</th><th>Like this</th></tr><tr><td>"Error 500"</td><td>"We couldn't save the booking. Nothing was charged. Please try again in a minute."</td></tr><tr><td>"Invalid input"</td><td>"The phone number needs at least 7 digits."</td></tr><tr><td>"No data"</td><td>"No visits today. Time to water the plants."</td></tr></table></div>
<p>And: the best error message is the one that isn't needed. If only free times can be clicked, nobody can choose a taken one.</p>
`
    },
    {
      heading: 'Three places, three habits',
      html: `
<div class="tbl"><table><tr><th></th><th>Phone app</th><th>Web page</th><th>Desktop program</th></tr><tr><td>Used with</td><td>A thumb, standing, in a hurry</td><td>Mouse or finger, any size</td><td>Mouse and keyboard, all day long</td></tr><tr><td>Navigation</td><td>3 to 5 tabs at the bottom, "back"</td><td>Menu, links, the address in the bar</td><td>Menu bar, side list, shortcuts</td></tr><tr><td>Special</td><td>Camera, notifications, no network</td><td>Can be found and shared by a link</td><td>Several windows, printing, work without internet</td></tr><tr><td>Danger</td><td>Too much on one screen</td><td>Unknown size of the window</td><td>Looks like a stretched phone</td></tr></table></div>
<p>Paul uses the front desk program 200 times a day. He doesn't need large friendly pictures. He needs <b>a list that shows everything, and keys</b>: N for new, P for print.</p>
`,
      tip: 'Ask of every screen: "How did I get here, and how do I get away again?" If there\'s no answer to one of them, somebody is trapped.'
    }
  ],
  exercises: [
    {
      id: 'screens-and-structure-1',
      title: 'Which state is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Empty', 'Error', 'Loading', 'Too much'],
      items: [
      { text: 'Paul opens the program on the very first morning', bucket: 'Empty', why: 'Say what will appear here, and how to begin.' },
      { text: 'The label printer isn\'t switched on', bucket: 'Error', why: 'And say what Paul can do.' },
      { text: 'The photo is still on its way', bucket: 'Loading', why: 'Show that something is happening.' },
      { text: 'A customer has 40 plants', bucket: 'Too much', why: 'Search, or groups.' },
      { text: 'Nobody has sent a photo today', bucket: 'Empty', why: 'A friendly sentence.' },
      { text: 'The internet is gone, the list is from 9:14', bucket: 'Error', why: 'Say how old it is.' }
    ]
    },
    {
      id: 'screens-and-structure-2',
      title: 'Without internet',
      instructions: `<p>At 10:15 the internet at the front desk goes down. What should Paul see?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Connection failed" across the whole screen', why: 'Then he can\'t do anything at all.' },
      { text: 'The list as before, and above it: "No internet since 10:15. You can go on working. New bookings are sent as soon as it\'s back."', why: 'Says what is, and what\'s possible.' },
      { text: 'Nothing. He\'ll notice.', why: 'At noon, when the bookings are missing.' },
      { text: 'An empty list', why: 'He\'d think that there are no visits.' }
    ],
      answer: 1,
      explain: 'Show the last known state, say how old it is, and what still works.'
    }
  ],
  quiz: [
    { q: 'Which states does a list have at least?', options: ['Only one', 'Full, empty, loading, error and too much', 'Light and dark'], answer: 1, explain: 'What isn\'t drawn, somebody invents at the last minute.' },
    { q: 'What belongs in an error message?', options: ['A number and an exclamation mark', 'An apology in three paragraphs', 'What happened, what it means, and what I can do'], answer: 2, explain: 'In words that a customer uses.' },
    { q: 'What does somebody need who uses a program 200 times a day?', options: ['Everything at a glance, and keyboard shortcuts', 'Large pictures', 'As few things as possible per page'], answer: 0, explain: 'For Paul, speed is what beauty is for others.' }
  ],
  project:
  {
    id: 'screens-and-structure-p',
    title: 'Five states',
    instructions: `<p>Take one screen from Plant Clinic or from an app that you use. Describe all its states.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Full: what does it look like?', placeholder: '...', rows: 4 }, { label: '2. Empty: which words are there?', placeholder: '...', rows: 4 }, { label: '3. Loading: what do you see, and what after ten seconds?', placeholder: '...', rows: 4 }, { label: '4. Error: what happened, what does it mean, what now?', placeholder: '...', rows: 4 }, { label: '5. Too much: when does it get full, and what helps then?', placeholder: '...', rows: 4 }],
    checklist: ['The error message says what I can do', 'The empty screen isn\'t sad', 'I thought of long words'],
    model: `<p><b>Screen:</b> "My plants" in the phone app.</p>
<p><b>Full:</b> a card for each plant with photo, name, last answer.</p>
<p><b>Empty:</b> "No plants yet. Take a photo of the first one, and Lena will have a look." With a large button.</p>
<p><b>Loading:</b> grey cards in the right size. After ten seconds: "This is taking longer than usual."</p>
<p><b>Error:</b> "We can't load your plants right now. They aren't lost. Try again."</p>
<p><b>Too much:</b> from 8 plants on, a search field appears. Long names go on in a second line.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
