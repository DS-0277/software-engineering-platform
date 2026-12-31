window.LESSONS.push({
  id: 'expert-review',
  title: 'An expert review',
  summary: 'Finding, rating and reporting problems, before you invite passengers.',
  sections: [
    {
      heading: 'Looking on purpose',
      html: `
<p>A test with passengers takes days to prepare. You can do an <b>expert review</b> this afternoon: two or three people go through the product, each alone, and note what gets in the way. Usually the ten principles serve as a guide. Then it's also called a <b>heuristic evaluation</b>.</p>
<p>It goes like this:</p>
<ol><li><b>Choose tasks:</b> "Buy a ticket to Tern for one adult, a child of nine and two bicycles."</li><li><b>Each one alone:</b> go through it twice. Once to get to know it, once to look closely.</li><li><b>Write down each problem:</b> where, what happens, for whom is it bad?</li><li><b>Put everything together</b> and rate it.</li></ol>
<p>Alone, everybody finds only a part, and each one a different part. That's why there are several. From about five people on, hardly anything new turns up.</p>
`
    },
    {
      heading: 'How bad is it?',
      html: `
<p>Not every problem is equally bad. Three questions help:</p>
<ul><li><b>How many</b> people run into it?</li><li><b>How hard</b> does it hit them: annoying, or do they give up?</li><li><b>How often:</b> once, or each time?</li></ul>
<div class="tbl"><table><tr><th>Rating</th><th>Means</th><th>Example</th></tr><tr><td><b>4 Disaster</b></td><td>People can't finish. Repair before release</td><td>The app sells cancelled ferries</td></tr><tr><td><b>3 Serious</b></td><td>Many are stopped or do something wrong</td><td>No way to change the date</td></tr><tr><td><b>2 Small</b></td><td>Costs time, people get there</td><td>"Tariffs" instead of "Prices"</td></tr><tr><td><b>1 Cosmetic</b></td><td>When there's time</td><td>Two different teals</td></tr></table></div>
`
    },
    {
      heading: 'A problem, described so that it can be repaired',
      html: `
<p>Compare:</p>
<ul><li>"The date picker is bad."</li><li>"<b>On the page Date:</b> if you tap a day, the calendar closes without showing which day was taken. <b>Consequence:</b> people open it again to check. <b>Affects:</b> everybody, each time. <b>Rating:</b> 2. <b>Idea:</b> show the day in the button."</li></ul>
<p>Place, what happens, consequence, whom, rating, and at the end perhaps an idea. The idea is an offer, not an order.</p>
<p>And mention <b>what's good</b>. Otherwise it gets repaired as well, by accident.</p>
`
    },
    {
      heading: 'What it can\'t do',
      html: `
<p>An expert review finds what <b>you</b> can see. You know the product, you're not in a hurry, and you know what an "OK" button is. Experts also report problems that never bother a real passenger. So it doesn't replace a test. But it clears away the obvious things first, so that the test shows you what you would never have thought of.</p>
`,
      tip: 'Do the review before the test, not instead of it. It would be a pity if five invited people all told you about the same spelling mistake.'
    }
  ],
  exercises: [
    {
      id: 'expert-review-1',
      title: 'Review the old app',
      instructions: `<p>Six things on this page get in the way. Find them all, and leave alone what's good.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=10 title="Old app: choose a sailing"
  top text "Dep. selection ALD" size=18 weight=700
  list frame gap=2
    a frame dir=row justify=between pad=6 fill=card
      a1 text "09:40"
      a2 text "Heron, 40 places left" size=14
    b frame dir=row justify=between pad=6 fill=card
      b1 text "10:15"
      b2 text "Puffin, 12 places left" size=14
    c frame dir=row justify=between pad=6 fill=card
      c1 text "08:10"
      c2 text "departed" size=14 color=faint
  price text "Price will be shown after payment" size=13 color=soft
  go button "OK" w=fill fill=teal
  back text "Reset all" size=14 color=red
  note text "Data as of 07:00" size=11 color=faint`,
      mark: {"top":"\"Dep. selection ALD\" is language from the office. \"Sailings to Alder\" would do. (Principle 2)","list":"The rows are so close together that a thumb hits the neighbour. (Principle 5)","c":"A ferry that has left can't be chosen any more, and it stands at the end instead of nowhere. (Principles 5 and 8)","price":"Nobody pays without knowing how much. (Principle 1, and trust)","go":"\"OK\" doesn't say what happens next. \"Go on with 09:40\" does. (Principle 1)","back":"The only way out deletes everything. (Principle 3)"},
      fine: {"a":"Time, ferry and free places in one row: that's exactly what people compare. Keep it.","b":"Good, like the row above it.","note":"Small and grey, but it's a side note. Rating 1 at most."}
    },
    {
      id: 'expert-review-2',
      title: 'Rate the problem',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['4 Disaster', '1 Cosmetic', '2 Small', '3 Serious'],
      items: [
      { text: 'The page can\'t be used with the keyboard, not even to pay', bucket: '4 Disaster', why: 'Some people are shut out completely, at the most important point.' },
      { text: 'The icon of the heron looks to the left on one page and to the right on another', bucket: '1 Cosmetic', why: 'Nobody is stopped by it.' },
      { text: 'The list of islands isn\'t sorted, there are three', bucket: '2 Small', why: 'With three it costs a second. With 30 it would be serious.' },
      { text: 'Many people buy for the wrong day, because the date isn\'t repeated', bucket: '3 Serious', why: 'They can finish, but with the wrong result.' },
      { text: 'Payment fails with every second bank', bucket: '4 Disaster', why: 'Nobody can go on.' },
      { text: 'A comma is missing on the help page', bucket: '1 Cosmetic', why: 'When there\'s time.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do several people review separately?', options: ['So that it goes faster', 'Because everyone finds only a part, and a different one', 'So that they can vote on who is right'], answer: 1, explain: 'Together at once, all follow the first voice.' },
    { q: 'A problem affects only a few people, but they can\'t go on at all. How do you rate it?', options: ['Cosmetic, because it\'s only a few', 'Small', 'Serious'], answer: 2, explain: 'Being shut out is worse than losing a few seconds. And "few" are often always the same people.' },
    { q: 'What belongs in the description of a problem?', options: ['Place, what happens, and the consequence for people', 'The name of the person who designed it', 'Only the solution, because everybody can work out the rest'], answer: 0, explain: 'Then others can find it, judge it and solve it.' },
    { q: 'What can an expert review not replace?', options: ['A list of spelling mistakes and broken links on the pages', 'Watching people who don\'t know the product', 'The rating of problems'], answer: 1, explain: 'You\'re not in a hurry, you see well, and you know the product. Your passengers don\'t have that luck.' }
  ],
  project:
  {
    id: 'expert-review-p',
    title: 'A review of your own',
    instructions: `<p>Choose one task in a real product, go through it twice and report three problems.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The task, in one sentence', placeholder: '...', rows: 4 }, { label: 'Problem 1: where, what happens, consequence, whom, rating', placeholder: '...', rows: 4 }, { label: 'Problem 2', placeholder: '...', rows: 4 }, { label: 'Problem 3', placeholder: '...', rows: 4 }, { label: 'Two things that are good and should stay', placeholder: '...', rows: 4 }],
    checklist: ['Each problem can be found by somebody else with my description', 'The ratings differ, and I can explain why', 'No sentence contains only the word "bad" or "ugly"'],
    model: `<p><b>Task:</b> book a table for four on Saturday, by phone.</p>
<p><b>1.</b> On the first page, the button for bookings is only in the menu. People call instead. All first-time visitors. <b>3</b>.</p>
<p><b>2.</b> For the number of people, you type a number, and above 6 the message "invalid" appears. Larger groups give up. <b>3</b>.</p>
<p><b>3.</b> The time is shown as "7:00", morning or evening? A moment of doubt, everybody. <b>2</b>.</p>
<p><b>Keep:</b> the photo of the dining room, and the confirmation with a link to cancel.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
