window.LESSONS.push({
  id: 'photos',
  title: 'Photos and illustrations',
  summary: 'A purpose, rights, and AI pictures.',
  sections: [
    {
      heading: 'The laughing woman with a headset',
      html: `
<p>On the old "Contact" page, a model with a headset laughs. Everybody knows this person: from the dentist, from the insurance company, from the tax office. Bea, who really sits at window 1, has never laughed like that.</p>
<p>In eye tracking studies, people <b>skip</b> such decorative pictures. They look closely at pictures that <b>tell them something</b>: the real ferry, the real pier, the real bicycle deck.</p>
`
    },
    {
      heading: 'What\'s this picture for?',
      html: `
<div class="tbl"><table><tr><th>Purpose</th><th>Example</th></tr><tr><td><b>Showing</b></td><td>"This is the entrance for wheelchairs"</td></tr><tr><td><b>Helping people decide</b></td><td>Alder, Rowan or Tern? Three real beaches</td></tr><tr><td><b>Explaining</b></td><td>A drawing: how the bicycles are lined up</td></tr><tr><td><b>A mood</b></td><td>One large picture on the start page, no more</td></tr><tr><td>None</td><td>Leave it out. It costs loading time, space and attention</td></tr></table></div>
`
    },
    {
      heading: 'Photo or drawing?',
      html: `
<p><b>Photo:</b> when it's about truth. That's what it looks like. <b>Drawing:</b> when it's about understanding, when it has to be simplified, or when photos would show the wrong thing (the wrong season, the wrong ferry). Illustrations belong to one family, too: same line, same colours, same proportions.</p>
`
    },
    {
      heading: 'Rights',
      html: `
<p>A picture on the internet <b>belongs to somebody</b>, even without a ©. You need:</p>
<ul><li><b>A licence:</b> bought, or free with conditions (some require you to name the author).</li><li><b>The consent of the people</b> in it, if they're recognisable. For children: that of the parents.</li><li><b>A list:</b> picture, source, licence, date. One day somebody will ask.</li></ul>
`
    },
    {
      heading: 'Pictures from an AI',
      html: `
<p>Generated pictures are quick and cheap. Four questions before you use one:</p>
<ol><li><b>Does it pretend to be true?</b> A generated beach on the "Tern" page is a lie. Marek will notice when standing there.</li><li><b>May you use it?</b> The terms of the tool and the rights differ. In many countries, a purely generated picture isn't protected by copyright, so others may copy it.</li><li><b>Does it have to be marked?</b> In the EU, certain realistic generated pictures (deepfakes) must be marked as such under the AI Act (checked in December 2026; when in doubt, ask).</li><li><b>Is it a cliché?</b> Models like to repeat what they've seen: nurses are women, bosses are men. Look closely.</li></ol>
<p>Good uses: mood boards, drafts, abstract backgrounds.</p>
`,
      tip: 'One afternoon on the pier with a phone, in good light, brings you 50 real pictures. That\'s more than any picture agency has of Saltmere.'
    }
  ],
  exercises: [
    {
      id: 'photos-1',
      title: 'Allowed like this?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Not like this', 'All right'],
      items: [
      { text: 'Copying a photo of Tern from somebody\'s holiday blog, with "Source: internet"', bucket: 'Not like this', why: 'Ask first, or don\'t use it.' },
      { text: 'A photo you took yourself of the empty ferry', bucket: 'All right', why: 'Yours, and nobody recognisable in it.' },
      { text: 'A generated picture as "Our café on Tern"', bucket: 'Not like this', why: 'Pretends something that doesn\'t exist.' },
      { text: 'A free picture under a licence that asks for the name, with the name under it', bucket: 'All right', why: 'Condition fulfilled.' },
      { text: 'A large photo of children on board without asking the parents', bucket: 'Not like this', why: 'Consent is needed.' },
      { text: 'Generated pictures on the internal mood board, marked as such', bucket: 'All right', why: 'For the direction, not as a fact.' }
    ]
    },
    {
      id: 'photos-2',
      title: 'The start page takes 9 seconds to load',
      instructions: `<p>There's a photo with 6 megabytes on it. What do you suggest first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The right size and a modern format, then it\'s perhaps 150 KB', why: 'A phone doesn\'t need 6,000 pixels.' },
      { text: 'Put a loading animation in front of it', why: 'Then people wait beautifully.' },
      { text: 'Delete the photo, pictures are always bad', why: 'It does show the islands well.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which pictures do people actually look at?', options: ['Beautiful models', 'Those that tell them something', 'Those that are placed at the very top of the page and move a little'], answer: 1, explain: 'Decoration gets skipped.' },
    { q: 'You find a perfect photo on the internet, without a ©. May you use it?', options: ['Yes, without a © it\'s free', 'Yes, as long as you\'re only using a part of it', 'Not without permission or a licence'], answer: 2, explain: 'It belongs to somebody anyway.' },
    { q: 'What\'s wrong with a generated photo of the beach on Tern?', options: ['It shows something that doesn\'t exist', 'It\'s too sharp', 'That it has been made without the help of a professional photographer'], answer: 0, explain: 'People make their plans because of it.' }
  ],
  project:
  {
    id: 'photos-p',
    title: 'Picture list',
    instructions: `<p>Plan the pictures for three pages of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Page 1 to 3: which picture, what purpose?', placeholder: '...', rows: 4 }, { label: 'Where do you deliberately have none?', placeholder: '...', rows: 4 }, { label: 'Photo or drawing, and why?', placeholder: '...', rows: 4 }, { label: 'Source, rights, consent', placeholder: '...', rows: 4 }, { label: 'The alternative text for each in one sentence', placeholder: '...', rows: 4 }],
    checklist: ['Every picture has a purpose', 'I know who each picture belongs to'],
    model: `<p><b>Which bin?</b> Three drawings of the bins with what goes in. Purpose: explaining.</p>
<p><b>The house:</b> a photo of the yard with the place where the bins stand. Purpose: showing.</p>
<p><b>Reminder "It's your turn":</b> none. It should be read in a second.</p>
<p><b>Rights:</b> photo by me, no people in it. Drawings by me.</p>
<p><b>Alt text:</b> "The three bins stand in the yard to the left of the bicycle rack."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
