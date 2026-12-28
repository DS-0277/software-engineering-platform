(function () {
  window.LESSONS.push({
    id: 'law-library',
    title: 'Project: A Private Law Library',
    summary: 'The first half of a hands-on project: turn plain law files on your own computer into a library an assistant can search. Split laws by article, keep every version with its dates so amended and repealed articles never leak into today\'s answer, and search by meaning, exact words and article number.',
    sections: [
      {
        heading: 'What you will build',
        html: `
          <p>A small legal aid office answers questions about homes, jobs and shopping. Its staff want to type a question, get the <b>right article</b> from their own copy of the law, and read a plain explanation that points to it. Nothing should be looked up on the web, and client questions should not leave the office.</p>
          <p>You will build that assistant over two lessons:</p>
          <ul>
            <li><b>This lesson: the library.</b> Read the law files, split them, keep track of versions, and search them.</li>
            <li><b>Lesson 6.8: the assistant.</b> Give the articles to a model, have it explain them, check every quote, and run the whole thing on your own computer.</li>
          </ul>
          <table class="tbl">
            <tr><th>The brief</th><th></th></tr>
            <tr><td><b>Sources</b></td><td>Three Acts, as text files in a folder: tenancies, employment and consumer protection.</td></tr>
            <tr><td><b>Must</b></td><td>Name the article behind every statement, and use the version in force on the date that matters.</td></tr>
            <tr><td><b>Must never</b></td><td>Quote a repealed article as current law, invent an article, or answer from general knowledge.</td></tr>
            <tr><td><b>When unsure</b></td><td>Say the library does not cover it, and pass the question to a person.</td></tr>
          </table>
          <p>The country, <b>Elmara</b>, and all its laws are invented for this course. The method is what carries over to real law, a company handbook, building rules or medical guidelines.</p>`,
        tip: 'This is a programming project, not legal advice. Real legal questions need a qualified person who knows the law of that country.'
      },
      {
        heading: 'Why a lawyer cannot just ask the model',
        html: `
          <p>Law is one of the hardest places to rely on a model's memory. An answer needs the exact wording, from the right country, as it stood on the right day.</p>
          <ul>
            <li><b>Invented sources.</b> In the 2023 New York case <i>Mata v. Avianca</i>, lawyers filed a brief with court decisions that ChatGPT had made up. They and their firm were fined $5,000.</li>
            <li><b>RAG helps, and is not a cure.</b> A 2024 Stanford study tested commercial legal research tools built on retrieval. They made fewer mistakes than a general chatbot, yet still gave wrong or badly sourced answers in more than one in six test questions.</li>
          </ul>
          <p>The study also separates two kinds of failure: the law is stated wrongly, or it is stated correctly but the source cited does not support it. That second kind is easy to miss, because the answer looks well sourced. It is why this project checks each quote in code, and why a person still reads the article.</p>`
      },
      {
        heading: 'Split the law where the law splits itself',
        html: `
          <p>Lesson 6.2 compared ways of cutting documents. Laws make the choice easy: they are already divided into <b>articles</b> (or sections), each one a rule with its own number that people cite. So one article is one chunk.</p>
          <p>Here is part of a source file. The line in square brackets records when that wording applies.</p>
          <pre class="w-code"># Residential Tenancies Act 2019
code: TEN

## Part 2: Deposits

Article 7. Limit on deposits
[in force 2020-01-01 to 2025-12-31; replaced]
A landlord must not ask for a deposit of more than two months' rent.

Article 7. Limit on deposits
[in force 2026-01-01; amended by Act 14 of 2025]
A landlord must not ask for a deposit of more than one month's rent.</pre>
          <p>Each article becomes one record. The extra fields are what make a legal search trustworthy:</p>
          <table class="tbl">
            <tr><th>Field</th><th>Example</th><th>Why keep it</th></tr>
            <tr><td><code>id</code></td><td><code>TEN-7</code></td><td>Short, stable, and easy to cite and check</td></tr>
            <tr><td><code>law</code>, <code>part</code>, <code>title</code></td><td>Residential Tenancies Act 2019 › Part 2: Deposits › Limit on deposits</td><td>Gives the text its context back, and is shown to the reader</td></tr>
            <tr><td><code>from</code>, <code>to</code></td><td><code>2026-01-01</code>, none</td><td>Which version was the law on a given day</td></tr>
            <tr><td><code>refs</code></td><td>Article 8 mentions <code>TEN-9</code></td><td>Lets the assistant fetch the rule an article depends on</td></tr>
          </table>
          <p>Switch between the two ways of splitting below. With fixed-size pieces, a rule and its number end up in different chunks, and two versions of Article 7 can share one.</p>`
      },
      {
        heading: 'Amended and repealed: the date matters',
        html: `
          <p>Ordinary documents get replaced: you delete the old page. Laws are different, because <b>old versions still matter</b>. A tenancy signed in 2025 may be judged by the 2025 wording. So keep every version, and choose by date.</p>
          <ul>
            <li><b>Amended</b>: the wording changed. The old version gets an end date and the new one a start date.</li>
            <li><b>Repealed</b>: the article was removed. It has an end date and no successor.</li>
            <li><b>In force on a date</b>: it had started by that day and had not ended.</li>
          </ul>
          <p>Filter by date <b>before</b> searching, not after, and do it in code. The two versions of Article 7 differ only in one number, so search scores them almost the same. A model asked to pick the newer one will sometimes pick wrongly; a date comparison never does.</p>`,
        examples: [
          {
            code: `const inForce = (articles, date) => articles.filter((a) => a.from <= date && (a.to === null || date <= a.to));

const question = 'How much deposit can my landlord ask for?';
console.log('No date filter:', AI.lawSearch(AI.laws, question, 2));

for (const date of ['2025-06-01', '2026-12-01']) {
  const library = inForce(AI.laws, date);
  const best = AI.lawSearch(library, question, 1)[0];
  console.log(date, '→', library.find((a) => a.id === best.id).text);
}`
          }
        ],
        tip: 'Dates written as year-month-day sort correctly as plain text, so you can compare them with <= and need no date library.'
      },
      {
        heading: 'Search by meaning, by word and by number',
        html: `
          <p>People ask about the law in three ways, and each needs a different kind of search (Lesson 5.5):</p>
          <table class="tbl">
            <tr><th>The question</th><th>What finds it</th></tr>
            <tr><td>"I was <b>fired</b>. What am I owed?"</td><td><b>Meaning.</b> The Act says "dismissed" and never says "fired".</td></tr>
            <tr><td>"Rules on <b>probation</b>"</td><td><b>Exact words.</b> Legal terms are precise, and the exact term is a strong signal.</td></tr>
            <tr><td>"What does <b>Article 9</b> of the Tenancies Act say?"</td><td><b>The number.</b> An embedding barely notices the difference between 9 and 19, so look the number up.</td></tr>
          </table>
          <p><code>AI.lawSearch</code> mixes all three. Its score is half meaning and half exact words, and a named article number goes straight to the top. A real system would use an embedding model, BM25 and a lookup by id, joined in the same way.</p>`,
        examples: [
          {
            code: `const today = AI.laws.filter((a) => a.from <= '2026-12-28' && (!a.to || a.to >= '2026-12-28'));

for (const q of ['I was fired without notice. What am I owed?', 'How long can probation last?', 'What does Article 9 of the Tenancies Act say?', 'Can I get a divorce?']) {
  console.log(q);
  for (const hit of AI.lawSearch(today, q, 3)) {
    console.log('   ', hit.score.toFixed(2), hit.id, today.find((a) => a.id === hit.id).title);
  }
}`
          }
        ]
      },
      {
        heading: 'With real law files',
        html: `
          <p>The invented files are tidy. Real ones take more work, and most of the effort goes here:</p>
          <ul>
            <li><b>Get the official text.</b> Use the government's own publication where you can, and record the address and the date you downloaded it. Check that you may reuse it: many countries let anyone copy the laws, while commercial collections and their commentary are usually licensed.</li>
            <li><b>Scanned PDFs</b> need OCR (Lesson 12.2). Check numbers and dates by eye, because "30 days" read as "80 days" is a serious error.</li>
            <li><b>Other languages.</b> Choose an embedding model that supports the language of the law, and test it with real questions. In languages written without spaces between words, such as Khmer or Thai, the keyword half needs a proper word splitter.</li>
            <li><b>Long articles.</b> Split them by numbered paragraph, and keep the article number and title on every piece.</li>
            <li><b>Changes.</b> Decide who watches for amendments and how often. Show "library updated on …" beside every answer.</li>
          </ul>
          <p>Before you go on, read ten records at random against the source. An error here reaches every answer.</p>`
      }
    ],
    mistakes: [
      'Cutting laws every few hundred words, so a rule loses its article number.',
      'Deleting the old version of an amended article, so questions about last year cannot be answered.',
      'Leaving repealed articles in the search with no date filter.',
      'Asking the model to work out which version applies, instead of comparing dates in code.',
      'Relying on embeddings alone to find "Article 9".',
      'Not showing when the library was last updated.'
    ],
    recap: [
      'One article is one chunk, stored with its law, part, title, dates and references.',
      'Keep every version. An article is in force if it had started and had not ended on the date asked about.',
      'Filter by date in code, before the search.',
      'Combine search by meaning, by exact words and by article number.',
      'With real law, most of the work is getting clean official text and keeping it current.'
    ],
    exercises: [
      {
        id: 'll-source',
        kind: 'scenario',
        type: 'sort',
        title: 'Where should the answer come from?',
        instructions: '<p>Someone at the legal aid office asks each of these. Where should the assistant get the answer?</p>',
        buckets: ['The office library', 'The model\'s general knowledge', 'A person'],
        items: [
          { text: 'How many days of notice must a landlord give today?', bucket: 'The office library', why: 'It needs the exact current wording, with a source.' },
          { text: 'What does the word "tenant" mean in everyday English?', bucket: 'The model\'s general knowledge', why: 'General language, with no legal weight. If they mean the definition in the Act, use the library.' },
          { text: 'What was the deposit limit in March 2025?', bucket: 'The office library', why: 'The library keeps old versions with their dates.' },
          { text: 'Should this client accept the settlement offer?', bucket: 'A person', why: 'A judgement about someone\'s case, with real consequences.' },
          { text: 'Make this paragraph I wrote easier to read', bucket: 'The model\'s general knowledge', why: 'A writing task that needs no facts.' },
          { text: 'Two articles seem to contradict each other in this case. Which one wins?', bucket: 'A person', why: 'The assistant can show both articles. Interpreting them is a lawyer\'s job.' }
        ],
        hint: 'Exact wording, everyday language, or a judgement?'
      },
      {
        id: 'll-parse',
        title: 'Split a law into articles',
        instructions: `<p>Write <code>parseLaw(text)</code> for the file format shown in the lesson. Go through the lines and return one object per article heading:</p>
          <ul>
            <li><code>id</code>: the code, a dash and the article number, like <code>'TEN-7'</code></li>
            <li><code>law</code>: the text after <code># </code></li>
            <li><code>title</code>: the text after <code>Article 7. </code></li>
            <li><code>from</code> and <code>to</code>: the dates in the <code>[in force …]</code> line. <code>to</code> is <code>null</code> if there is only one date.</li>
            <li><code>text</code>: the lines that follow, joined with a space</li>
          </ul>
          <p>Lines starting <code>## </code> are part headings: skip them. Blank lines are skipped too. If an article number appears twice, return both versions.</p>`,
        starter: `function parseLaw(text) {
  const articles = [];
  for (const line of text.split('\\n')) {
    // "# ..." is the law's name, "code: ..." its code, "Article 7. ..." starts a new article
  }
  return articles;
}

console.log(parseLaw(AI.lawFiles['tenancies.md']).slice(0, 3));`,
        solution: `function parseLaw(text) {
  const articles = [];
  let law = '', code = '', current = null;
  for (const line of text.split('\\n')) {
    let m;
    if (line.startsWith('## ') || !line.trim()) continue;
    if (line.startsWith('# ')) law = line.slice(2);
    else if (line.startsWith('code: ')) code = line.slice(6).trim();
    else if ((m = line.match(/^Article (\\d+)\\. (.+)$/))) {
      current = { id: code + '-' + m[1], law, title: m[2], from: '', to: null, text: '' };
      articles.push(current);
    } else if (current && line.startsWith('[in force')) {
      const dates = line.match(/\\d{4}-\\d{2}-\\d{2}/g);
      current.from = dates[0];
      current.to = dates[1] || null;
    } else if (current) {
      current.text += (current.text ? ' ' : '') + line.trim();
    }
  }
  return articles;
}

console.log(parseLaw(AI.lawFiles['tenancies.md']).slice(0, 3));`,
        tests: `
          const tiny = '# Library Act 2020\\ncode: LIB\\n\\n## Part 1: Loans\\n\\nArticle 3. Loan period\\n[in force 2020-05-01]\\nA book may be kept for 21 days.\\nA film may be kept for 7 days.\\n\\nArticle 12. Fines\\n[in force 2020-05-01 to 2023-12-31; repealed]\\nA late book costs 10 cents a day.';
          test('one article, all fields, text joined', () => assertEqual(parseLaw(tiny)[0], { id: 'LIB-3', law: 'Library Act 2020', title: 'Loan period', from: '2020-05-01', to: null, text: 'A book may be kept for 21 days. A film may be kept for 7 days.' }));
          test('an end date is kept', () => assertEqual(parseLaw(tiny)[1].to, '2023-12-31'));
          test('two-digit article numbers', () => assertEqual(parseLaw(tiny)[1].id, 'LIB-12'));
          test('both versions of Article 7 are returned', () => assertEqual(parseLaw(AI.lawFiles['tenancies.md']).filter((a) => a.id === 'TEN-7').map((a) => a.from), ['2020-01-01', '2026-01-01']));
          test('part headings do not leak into the text', () => assert(parseLaw(AI.lawFiles['employment.md']).every((a) => !a.text.includes('Part')), 'a part heading is inside an article'));
          test('every article in all three files', () => assertEqual(Object.values(AI.lawFiles).flatMap(parseLaw).length, 25));
        `,
        hint: 'Keep a variable for the current article. A heading line starts a new one; a dates line and plain lines add to it. match(/\\d{4}-\\d{2}-\\d{2}/g) finds the dates.'
      },
      {
        id: 'll-status',
        title: 'Which version was the law that day?',
        instructions: `<p>Write <code>versionOn(articles, id, date)</code>. Return <code>{ status, article }</code>:</p>
          <ul>
            <li><code>'in force'</code> with the version that applied on that date (start and end days both count),</li>
            <li><code>'not yet in force'</code> with <code>article: null</code> if the earliest version starts after the date,</li>
            <li><code>'no longer in force'</code> with the version that ended most recently, if every version that had started has ended,</li>
            <li><code>'unknown'</code> with <code>article: null</code> if there is no such id.</li>
          </ul>`,
        starter: `function versionOn(articles, id, date) {
}

console.log(versionOn(AI.laws, 'TEN-7', '2025-06-01'));
console.log(versionOn(AI.laws, 'TEN-17', '2026-12-01'));`,
        solution: `function versionOn(articles, id, date) {
  const versions = articles.filter((a) => a.id === id).sort((a, b) => a.from.localeCompare(b.from));
  if (!versions.length) return { status: 'unknown', article: null };
  const started = versions.filter((a) => a.from <= date);
  if (!started.length) return { status: 'not yet in force', article: null };
  const live = started.find((a) => a.to === null || date <= a.to);
  if (live) return { status: 'in force', article: live };
  return { status: 'no longer in force', article: started[started.length - 1] };
}

console.log(versionOn(AI.laws, 'TEN-7', '2025-06-01'));
console.log(versionOn(AI.laws, 'TEN-17', '2026-12-01'));`,
        tests: `
          test('the old deposit limit in 2025', () => { const r = versionOn(AI.laws, 'TEN-7', '2025-06-01'); assertEqual(r.status, 'in force'); assert(r.article.text.includes('two months'), r.article.text); });
          test('the last day still counts', () => assertEqual(versionOn(AI.laws, 'TEN-7', '2025-12-31').article.from, '2020-01-01'));
          test('the new limit from its first day', () => assertEqual(versionOn(AI.laws, 'TEN-7', '2026-01-01').article.from, '2026-01-01'));
          test('a repealed article', () => { const r = versionOn(AI.laws, 'TEN-17', '2026-12-01'); assertEqual(r.status, 'no longer in force'); assertEqual(r.article.to, '2024-06-30'); });
          test('before the law began', () => assertEqual(versionOn(AI.laws, 'EMP-12', '2019-01-01'), { status: 'not yet in force', article: null }));
          test('an id that does not exist', () => assertEqual(versionOn(AI.laws, 'TEN-99', '2026-12-01'), { status: 'unknown', article: null }));
        `,
        hint: 'Sort the versions by start date, keep those that have started, then look for one that has not ended.'
      }
    ],
    quiz: [
      { q: 'What is the most natural chunk for a law?', options: ['Every 300 words', 'One article, with its number, title and dates', 'One whole Act', 'One sentence'], answer: 1, explain: 'An article is a complete rule with a number that people cite. Very long ones can be split by paragraph.' },
      { q: 'An article was amended last year. What should happen to the old version?', options: ['Delete it', 'Keep it, with an end date', 'Merge both texts', 'Keep both with no dates'], answer: 1, explain: 'Questions about earlier events still need the earlier wording.' },
      { q: 'Where should the choice of version be made?', options: ['In the prompt', 'By the model', 'In code, by comparing dates before the search', 'By the reranker'], answer: 2, explain: 'The versions read almost the same, so search and models can mix them up. A date comparison cannot.' },
      { q: 'A user types "Article 9 of the Tenancies Act". What finds it most reliably?', options: ['Embeddings alone', 'A lookup by article number', 'A higher temperature', 'A longer context'], answer: 1, explain: 'Embeddings carry meaning and blur exact numbers.' },
      { q: 'The Act says "dismissed" and the user says "fired". What helps?', options: ['Search by meaning', 'Exact keyword search', 'A date filter', 'Smaller chunks'], answer: 0, explain: 'The two words share a meaning but no letters.' },
      { q: 'What did the 2024 Stanford study find about legal tools built on retrieval?', options: ['They never made mistakes', 'They made fewer mistakes than a general chatbot, but still a worrying number', 'They were worse than a general chatbot', 'They could not cite sources'], answer: 1, explain: 'Retrieval helps. Checks and a human reader are still needed.' }
    ],
    project: {
      id: 'll-project',
      title: 'Project part 1: the library',
      instructions: `<p>Put the pieces together. Write <code>createLibrary(articles)</code>, which returns an object with three functions:</p>
        <ol>
          <li><code>on(date)</code>: the article versions in force on that date.</li>
          <li><code>history(id)</code>: every version of an article, oldest first, as strings like <code>'2020-01-01 to 2025-12-31'</code>. Use <code>'2026-01-01 to today'</code> when there is no end date.</li>
          <li><code>search(question, date, k = 3)</code>: search only what was in force on <code>date</code> with <code>AI.lawSearch</code>, drop hits scoring below <code>0.45</code>, and return the full article records with a <code>score</code> added, best first.</li>
        </ol>
        <p>You will use the same three steps in Lesson 6.8.</p>`,
      starter: `function createLibrary(articles) {
  return {
    on(date) { },
    history(id) { },
    search(question, date, k = 3) { }
  };
}

const lib = createLibrary(AI.laws);
console.log(lib.history('TEN-7'));
console.log(lib.search('How many days of holiday do I get each year?', '2026-12-01'));`,
      solution: `function createLibrary(articles) {
  const on = (date) => articles.filter((a) => a.from <= date && (a.to === null || date <= a.to));
  return {
    on,
    history(id) {
      return articles.filter((a) => a.id === id)
        .sort((a, b) => a.from.localeCompare(b.from))
        .map((a) => a.from + ' to ' + (a.to || 'today'));
    },
    search(question, date, k = 3) {
      const live = on(date);
      return AI.lawSearch(live, question, k)
        .filter((h) => h.score >= 0.45)
        .map((h) => ({ ...live.find((a) => a.id === h.id), score: h.score }));
    }
  };
}

const lib = createLibrary(AI.laws);
console.log(lib.history('TEN-7'));
console.log(lib.search('How many days of holiday do I get each year?', '2026-12-01'));`,
      tests: `
        const lib = createLibrary(AI.laws);
        test('on() keeps one version of each article', () => { const ids = lib.on('2026-12-01').map((a) => a.id); assertEqual(ids.length, new Set(ids).size); assertEqual(ids.length, 22); });
        test('nothing was in force in 2010', () => assertEqual(lib.on('2010-01-01'), []));
        test('history of an amended article', () => assertEqual(lib.history('TEN-7'), ['2020-01-01 to 2025-12-31', '2026-01-01 to today']));
        test('history of a repealed article', () => assertEqual(lib.history('TEN-17'), ['2020-01-01 to 2024-06-30']));
        test('today: 20 days of leave', () => assert(lib.search('How many days of holiday do I get each year?', '2026-12-01')[0].text.includes('20 working days')));
        test('in 2024: 15 days of leave', () => assert(lib.search('How many days of holiday do I get each year?', '2024-03-01')[0].text.includes('15 working days')));
        test('a repealed article is found only in its own time', () => { const q = 'Can the tenant pay for urgent repairs and take the cost from the rent?'; assertEqual(lib.search(q, '2023-01-01')[0].id, 'TEN-17'); assert(lib.search(q, '2026-12-01').every((a) => a.id !== 'TEN-17'), 'TEN-17 was repealed in 2024'); });
        test('an uncovered question finds nothing', () => assertEqual(lib.search('Can I get a divorce?', '2026-12-01'), []));
        test('results carry a score', () => assert(lib.search('How long can probation last?', '2026-12-01')[0].score > 0.45));
      `,
      hint: 'Write on(date) first, then call it inside search. Spread the article into a new object to add the score: { ...article, score }.'
    }
  });
})();
