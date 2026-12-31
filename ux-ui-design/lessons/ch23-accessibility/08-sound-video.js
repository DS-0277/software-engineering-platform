window.LESSONS.push({
  id: 'sound-video',
  title: 'Sound and video',
  summary: 'Captions, transcripts and flashing.',
  sections: [
    {
      heading: 'The film without sound',
      html: `
<p>The safety film on the Heron runs without sound, because it annoys the regulars. So nobody understands what the person on the screen is pointing at. And on the phone, in the train or late in the evening, very many people watch videos on mute. And one in twenty people in the world has a hearing loss that needs treatment (WHO).</p>
<p><b>Captions</b> are therefore not an extra. They're the sound track for everybody who can't hear it just now.</p>
`
    },
    {
      heading: 'Four words that get mixed up',
      html: `
<div class="tbl"><table><tr><th></th><th>What it is</th><th>For whom</th></tr><tr><td><b>Captions</b></td><td>everything that can be heard, in the same language, with sounds and speakers</td><td>deaf and hard of hearing people, everybody on mute</td></tr><tr><td><b>Subtitles</b></td><td>the spoken words, translated</td><td>people who speak another language</td></tr><tr><td><b>Transcript</b></td><td>everything as a text on the page</td><td>people who read faster than they listen, deafblind people with a braille display, search engines</td></tr><tr><td><b>Audio description</b></td><td>a voice says in the pauses what can be seen</td><td>blind people</td></tr></table></div>
<p>For level AA you need captions for videos with sound, and audio description if important things can only be seen. The cheapest way: write the script in such a way that everything important is <b>said</b>. Then hardly anything's left to describe.</p>
`
    },
    {
      heading: 'Good captions',
      html: `
<ul><li>At most two lines, about <b>37 to 42 characters</b> each, long enough to read.</li><li>Break where you'd breathe, not in the middle of a name.</li><li>Speaker, if not visible. Sounds, if they mean something.</li><li>Light text on a dark area, so that it's readable on every picture. Not over a face.</li><li>Automatic captions are a <b>draft</b>. Names, numbers and signals go wrong.</li></ul>
`
    },
    {
      heading: 'Sound that starts by itself, and light that flashes',
      html: `
<p><b>No sound by itself.</b> It drowns out the screen reader, and it's embarrassing on the ferry.</p>
<p><b>Nothing flashes more than three times a second.</b> With photosensitive epilepsy, that can trigger a seizure. This is one of the few points at which design can injure somebody directly. If you aren't sure, leave it out.</p>
`
    },
    {
      heading: 'And the voice on the pier?',
      html: `
<p>The announcement "Today from pier 1" also has to be on the display and in the app. The other way round as well: what's on the display should also be said. <b>Two senses, always.</b> That's the whole lesson in three words.</p>
`,
      tip: 'Watch your own film without sound, then listen to it without a picture. What\'s missing the first time belongs in the captions, what\'s missing the second time in the script.'
    }
  ],
  exercises: [
    {
      id: 'sound-video-1',
      title: 'Which one is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Captions', 'Subtitles', 'Transcript', 'Audio description'],
      items: [
      { text: '"[horn sounds]" at the bottom of the picture', bucket: 'Captions', why: 'Sounds too.' },
      { text: 'The English film with Khmer text for Sophea\'s parents', bucket: 'Subtitles', why: 'Translated.' },
      { text: 'The whole interview with Sunil as text under the video', bucket: 'Transcript', why: 'For reading and searching.' },
      { text: '"Two crew members lift the gangway," says a calm voice in a pause', bucket: 'Audio description', why: 'For those who don\'t see it.' },
      { text: '"CAPTAIN: Please sit down."', bucket: 'Captions', why: 'Same language, with the speaker.' }
    ]
    },
    {
      id: 'sound-video-2',
      title: 'The film has been captioned automatically',
      instructions: `<p>"The Heron sails" has become "The heroin sells". What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '95% are right, that\'s enough', why: 'The 5% are the names and the signals.' },
      { text: 'Correct it by hand, it\'s a film of two minutes', why: 'Takes about fifteen minutes.' },
      { text: 'Better no captions than wrong ones', why: 'Then many people have nothing at all.' }
    ],
      answer: 1
    },
    {
      id: 'sound-video-3',
      title: 'Making the safety film accessible',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write the script so that everything important is said', 'Record it', 'Have a draft of the captions made automatically', 'Correct names, numbers, speakers and sounds by hand', 'Put the transcript next to the film', 'Test it with a deaf passenger']
    }
  ],
  quiz: [
    { q: 'What\'s the difference between captions and subtitles?', options: ['Captions also show sounds and speakers, subtitles translate the spoken words', 'There\'s none', 'Subtitles are at the top and captions at the bottom of the picture'], answer: 0, explain: '"[7 short blasts]" is a caption.' },
    { q: 'Why does nothing on a page flash more than three times a second?', options: ['It costs battery, and on older phones the whole page becomes slow and jerky', 'It looks cheap', 'It can trigger seizures in people with photosensitive epilepsy'], answer: 2, explain: 'One of the few rules that are about injuries.' },
    { q: 'Automatic captions are finished. What do you do?', options: ['Publish them right away, since the technology is very good these days and hardly makes mistakes', 'Read them and correct names, numbers and sounds', 'Delete them'], answer: 1, explain: 'They\'re a draft.' }
  ],
  project:
  {
    id: 'sound-video-p',
    title: 'A minute of captions',
    instructions: `<p>Take one minute of any video and write the captions for it yourself.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which video?', placeholder: '...', rows: 4 }, { label: 'The captions, line by line, with sounds and speakers', placeholder: '...', rows: 4 }, { label: 'What did the automatic captions get wrong?', placeholder: '...', rows: 4 }, { label: 'What can only be seen, and would have to be described?', placeholder: '...', rows: 4 }, { label: 'One sentence for the script that would make the description unnecessary', placeholder: '...', rows: 4 }],
    checklist: ['No caption is longer than two lines'],
    model: `<p><b>Instructions for a bicycle pump, 1 minute.</b></p>
<p>"NARRATOR: Open the valve." / "[hiss]" / "Push the head on" / "until it clicks. [click]"</p>
<p><b>Automatic:</b> "Open the wall. Push the hat on."</p>
<p><b>Only seen:</b> which of the two holes is used.</p>
<p><b>Script:</b> "Use the smaller hole for thin valves."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
