window.LESSONS.push({
  id: 'needs-before-names',
  title: 'Needs before names',
  summary: 'Turning needs into limits that a tool must meet.',
  sections: [
    {
      heading: '"Shall we use React?"',
      html: `
<p>Many decisions begin with a name. Somebody has read about it, and now a problem is looked for that fits. It works better the other way round: <b>first what it must be able to do, then what's called what.</b></p>
<p>A need becomes useful when it can rule something out. "It should be good" rules out nothing. "The front desk must go on working for four hours without internet" rules out every plain web page.</p>
`
    },
    {
      heading: 'Musts and wishes',
      html: `
<p><b>Musts</b> are limits. Whatever doesn't meet one is out, however nice it is. There are few real musts, usually three to six.</p>
<p><b>Wishes</b> are things you weigh against each other: easy to learn, cheap, pretty. You'll do that in Lesson 3.8.</p>
<p>A test for a real must: "If a tool can do everything else wonderfully but not this, do we really say no?" If you hesitate, it's a wish.</p>
`
    },
    {
      heading: 'Where musts come from',
      html: `
<ul><li><b>People:</b> "Paul prints labels." "Some customers use a screen reader."</li><li><b>Law and agreements:</b> "Photos of customers stay in the EU."</li><li><b>Things that are there already:</b> "The label printer is from 2016."</li><li><b>Money and time:</b> "Ready by 3 May, with two developers."</li><li><b>Numbers:</b> "300 photos a week, half of them on Monday morning."</li></ul>
<p>Numbers are the best medicine against tools that are too large. 300 photos a week is one every half hour. For that, nobody needs what a video platform needs.</p>
`,
      tip: 'Write the needs before anybody says the name of a tool. When a name slips out, write it on a separate sheet: "Look at it later."'
    }
  ],
  exercises: [
    {
      id: 'needs-before-names-1',
      title: 'The first round',
      instructions: `<p>A web page for Plant Clinic. Three needs are fixed. Rule out whatever can't do one of them. Careful: a tool that's only <i>less good</i> stays in.</p>`,
      kind: 'stack',
      from: 'mobile', can: ['out', 'pick'], why: 'Which would you look at first, and why?',
brief: '<b>From the notes</b><p>"Customers photograph plants in the garden, often without a signal. The photo has to be sent later by itself, <b>even when the app is closed</b>. We have <b>two developers</b>, both know TypeScript, and <b>eleven weeks</b> for the phone app beside everything else. Many people have an iPhone, about as many an Android phone."</p>',
needs: [
  { id: 'both', t: 'Runs on iPhone and Android', no: {}, yes: { native: 'Two native apps do run on both. They are just twice the work.' } },
  { id: 'back', t: 'Sends photos later by itself, even when it\'s closed', no: { pwa: 'A web app on the home screen can\'t do this reliably on iPhones: there, a web page isn\'t woken up in the background to send things.' }, yes: { rn: 'It can, with a small extra package.', flutter: 'It can, with a plugin.' } },
  { id: 'time', t: 'Two TypeScript developers build it in eleven weeks, beside the rest', no: { native: 'Two apps in two languages that nobody in the team knows, in eleven weeks: that can\'t be done.' }, yes: { flutter: 'Dart is new to the team, but it\'s one code base. Difficult, not impossible. That\'s for the weighing later.' } }
],
      goals: [
      { t: 'Everything that can\'t meet a need is ruled out', f: function (s, h) { return (h.needsDone); } },
      { t: 'At least three candidates are left, and nobody was thrown out wrongly at the end', f: function (s, h) { return (h.left.length === 3); } },
      { t: 'You\'ve picked one to look at first, with a reason', f: function (s, h) { return (h.pick && h.why >= 6); } }
    ],
      hint: 'Two of the five have a real problem: one with the background, one with the time.',
      solution: `out pwa back
out native time
pick rn
why Both developers know TypeScript, and the phone's own controls are used.`
    },
    {
      id: 'needs-before-names-2',
      title: 'Must or wish?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Must', 'Wish'],
      items: [
      { text: 'Photos of customers may only be stored in the EU, says the agreement', bucket: 'Must', why: 'A signature hangs on it.' },
      { text: 'The team would like to learn something new', bucket: 'Wish', why: 'Nice, and it may be weighed.' },
      { text: 'It works with the label printer that\'s there', bucket: 'Must', why: 'Paul can\'t print otherwise.' },
      { text: 'It looks modern', bucket: 'Wish', why: 'Can be weighed, and means something else to everybody.' },
      { text: 'Blind customers can book', bucket: 'Must', why: 'That\'s not a question of taste, and in many countries it\'s the law.' },
      { text: 'There are many videos about it', bucket: 'Wish', why: 'Helpful, not decisive.' }
    ]
    }
  ],
  quiz: [
    { q: 'When is a need useful for choosing?', options: ['When it\'s long', 'When it can rule something out', 'When everybody likes it'], answer: 1, explain: '"Good" and "modern" rule out nothing.' },
    { q: 'How many real musts does a choice usually have?', options: ['A few, about three to six', 'At least thirty', 'None'], answer: 0, explain: 'If everything is a must, nothing is left to weigh.' },
    { q: '"300 photos a week." What is this number good for?', options: ['For the advertising', 'It shows that tools for very large amounts aren\'t needed', 'It proves that a database isn\'t needed'], answer: 1, explain: 'One photo every half hour.' }
  ],
  project:
  {
    id: 'needs-before-names-p',
    title: 'The list for your stack sheet',
    instructions: `<p>Write the musts for the whole of Plant Clinic, before you know a single name.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Musts from people', placeholder: '...', rows: 4 }, { label: '2. Musts from law, agreements and things that are there', placeholder: '...', rows: 4 }, { label: '3. Musts from time and money, with numbers', placeholder: '...', rows: 4 }, { label: '4. Two things that sound like musts and are wishes', placeholder: '...', rows: 4 }],
    checklist: ['At most six musts', 'Every must can rule something out', 'There\'s no name of a tool in it'],
    model: `<p><b>People:</b> customers book without a phone call, also with a screen reader. Paul works on for four hours without internet and prints labels.</p>
<p><b>Law:</b> photos and names stay in the EU and can be deleted. Card numbers never touch our own server.</p>
<p><b>Time and money:</b> two developers, 16 weeks, $48,000. After that, at most $150 a month to run it.</p>
<p><b>Only wishes:</b> "It has to be able to grow to a million customers." "The newest technology."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
