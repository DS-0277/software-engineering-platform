window.LESSONS.push({
  id: 'scripts-in-skills',
  title: 'Scripts inside skills',
  summary: 'Leaving exact work to code.',
  sections: [
    {
      heading: 'Let calculating machines calculate',
      html: `
<p>"Make each photo exactly 800 pixels wide and smaller than 300 KB, with the name in small letters." A model can describe that and write a new command for it each time, slightly different each time. Or there's a script in the skill's folder that does it. The same every time, in half a second, for no tokens.</p>
<p>The rule: <b>what's exact is done by code. What needs judgement is done by the model.</b></p>
<div class="tbl"><table><tr><th>Model</th><th>Script</th></tr><tr><td>Which photo shows the stall best?</td><td>Cut it to 800 pixels</td></tr><tr><td>Write a friendly sentence about Greta</td><td>Check that the name is free</td></tr><tr><td>Which of the seven steps doesn't apply here?</td><td>Add up the order list</td></tr></table></div>
`
    },
    {
      heading: 'The script talks to the agent',
      html: `
<p>It's called by an agent, so everything from Lesson 9.7 applies: short output, clear errors, a sentence about what to do. <code>photo.jpg is 4.1 MB. Made smaller: 212 KB, saved as public/greta.jpg</code>.</p>
<p>And the best thing about it: a script can be <b>tested</b>. A paragraph in a skill can't.</p>
`
    }
  ],
  exercises: [
    {
      id: 'scripts-in-skills-1',
      title: 'The script for the photo\'s name',
      instructions: `<p>In the skill, it says: "Give the photo a tidy file name." Ten runs brought six different names. Make a script out of it.</p>`,
      kind: 'code',
      files: {
      'photo-name.js': `// 'Greta & Söhne: Fish!.JPG' becomes 'greta-soehne-fish.jpg'
function photoName(original) {
  return original;
}

console.log(photoName('Greta & Söhne: Fish!.JPG'));`
    },
      goals: [
      { t: 'Small letters, words joined by single hyphens', js: `return photoName('Hill Cheese.jpg') === 'hill-cheese.jpg' && photoName('Honey  &  Jam.jpg') === 'honey-jam.jpg';` },
      { t: 'ä, ö, ü and ß are written out', js: `return photoName('Käse Süß.png') === 'kaese-suess.png';` },
      { t: 'No hyphens at the beginning or end, and the ending is small as well', js: `return photoName('Greta & Söhne: Fish!.JPG') === 'greta-soehne-fish.jpg';` },
      { t: 'A name without any letters is refused, with a sentence that helps', js: `return throws(() => photoName('!!!.jpg')) && (() => { try { photoName('!!!.jpg'); } catch (e) { return e.message.length > 15; } })();` }
    ],
      hint: 'First separate the ending. Then small letters, <code>replaceAll</code> for the umlauts, <code>/[^a-z0-9]+/g</code> becomes <code>-</code>, and trim the hyphens at the edges.',
      solution: `=== photo-name.js
// 'Greta & Söhne: Fish!.JPG' becomes 'greta-soehne-fish.jpg'
function photoName(original) {
  const lower = original.toLowerCase();
  const dot = lower.lastIndexOf('.');
  const letters = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };
  const name = lower.slice(0, dot).replace(/[äöüß]/g, (c) => letters[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!name) throw new Error(\`"\${original}" has no letters. Name the photo after the stall.\`);
  return name + lower.slice(dot);
}

console.log(photoName('Greta & Söhne: Fish!.JPG'));`
    }
  ],
  quiz: [
    { q: 'What belongs in a script instead of in prose?', options: ['What has to come out the same every time', 'What\'s important', 'What needs taste, for example texts and colours'], answer: 0, explain: 'Exact work for code, judgement for the model.' },
    { q: 'What\'s an advantage that prose can never have?', options: ['It\'s shorter', 'You can test it', 'It can be read'], answer: 1, explain: 'Half a second, no tokens, always the same.' },
    { q: 'How should the script report an error?', options: ['With a number, which the agent then looks up', 'Not at all', 'With a sentence that says what to do'], answer: 2, explain: 'An agent is reading it.' }
  ],
  project:
  {
    id: 'scripts-in-skills-p',
    title: 'Separate them',
    instructions: `<p>Go through your skill, and separate what's exact from what needs judgement.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Steps that always have to give the same result', placeholder: '...', rows: 4 }, { label: '2. Steps that need judgement', placeholder: '...', rows: 4 }, { label: '3. The script that you\'re going to write first: input, output, error', placeholder: '...', rows: 4 }, { label: '4. How do you test it?', placeholder: '...', rows: 4 }],
    checklist: ['The skill has become shorter as a result', 'The script has at least one test'],
    model: `<p><b>Exact:</b> poster to 1,200 pixels, date into the right format, entry into concerts.json.</p>
<p><b>Judgement:</b> the two sentences of announcement.</p>
<p><b>First:</b> poster.js. Input: a file. Output: "poster-2027-03.jpg, 340 KB". Error: "Under 1,200 pixels. Please ask for a larger one".</p>
<p><b>Test:</b> a small and a large picture.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
