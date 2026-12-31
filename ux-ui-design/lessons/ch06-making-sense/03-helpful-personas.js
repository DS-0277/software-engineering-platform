window.LESSONS.push({
  id: 'helpful-personas',
  title: 'Personas that help',
  summary: 'Based on evidence, not decoration.',
  sections: [
    {
      heading: 'Why a made-up person?',
      html: `
<p>"The user" is a rubber doll. It wants whatever suits you at the moment. Theo says: "The user will understand that." Priya: "The user loves videos." You can't contradict them, because nobody knows who's meant.</p>
<p>A <b>persona</b> is a description of an invented person who stands for a group of real ones. You've known some for a long time: Leila, Marek, Henrik. "Would Leila watch a video at 6 in the morning?" Suddenly the question can be answered.</p>
`
    },
    {
      heading: 'What belongs in it, and what doesn\'t',
      html: `
<div class="tbl"><table><tr><th>Belongs in it</th><th>Rather not</th></tr><tr><td>What does the person want to achieve?</td><td>Favourite colour</td></tr><tr><td>How do they do it today?</td><td>Star sign, "loves yoga"</td></tr><tr><td>What gets in the way?</td><td>A smiling stock photo</td></tr><tr><td>In which situation: place, time, device, abilities</td><td>Income, if it changes nothing</td></tr><tr><td>A sentence they really said</td><td>A motto such as "Life is a journey!"</td></tr><tr><td>What the description is based on: "from 6 talks"</td><td></td></tr></table></div>
<p>The test for each line: <b>would we decide something differently if it said the opposite?</b> Whether Leila has a cat changes nothing. Whether Leila has a hand free does.</p>
`
    },
    {
      heading: 'How many?',
      html: `
<p>Two to four. If you have ten, nobody remembers any of them. Usually <b>one</b> is the main persona: if the design works for that one, it mostly works for the others too.</p>
<p>And check the choice: who's missing? A persona with weak eyesight doesn't belong on an extra page called "accessibility". Henrik sits at the table with everybody else.</p>
`
    },
    {
      heading: 'When personas do harm',
      html: `
<ul><li>Made up in a meeting, without a single talk. Then they only show what the team thinks anyway. (If you have nothing else, write "assumption" on it, in red.)</li><li>As a cliché: "Senior Susan can't cope with technology."</li><li>Framed on the wall and never used again.</li></ul>
`,
      tip: 'Use the persona in a sentence, in every meeting: "It\'s 6 in the morning, Leila has one hand free. What does this page say?"'
    }
  ],
  exercises: [
    {
      id: 'helpful-personas-1',
      title: 'Repair the persona',
      instructions: `<p>A persona from the marketing department. Which five lines help nobody to make a decision, or do harm?</p>`,
      kind: 'frame',
      design: `s frame w=440 pad=20 gap=10 title="Persona: Traveller Tina"
  n text "Traveller Tina, 34.7 years" size=20 weight=700
  motto text "Motto: Live, laugh, sail!" size=17 font=serif
  hob text "Hobbies: yoga, cappuccino, sunsets" size=15
  goal text "Wants to know before leaving home whether everything will work with two children" size=15
  now text "Books on Friday evening on the sofa, on the phone" size=15
  bad text "Is easily overwhelmed by technology, like many mothers" size=15 
  love text "Loves our brand" size=15
  src text "Source: workshop with 5 colleagues" size=13 color=soft`,
      mark: {"motto":"Nobody talks like that. A real sentence from a talk would belong here.","hob":"Would you decide something differently if it said \"climbing\"?","bad":"A cliché about a whole group. And it's an insult.","love":"That's a wish of the company. Nobody checked it.","src":"Five colleagues aren't passengers. That's an assumption, and it has to say so."},
      fine: {"goal":"A real goal in a real situation. Keep it.","now":"When, where and on which device: the design can do something with it.","n":"The decimal is funny, but the name does no harm."}
    },
    {
      id: 'helpful-personas-2',
      title: 'Only one afternoon',
      instructions: `<p>You need a persona by tomorrow and have no research. What's honest?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Make one up and say nothing', why: 'In three weeks, everybody believes it.' },
      { text: 'Write down what the team assumes, mark it as an assumption, and check it soon', why: 'It\'s called a proto-persona. The label is the important part.' },
      { text: 'Take one from the internet', why: 'It\'s based on other people\'s passengers.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is a persona?', options: ['The best customer of the company', 'An average calculated from the data of all passengers', 'An invented person who stands for a real group'], answer: 2, explain: 'It\'s based on evidence and stands for a way of behaving.' },
    { q: 'How do you test whether a line belongs in a persona?', options: ['Would the opposite change a decision?', 'Does it make the person sound likeable to the team?', 'Does it fit the photo?'], answer: 0, explain: 'Everything else is decoration.' },
    { q: 'A persona was made up in a workshop. What should be written on it?', options: ['The names of those who took part in the workshop', '"Assumption, not checked yet"', 'Nothing in particular'], answer: 1, explain: 'It may help you to begin. But nobody should take it for a fact.' }
  ],
  project:
  {
    id: 'helpful-personas-p',
    title: 'Two people at your table',
    instructions: `<p>Write two personas for something you know well (a gym, a shop, an office), based on people you've really met or asked.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Persona 1: name, what makes them special, a real sentence', placeholder: '...', rows: 4 }, { label: 'Goal, today, in the way, situation', placeholder: '...', rows: 4 }, { label: 'Persona 2: the same', placeholder: '...', rows: 4 }, { label: 'For which decision would the two want different things?', placeholder: '...', rows: 4 }, { label: 'What is it based on, and what\'s assumed?', placeholder: '...', rows: 4 }],
    checklist: ['Each line could change a decision', 'There\'s no cliché about age, sex or origin', 'The source is given'],
    model: `<p><b>1. Vito, "in and out".</b> "If the bench is taken, I'm gone." <i>Goal:</i> done in 40 minutes. <i>Today:</i> comes at 6:30. <i>In the way:</i> taken equipment. <i>Situation:</i> before work, headphones on.</p>
<p><b>2. Rosa, "starting again".</b> "I don't want to ask what this thing is for." <i>Goal:</i> to move without pain. <i>Today:</i> only uses the bicycle. <i>In the way:</i> doesn't know the machines. <i>Situation:</i> alone, in the afternoon.</p>
<p><b>Different:</b> a sign on each machine. Rosa needs it, Vito finds it superfluous. Small and in a fixed place, it suits both.</p>
<p><b>Based on:</b> talks with 3 and 2 members. Assumed: that Rosa's group is large.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
