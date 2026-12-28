window.LESSONS.push({
  id: 'games',
  title: 'Games',
  summary: 'Is it fun? Nobody can write that down beforehand.',
  sections: [
    {
      heading: 'The requirement that can\'t be tested',
      html: `
<p>"The player has fun." There's no test for that, no acceptance criterion, no diagram. The only way to find out: <b>build it and watch</b>. That's why games have a life cycle of their own:</p>
<ol><li><b>Prototype</b> (weeks): grey blocks, no pictures, one single idea. Is there something to it?</li><li><b>Pre-production</b> (months): <i>one</i> finished piece, as good as in the end. It's called a <b>vertical slice</b>. Now you know what one minute of game costs</li><li><b>Production:</b> make a lot of it. Most people, most money</li><li><b>Alpha:</b> everything's in there. <b>Beta:</b> everything's in there and it's now only being repaired</li><li><b>Launch day</b>, often on a date that's been in the newspaper for a year</li><li><b>Live:</b> new content, seasons, balancing</li></ol>
<p>Most prototypes are thrown away. That's not a failure, that's what they're for.</p>
`
    },
    {
      heading: 'What\'s different',
      html: `
<ul><li><b>Content is most of the work:</b> pictures, sounds, levels, texts. So the tools for the people who make it are often more important than the game's code</li><li><b>16.7 milliseconds.</b> At 60 pictures a second, everything has to be calculated within that time. Every time</li><li><b>Playtests</b> instead of acceptance: watch, don't explain, count where people give up</li><li><b>Consoles</b> have a strict check of their own (certification), and it takes weeks</li><li><b>The big repository:</b> pictures and sounds are many gigabytes. That's why many studios use Perforce instead of Git</li><li><b>The stack:</b> nearly always an <b>engine</b>: Unity (C#), Unreal (C++), Godot (free). Hardly anybody writes their own any more</li></ul>
<p><b>Crunch:</b> months of 70 hours a week before launch. It's common, and it's damaging: tired people make mistakes that other tired people then look for. Good studios cut <i>content</i> instead of <i>sleep</i>. That's scope, as in Chapter 4.</p>
`,
      tip: 'Write down on each prototype <i>before</i> you build it: "I\'d like to find out whether ..." And a date on which it\'s thrown away. Otherwise prototypes move in and never leave again.'
    }
  ],
  exercises: [
    {
      id: 'games-1',
      title: 'From a grey block to launch day',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['A prototype with grey blocks: is there something to it?', 'Throw most of them away, keep one idea', 'Build one minute completely finished, and measure what it costs', 'Produce many levels, with players watching every month', 'Beta: no new ideas any more, only repairs', 'Launch, and then look after it']
    },
    {
      id: 'games-2',
      title: 'Three months before launch, the game\'s good, but there\'s twice as much planned as can be done',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Push back the date without telling anybody', why: 'It\'s in the newspaper.' },
      { text: 'Release it with the faults, there are updates', why: 'The first reviews stay for ever.' },
      { text: 'Everybody works weekends until the launch', why: '30% more hours, twice as many faults, and three people leave.' },
      { text: 'Cut a third of the levels, the weakest ones, and make the rest really good', why: 'Nobody misses a level that they don\'t know about.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What\'s a vertical slice?', options: ['A piece of cake', 'A small piece of the game, completely finished, as good as in the end', 'The left half of the screen'], answer: 1, explain: 'Then you know what a minute costs, and whether it\'s fun.' },
    { q: 'How do you test for fun?', options: ['With unit tests', 'With a questionnaire for the developers', 'Watch people playing, without explaining anything'], answer: 2, explain: 'Laughing, swearing, yawning. All of it\'s data.' },
    { q: 'You\'ve planned too much. What gets cut?', options: ['Content', 'Sleep', 'Tests'], answer: 0, explain: 'Nobody misses what they don\'t know about.' }
  ],
  project:
  {
    id: 'games-p',
    title: 'Fun on paper',
    instructions: `<p>Invent a very small game, and try it out with paper, coins and two people.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The one idea: what does the player do again and again?', placeholder: '...', rows: 4 }, { label: '2. "I\'d like to find out whether ..."', placeholder: '...', rows: 4 }, { label: '3. What happened when two people tried it? Where did they laugh, where did they yawn?', placeholder: '...', rows: 4 }, { label: '4. What did you change?', placeholder: '...', rows: 4 }, { label: '5. Throw it away or go on? Why?', placeholder: '...', rows: 4 }],
    checklist: ['It took less than an hour to build', 'I watched and didn\'t explain', 'I\'ve changed something and tried it again'],
    model: `<p><b>Idea:</b> you're the wind, and blow seeds onto a chessboard with a coin toss.</p>
<p><b>Find out:</b> is it exciting if you can't completely steer it?</p>
<p><b>Happened:</b> Karl laughed when all of his seeds landed in the pond. Tom calculated for five minutes per turn. Yawn.</p>
<p><b>Change:</b> 20 seconds per turn.</p>
<p><b>Go on:</b> yes, one more evening. Then we'll see.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
