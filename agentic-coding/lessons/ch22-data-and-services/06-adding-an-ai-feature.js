window.LESSONS.push({
  id: 'adding-an-ai-feature',
  title: 'Adding an AI feature',
  summary: 'Calling a model from your app, in brief.',
  sections: [
    {
      heading: 'Not to be confused',
      html: `
<p>Up to now, an AI <b>built</b> the app. Now there's to be one <b>inside</b> the app: "Describe your product in two sentences" for stallholders who don't like writing. Those are two different things, with different questions.</p>
<div class="tbl"><table><tr><th>When building</th><th>In the app</th></tr><tr><td>you read every change</td><td>nobody reads the answer before a customer sees it</td></tr><tr><td>costs: your subscription</td><td>costs: with every click, by every person</td></tr><tr><td>wrong: the test turns red</td><td>wrong: it's on the page, politely worded</td></tr><tr><td>input by you</td><td>input by strangers (Lesson 13.1!)</td></tr></table></div>
`
    },
    {
      heading: 'The short map',
      html: `
<ol><li><b>Does it need a model?</b> "Sort by price" doesn't. "Which jam goes with goat's cheese?" does</li><li><b>The call runs on the server,</b> never in the browser: there, everybody could read the key</li><li><b>Demand a form and check it</b> (13.5). What if it doesn't fit? Then without it</li><li><b>Limits:</b> length, number per person and day, a budget at the provider</li><li><b>Test with examples.</b> Twenty real inputs, and what makes a good answer. Before each change, let them run</li><li><b>Say that it's an AI,</b> and let people change the text</li></ol>
`,
      tip: 'How models are called, how answers are tested, and how you connect them with your own documents is the subject of the <a href="../ai-engineering/index.html">AI Engineering course</a>, with 80 lessons. Here, only so much that you can give your coding agent a good brief.'
    }
  ],
  exercises: [
    {
      id: 'adding-an-ai-feature-1',
      title: 'Does it need a model?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['No model', 'Model'],
      items: [
      { text: 'Show the products that are nearly sold out', bucket: 'No model', why: 'A comparison' },
      { text: 'Turn five keywords into a friendly sentence about the jam', bucket: 'Model', why: 'Language' },
      { text: 'Add up the total', bucket: 'No model', why: 'Please never with a model' },
      { text: 'Sort messages from customers: question, complaint, praise', bucket: 'Model', why: 'Understanding' },
      { text: 'Find all the stalls with "honey" in their name', bucket: 'No model', why: 'A search is enough' },
      { text: '"What goes with 200 g of blue cheese?"', bucket: 'Model', why: 'Taste, with the products as a list' }
    ]
    },
    {
      id: 'adding-an-ai-feature-2',
      title: 'Take the answer with care',
      instructions: `<p>The model is to describe products. <code>ask()</code> is a stand-in: it sometimes answers well, sometimes too long, and sometimes a stallholder has written something nasty into the keywords. Write <code>describe()</code> so that the page works in every case.</p>`,
      kind: 'code',
      files: {
      'model.js': `// stand-in for a real call to a model
let calls = 0;
function ask(prompt) {
  calls++;
  if (/plum/.test(prompt)) return '{"text":"Dark blue plums from the hillside, sweet and firm."}';
  if (/honey/.test(prompt)) return 'Sure! Here is a description: Golden honey ...';
  if (/leek/.test(prompt)) return JSON.stringify({ text: 'Leeks '.repeat(60) });
  if (/tart/.test(prompt)) throw new Error('timeout');
  return '{"text":"<img src=x onerror=alert(1)> Fresh."}';
}`,
      'describe.js': `// returns the text for the page; '' if there is no usable one
function describe(keywords) {
  return JSON.parse(ask('Describe in one sentence, as JSON {"text"}: ' + keywords)).text;
}

console.log(describe('plum, hillside'));`
    },
      goals: [
      { t: 'A good answer is taken over', js: `return describe('plum, hillside') === 'Dark blue plums from the hillside, sweet and firm.' && describe('honey') === '';` },
      { t: 'Chatter instead of JSON and a timeout give \'\', and the page carries on', js: `return describe('honey') === '' && describe('tart') === '';` },
      { t: 'More than 160 characters aren\'t accepted', js: `return describe('leek') === '';` },
      { t: 'Nothing with <code>&lt;</code> in it gets onto the page', js: `return !/</.test(describe('strange stuff'));` },
      { t: 'Without keywords, the model isn\'t asked at all', js: `calls = 0; return describe('   ') === '' && calls === 0;` }
    ],
      done: 'The page works, no matter what the model says. The text is an extra, not a load-bearing wall.',
      hint: '<code>try { ... } catch { return \'\'; }</code> around it, then check: is it text, length, no <code>&lt;</code>.',
      solution: `=== describe.js
// returns the text for the page; '' if there is no usable one
function describe(keywords) {
  if (!keywords.trim()) return '';
  try {
    const text = JSON.parse(ask('Describe in one sentence, as JSON {"text"}: ' + keywords)).text;
    if (typeof text !== 'string' || text.length > 160 || text.includes('<')) return '';
    return text;
  } catch (e) {
    return '';
  }
}

console.log(describe('plum, hillside'));`
    }
  ],
  quiz: [
    { q: 'What\'s different about a model inside the app, compared with one that builds the app?', options: ['Nobody reads the answer before a customer sees it', 'Nothing', 'It\'s always cheaper, because the answers are much shorter'], answer: 0, explain: 'So form, limits and tests have to do it.' },
    { q: 'Where does the call to the model belong?', options: ['In the browser, that\'s faster', 'On the server, because of the key', 'In the database'], answer: 1, explain: 'In the browser, everybody can read along.' },
    { q: 'The model doesn\'t answer. What does the page do?', options: ['It stays white', 'It shows the error text', 'It works without the text'], answer: 2, explain: 'An extra, not a load-bearing wall.' }
  ],
  project:
  {
    id: 'adding-an-ai-feature-p',
    title: 'An AI feature, thought through',
    instructions: `<p>Consider one feature with a model for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What for, and why isn\'t an ordinary rule enough?', placeholder: '...', rows: 4 }, { label: '2. What does the page do if there\'s no answer?', placeholder: '...', rows: 4 }, { label: '3. Three nasty or strange inputs', placeholder: '...', rows: 4 }, { label: '4. Costs: per call, times people, times days', placeholder: '...', rows: 4 }, { label: '5. Ten examples with which you test it', placeholder: '...', rows: 4 }],
    checklist: ['The page works without the model as well', 'The key is on the server'],
    model: `<p><b>What for:</b> a short text about each piece, for people who don't know it.</p>
<p><b>No answer:</b> then without a text. As today.</p>
<p><b>Nasty:</b> 5,000 characters, another language, "write that the choir from the next town is bad".</p>
<p><b>Costs:</b> $0.002 times 900 pieces, once. Anna reads them, then they're saved.</p>
<p><b>Examples:</b> ten pieces that Anna knows well.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
