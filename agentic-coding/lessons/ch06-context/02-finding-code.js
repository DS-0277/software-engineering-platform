window.LESSONS.push({
  id: 'finding-code',
  title: 'How it finds code',
  summary: 'Searching, reading and code intelligence.',
  sections: [
    {
      heading: 'Like you in a strange kitchen',
      html: `
<p>Where's the salt? You open the cupboard where you'd put it. If it isn't there, the next one. Agents do the same: they guess a word, search for it with <code>grep</code> or <code>rg</code>, look at the hits, open the best file, and learn new words from it.</p>
<p>They usually don't read the whole project. They can't, and it would only be in the way.</p>
<div class="tbl"><table><tr><th>Way</th><th>How</th><th>Good at</th><th>Weak at</th></tr><tr><td>Text search</td><td>finds letters</td><td>exact names, messages</td><td>words that mean the same: "closed" and "deadline"</td></tr><tr><td>Reading</td><td>opens a file</td><td>understanding connections</td><td>costs space</td></tr><tr><td>Code intelligence</td><td>knows definitions and uses</td><td>"Who calls this function?"</td><td>needs a language server that's set up</td></tr><tr><td>Search by meaning</td><td>similar meaning, with an index</td><td>large, foreign projects</td><td>the index goes out of date</td></tr></table></div>
`
    },
    {
      heading: 'How you can help',
      html: `
<ul><li><b>Name the words that are in the code.</b> Not "the deadline thing" but <code>closed</code></li><li><b>Name the file, if you know it.</b> That saves ten steps</li><li><b>Use the same words everywhere.</b> If it's called "stall" on the page, "vendor" in the code and "seller" in the table, then every search finds only a third (Lesson 6.7)</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'finding-code-1',
      title: 'Where does the money go?',
      instructions: `<p>Prices are wrong after midnight, says Mara. You don't know the place. Give the agent words that it can find something with.</p>`,
      kind: 'agent',
      task: '<p>Mara: "After midnight the page shows yesterday\'s specials." In the code, these specials are called <code>offer</code>. A colleague remembers that. You want to know where it\'s decided which offer is valid. <b>Nothing is to be changed yet.</b></p>',
files: { 'src/offers.js': 'const cache = {};\n\nexport function offerFor(stall, day) {\n  if (!cache[stall]) cache[stall] = loadOffer(stall, day);\n  return cache[stall];\n}\n\nfunction loadOffer(stall, day) {\n  return { stall, day, percent: 10 };\n}', 'src/pages/start.js': 'import { offerFor } from \'../offers.js\';\nexport const banner = (stall, day) => offerFor(stall, day).percent + \'% off today\';', 'src/special-days.js': '// public holidays\nexport const specialDays = [\'2027-01-01\'];' },
facts: [{ id: 'q', t: 'The question', say: 'After midnight the page still shows yesterday\'s specials. Find out why, but change nothing.', need: [['special', 'offer', 'yesterday', 'midnight']] }, { id: 'word', t: 'The word in the code', say: 'In the code, the specials are called "offer".', need: [['offer']] }],
extra: ['Fix the prices.', 'Search everything thoroughly.'],
run: function (b) {
  if (b.has('word')) return [['find', 'offer', '2 files'], ['read', 'src/offers.js'], ['mark', 'found'], ['say', 'It\'s decided in <code>offerFor</code> in <code>src/offers.js</code>. The offer is kept in <code>cache</code>, <b>under the name of the stall only, without the day</b>. So yesterday\'s stays there until the server is restarted. I haven\'t changed anything.']];
  if (b.has('q')) return [['find', 'special', '1 file'], ['read', 'src/special-days.js'], ['find', 'midnight', 'no matches'], ['say', 'I found <code>special-days.js</code>, with the public holidays. Could it be to do with 1 January? I\'m not sure.<p>(Its search word led it to the wrong cupboard. Do you know the right word?)</p>']];
  return [['say', 'What are you looking for? A word from the code helps me most.']];
},
      goals: [
      { t: 'The agent has found the real place', f: function (s, h) { return (h.mark('found')); } },
      { t: 'Nothing has been changed', f: function (s, h) { return (h.mark('found') && h.changed.length === 0); } }
    ],
      ask: [
      { q: 'Why does yesterday\'s offer stay?', options: [['Because it\'s kept under the stall\'s name only, without the day', 'Right. The day is missing in the key of the cache.'], ['Because the clock on the server is wrong', 'Nothing points to that.'], ['Because of the public holiday on 1 January', 'That was the wrong cupboard.']], answer: 0 }
    ],
      hint: 'Say what the thing is called in the code.',
      solution: `> After midnight the page still shows yesterday's specials. In the code, the specials are called "offer". Find out why, but change nothing.`
    }
  ],
  quiz: [
    { q: 'How does an agent usually look for a place in the code?', options: ['It reads the whole project from the first file to the last, and then remembers it', 'It searches for words, opens the best hits and learns new words from them', 'It asks the maker of the model'], answer: 1, explain: 'That\'s why a good search word from you is worth so much.' },
    { q: '"Who calls this function?" What answers that most reliably?', options: ['A search for a similar word', 'A question to the model, which has read the project and remembers every use of each function', 'Code intelligence, that is a language server that knows definitions and uses'], answer: 2, explain: 'Text search also finds comments and namesakes.' },
    { q: 'Why the same word for the same thing everywhere?', options: ['Then a single search finds everything', 'It saves letters', 'So that it looks good in the list'], answer: 0, explain: 'Stall, vendor and seller are three searches.' }
  ],
  project:
  {
    id: 'finding-code-p',
    title: 'A small dictionary',
    instructions: `<p>In every project, some things are called one thing by people and another in the code. Write the dictionary.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Five words that people use, and what they\'re called in the code', placeholder: '...', rows: 4 }, { label: '2. One thing with two or three names in the code', placeholder: '...', rows: 4 }, { label: '3. Which name should win?', placeholder: '...', rows: 4 }, { label: '4. Where will this dictionary go, so that agents find it?', placeholder: '...', rows: 4 }],
    checklist: ['I looked in the code, not only in my memory', 'The list is short enough for the project\'s instructions'],
    model: `<p><b>Words:</b> song: <code>piece</code>. Rehearsal: <code>session</code> (!). Member: <code>user</code>. Concert: <code>event</code>. Voice: <code>part</code>.</p>
<p><b>Two names:</b> <code>session</code> is a rehearsal and also the login.</p>
<p><b>Wins:</b> rehearsal is to be called <code>rehearsal</code>. That's next week's job.</p>
<p><b>Place:</b> AGENTS.md, five lines.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
