window.LESSONS.push({
  id: 'voice-tone',
  title: 'Voice and tone',
  summary: 'One character, different moments.',
  sections: [
    {
      heading: 'Always the same person, not always the same mood',
      html: `
<p>Bea has <b>one</b> way of speaking: calm, friendly, direct. When someone buys a ticket for their honeymoon, Bea congratulates them. When somebody's just missed the last ferry, Bea doesn't say "Oopsie!".</p>
<p>That's the difference:</p>
<ul><li>The <b>voice</b> is the character. It stays the same everywhere.</li><li>The <b>tone</b> is the mood. It adapts to what the person is going through.</li></ul>
`
    },
    {
      heading: 'Defining a voice',
      html: `
<p>Three or four qualities are enough, each with a <b>limit</b>:</p>
<div class="tbl"><table><tr><th>We are ...</th><th>but not ...</th><th>Example</th></tr><tr><td><b>calm</b></td><td>indifferent</td><td>"The 10:15 isn't sailing. The 12:45 is."</td></tr><tr><td><b>direct</b></td><td>brusque</td><td>"Please be at the pier 10 minutes before."</td></tr><tr><td><b>warm</b></td><td>chummy</td><td>"Have a good trip" and not "Ahoy, sailor!"</td></tr><tr><td><b>from here</b></td><td>complicated</td><td>"Rowan" and not "Destination 2"</td></tr></table></div>
<p>Without the second column, everybody writes what they want. With it, five people can write and it sounds like one.</p>
`
    },
    {
      heading: 'How do I find the right tone?',
      html: `
<p>Ask: <b>What has just happened to the person, and what's at stake?</b> The more goes wrong, the calmer, shorter and more concrete. Humour only when all is well, and even then sparingly: a joke that you read every day becomes a mosquito.</p>
<p>And never joke about: money, health, fear, guilt, a person's name.</p>
`,
      tip: 'Read the text aloud to somebody who\'s just had bad news. Would you be ashamed? Then change it.'
    }
  ],
  exercises: [
    {
      id: 'voice-tone-1',
      title: 'One voice, two moments',
      instructions: `<p>Write as Lantern Ferries: calm, direct, warm. Once in joy, once in trouble.</p>`,
      kind: 'doc',
      title: 'Voice and tone',
facts: '<ul><li>Voice: calm but not indifferent, direct but not brusque, warm but not chummy</li><li>Moment 1: Marek has bought tickets for Saturday, 10:15 to Tern</li><li>Moment 2: Leila has missed the last ferry to Alder at 22:15. The next leaves at 06:10. The harbour café is open until midnight, the night bus goes to the hospital, room for the night: 555 0142</li></ul>',
parts: [
  { id: 'joy', label: 'Moment 1: bought', rows: 2, need: [[['10:15', 'saturday', 'tern'], 'When or where to'], [{ max: 25 }, 'At most 25 words'], [{ not: ['ahoy', 'woohoo', '!!'] }, 'Warm, not chummy']] },
  { id: 'bad', label: 'Moment 2: missed', rows: 3, need: [[['06:10', '6:10'], 'The next ferry'], [['café', 'cafe', 'bus', 'room', '555'], 'Something that helps now'], [{ not: ['unfortunately you', 'oops', '!', 'should have', 'too late'] }, 'No blame, no joke, no exclamation mark']] }
],
check: ['Both could have been said by the same person'],
      solution: `joy: Your tickets are ready. See you on Saturday at 10:15. Have a lovely day on Tern!
bad: The last ferry to Alder has left. The next one is at 06:10. If you need a room for the night, call 555 0142. The harbour café is open until midnight.`
    },
    {
      id: 'voice-tone-2',
      title: '"Ahoy, sailor!"',
      instructions: `<p>Priya would like to have "Ahoy, sailor!" at the start of every message. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Great, it\'s memorable', why: 'Also in "Ahoy, sailor! Your ferry is cancelled"?' },
      { text: '"Let\'s test it on five messages, among them the cancellation and the declined card."', why: 'Then Priya hears it too.' },
      { text: 'Humour is forbidden', why: 'It isn\'t. It just needs the right moment.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s the difference between voice and tone?', options: ['Voice is spoken, tone is written', 'The voice stays, the tone adapts to the moment', 'There\'s none, the two words are used for the same thing in every guide'], answer: 1, explain: 'One character, different moods.' },
    { q: 'Why does each quality need a "but not"?', options: ['So that the table looks complete', 'Because clients like to see limits', 'So that several people understand the same thing by it'], answer: 2, explain: '"Warm" can mean anything from "Have a good trip" to "Ahoy".' },
    { q: 'When is humour out of place?', options: ['When something has gone wrong for somebody', 'In the morning', 'Whenever the text will be read by more than one person'], answer: 0, explain: 'The more is at stake, the calmer.' }
  ],
  project:
  {
    id: 'voice-tone-p',
    title: 'A voice in a table',
    instructions: `<p>Describe the voice of something you know: a café, a club, yourself in messages.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Whose voice?', placeholder: '...', rows: 4 }, { label: 'Three qualities, each with "but not ..."', placeholder: '...', rows: 4 }, { label: 'An example of each', placeholder: '...', rows: 4 }, { label: 'The same voice in joy and in trouble', placeholder: '...', rows: 4 }],
    checklist: ['A stranger could write in this voice with my table'],
    model: `<p><b>The bakery on the corner.</b> Cheerful but not loud. Quick but not impatient. Proud but not boastful.</p>
<p>"Morning! The rolls are still warm." "What else?" "We've been using this sourdough since 1984."</p>
<p><b>Joy:</b> "A birthday? Then one with a candle." <b>Trouble:</b> "The rye bread's sold out. Shall I put one aside for you tomorrow?"</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
