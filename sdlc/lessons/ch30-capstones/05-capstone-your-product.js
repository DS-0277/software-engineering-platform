window.LESSONS.push({
  id: 'capstone-your-product',
  title: 'Your own product',
  summary: 'A life cycle plan and a stack for something that you really want to build.',
  sections: [
    {
      heading: 'Now it\'s yours',
      html: `
<p>No Rosa, no Greta. <b>You</b> choose something that you want to build or improve: for a club, a shop, your family, yourself. Small is good. Something that's really used within six weeks is worth more than a plan for something that'll change the world.</p>
<p>What you end up with is a <b>folder with seven pages</b>:</p>
<ol><li>The problem, and three people who have it</li><li>Scope: in, not in, how I'll notice that it helps</li><li>The stack sheet, with reasons</li><li>The first thin thread, and the plan for six weeks</li><li>How it's tested: the three riskiest things</li><li>How it gets live, and how it gets back</li><li>Who looks after it, what it costs, and how it ends</li></ol>
`
    },
    {
      heading: 'The order',
      html: `
<p>First talk to people (page 1), then draw the line (page 2), and only then the stack (page 3). If you've already got a favourite stack: write it on a piece of paper, fold it up, and only open it after page 3.</p>
`,
      tip: 'Set a date on which you\'ll show it to one of the three people. Not "when it\'s finished". A date.'
    }
  ],
  exercises: [
    {
      id: 'capstone-your-product-1',
      title: 'The first page',
      instructions: `<p>The problem and the scope of your own product. The rules only check whether everything's there. Whether it's right, only your three people know.</p>`,
      kind: 'doc',
      title: 'My product, page 1',
facts: '<b>Small reminder</b><ul><li>A <b>problem</b> isn\'t a missing app. It\'s something that takes time, costs money or annoys somebody.</li><li>Evidence is what people <b>do</b>, not what they say they\'d do.</li><li>What\'s <b>not</b> in it is just as important.</li></ul>',
parts: [
  { id: 'who', label: '1. Three people who have the problem', hint: 'Real ones, first names are enough. If it\'s yours: you and two others', rows: 2, need: [[{ min: 3 }, 'Three of them']] },
  { id: 'problem', label: '2. The problem, without a solution', hint: 'What happens today, how often, what does it cost?', rows: 3, need: [[{ min: 10 }, 'At least two short sentences'], [{ number: true }, 'A number: how often, how long, how much?'], [{ not: ['app', 'website', 'platform'] }, 'Without naming a solution']] },
  { id: 'in', label: '3. In the first version', rows: 2, need: [[{ min: 5 }, 'Few things, but clear ones']] },
  { id: 'out', label: '4. Not in it', hint: 'At least three things that you\'d really like', rows: 2, need: [[{ min: 5 }, 'At least three'], [['not', 'no', 'later', 'without'], 'Clearly said']] },
  { id: 'sign', label: '5. How will I notice after six weeks that it helps?', rows: 2, need: [[{ number: true }, 'A number'], [{ min: 5 }, 'Something that you can count or see']] }
],
check: ['I\'ve talked to at least one of the three, about their day and not about my idea', 'If the number isn\'t reached, I\'ll change something or stop'],
      solution: `who: Ana, Tom and Karl from the tool library
problem: Tools come back too late or not at all. Last year 14 of 140 were missing, and Tom phones people for two hours every week.
in: A list of who has what, and a printed page of everything that's late.
out: No reservations, no app, no accounts for members, no reminders by text message. Perhaps later.
sign: After six weeks, fewer than 4 tools are late, and Tom needs 20 minutes a week.`
    }
  ],
  quiz: [
    { q: 'In which order do you plan your own product?', options: ['Stack, design, problem', 'Problem, scope, stack', 'Logo, name, address'], answer: 1, explain: 'Otherwise the stack looks for a problem.' },
    { q: 'What\'s in the first week?', options: ['Something small that goes through the whole system and can be shown', 'All the tables', 'The perfect folder structure'], answer: 0, explain: 'The thin thread, for yourself as well.' },
    { q: 'What do you need even with the smallest product?', options: ['A committee', 'Kubernetes', 'A way back, and an idea of how it ends'], answer: 2, explain: 'Both cost little if you think of them early.' }
  ],
  project:
  {
    id: 'capstone-your-product-p',
    title: 'The whole folder',
    instructions: `<p>The other six pages. Take your time: a week is better than an evening.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Page 2: The six phases for my product. What\'s important, what\'s tiny?', placeholder: '...', rows: 4 }, { label: 'Page 3: Stack sheet. Musts, three candidates for the most important choice, decision, what I\'m giving up', placeholder: '...', rows: 4 }, { label: 'Page 4: The thin thread, and six weeks, each with something that can be shown', placeholder: '...', rows: 4 }, { label: 'Page 5: The three riskiest things, and how each one is tested', placeholder: '...', rows: 4 }, { label: 'Page 6: Going live, and the way back', placeholder: '...', rows: 4 }, { label: 'Page 7: Care: hours per month, dollars per month, who else can do it, how it ends', placeholder: '...', rows: 4 }],
    checklist: ['There\'s something to show in week one', 'The stack was chosen after the scope', 'The way back has been tried out, not only described', 'A person who doesn\'t know the project has read it and asked questions', 'The date for showing it is in a calendar'],
    model: `<p><b>Phases:</b> analysis is important (three evenings at the counter), design tiny (one page, one table), testing: only fees and "nobody loses a loan". Maintenance: more important than all the rest, because I'm alone.</p>
<p><b>Stack:</b> musts: runs without internet, I know it, free. Candidates: spreadsheet, Django with SQLite, Tauri. The spreadsheet's out, because two people write in it. Decision: Django on the old laptop. I'm giving up: working from home.</p>
<p><b>Six weeks:</b> 1: a loan is saved and appears in the list. 2: return. 3: fees. 4: printed page. 5: Karl uses it alone while I watch. 6: only repairs.</p>
<p><b>Risky:</b> fee in case of a closed day (tests), power cut in the middle of saving (I pull the plug), Karl presses something twice (Karl).</p>
<p><b>Live:</b> one command. <b>Back:</b> a copy of the file, tried out on 3 March, took two minutes.</p>
<p><b>Care:</b> 2 hours a month, $0. Ana knows where the page with the instructions is. End: export as a table, whenever they like.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
