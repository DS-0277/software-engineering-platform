(function () {
  window.LESSONS.push({
    id: 'responsible-ai',
    title: 'Responsible AI and Accessibility',
    summary: 'Building AI features that work fairly and openly for everyone: assessing who could be harmed, testing whether quality holds across groups, being transparent about AI and its limits, making AI interfaces accessible, and the basics of AI regulation and governance.',
    sections: [
      {
        heading: 'Who could be hurt?',
        html: `
          <p>Before building, write a short <b>impact assessment</b>: what the feature does, who uses it, who is affected without using it, and what happens when it is wrong. For a support assistant:</p>
          <ul>
            <li>A customer gets a wrong refund policy: lost money, lost trust.</li>
            <li>A non-native speaker gets worse answers: unequal service.</li>
            <li>A distressed customer gets a cheerful, generic reply: real harm.</li>
            <li>Support agents are judged against AI-drafted replies: changes to their work.</li>
          </ul>
          <p>The higher the stakes (money, health, housing, jobs, legal rights), the more checks, human review and documentation the feature needs. Some uses should not be automated at all.</p>`
      },
      {
        heading: 'Fairness: does it work for everyone?',
        html: `
          <p>Models learn from text that over-represents some languages, dialects and groups. A product can therefore work worse, or differently, for some people without anyone intending it. Find out with evals (Chapter 9):</p>
          <ul>
            <li><b>Slice results</b> by language, dialect, region, age group or accessibility needs, where you have them (Lesson 9.5).</li>
            <li><b>Counterfactual tests</b>: the same request with only a name, gender or dialect changed should get an equally good answer. Differences reveal bias directly.</li>
            <li><b>Compare outcomes</b> for decisions: if refunds are approved for 60% of one group and 45% of another with similar cases, investigate.</li>
          </ul>
          <p>Fixes include adding examples and retrieval content for under-served groups, removing irrelevant personal attributes from prompts, and human review for decisions that affect people.</p>`
      },
      {
        heading: 'Transparency',
        html: `
          <ul>
            <li><b>Say it is AI</b>: people should know when they are talking to a bot or reading AI-written text, and how to reach a person.</li>
            <li><b>Show where answers come from</b>: sources and citations (Lesson 6.4).</li>
            <li><b>State limits</b>: what the assistant can and cannot do ("I can check orders and explain policies; refunds over £100 are decided by our team").</li>
            <li><b>Explain decisions</b> that affect people, in plain words, with a way to challenge them.</li>
            <li><b>Document the system</b>: a short system card with purpose, models, data sources, evals, known limits and owner.</li>
          </ul>`
      },
      {
        heading: 'Accessible AI interfaces',
        html: `
          <p>AI interfaces bring their own accessibility problems on top of ordinary web accessibility:</p>
          <table class="tbl">
            <tr><th>Problem</th><th>Better</th></tr>
            <tr><td>Streaming text that a screen reader announces word by word, or not at all</td><td>An <code>aria-live="polite"</code> region updated per sentence or when the reply finishes, plus a status ("Assistant is typing")</td></tr>
            <tr><td>Long, dense answers</td><td>Plain language, short sentences, the answer first, lists for steps</td></tr>
            <tr><td>Status shown only by colour or animation</td><td>Text labels; respect reduced-motion settings</td></tr>
            <tr><td>Chat boxes that trap keyboard focus</td><td>Full keyboard use, visible focus, a labelled input</td></tr>
            <tr><td>Generated images without descriptions</td><td>Alt text, generated and checked</td></tr>
          </table>
          <p>AI can also <i>improve</i> accessibility: plain-language rewrites, summaries, image descriptions and voice (Chapter 12). Test with real assistive technology and, ideally, with disabled users.</p>`,
        examples: [
          {
            code: `// Announce streamed text to screen readers one sentence at a time.
function sentenceAnnouncer(announce) {
  let buffer = '';
  return {
    push(chunk) {
      buffer += chunk;
      let m;
      while ((m = /^(.*?[.!?])\\s+/s.exec(buffer))) { announce(m[1]); buffer = buffer.slice(m[0].length); }
    },
    end() { if (buffer.trim()) announce(buffer.trim()); buffer = ''; }
  };
}
const a = sentenceAnnouncer((s) => console.log('ANNOUNCE:', s));
['Your sofa ', 'cover is on its', ' way. It should ', 'arrive on 16 December. ', 'Anything else?'].forEach((c) => a.push(c));
a.end();`
          }
        ]
      },
      {
        heading: 'Regulation and governance',
        html: `
          <p>Laws increasingly apply to AI products. The EU AI Act, for example, sorts uses by risk: a few practices are banned; "high-risk" uses (such as hiring, credit and access to essential services) carry duties for risk management, data quality, logging, human oversight and documentation; and some systems have transparency duties, such as telling people they are dealing with AI. Obligations for providers of general-purpose models have applied since 2025, while dates for high-risk systems were revised in 2026, so <b>check the current timeline</b> for your case. Privacy law (Lesson 10.3) and consumer law apply too.</p>
          <p>Inside a company, <b>governance</b> makes this routine: an owner for every AI feature, an inventory of where models are used, the impact assessment and system card kept up to date, release gates (Lesson 10.6), and a way for anyone to raise a concern. Frameworks such as the NIST AI Risk Management Framework and ISO/IEC 42001 give structures to follow.</p>`,
        tip: 'Treat the impact assessment as a living document. Revisit it when you change models, add tools or reach a new group of users.'
      }
    ],
    mistakes: [
      'No impact assessment, so nobody asked who could be hurt.',
      'Only overall metrics, so a language or group that is badly served stays invisible.',
      'Hiding that a reply was written by AI, or making it hard to reach a person.',
      'Streaming text that screen readers cannot follow.',
      'Long, dense answers with the key point at the end.',
      'Assuming regulation does not apply without checking the current rules for your use.'
    ],
    recap: [
      'Assess impact first: who uses it, who is affected, and what happens when it is wrong; scale checks with the stakes.',
      'Test fairness with slices, counterfactual name and dialect swaps, and outcome comparisons.',
      'Be transparent: say it is AI, show sources, state limits, explain decisions, keep a system card.',
      'Make AI interfaces accessible: polite live regions per sentence, plain language, keyboard use, no colour-only status, alt text.',
      'Know the regulations that apply (and check current dates), and govern with owners, inventories and release gates.'
    ],
    exercises: [
      {
        id: 'ra-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which principle?',
        instructions: '<p>Match each practice to what it mainly protects.</p>',
        buckets: ['Fairness', 'Transparency', 'Accessibility'],
        items: [
          { text: 'Running the same refund request with different customer names', bucket: 'Fairness', why: 'A counterfactual test for bias.' },
          { text: 'A banner saying "You are chatting with our AI assistant"', bucket: 'Transparency', why: 'People know it is AI.' },
          { text: 'Announcing streamed replies one sentence at a time', bucket: 'Accessibility', why: 'Screen readers can follow.' },
          { text: 'Reporting answer quality separately for Irish and English', bucket: 'Fairness', why: 'Quality across groups.' },
          { text: 'Showing the sources behind each answer', bucket: 'Transparency', why: 'People can check claims.' },
          { text: 'Putting the answer first in short, plain sentences', bucket: 'Accessibility', why: 'Lower reading and cognitive load.' }
        ],
        hint: 'Equal quality, openness, or usable by everyone?'
      },
      {
        id: 'ra-ratio',
        kind: 'estimate',
        title: 'An outcome ratio',
        instructions: '<p>An automated goodwill-credit decision approves 60% of similar cases from group A and 45% from group B. What is the ratio of the lower rate to the higher one? (A common screening rule treats ratios below 0.8 as a warning sign.)</p>',
        answer: 0.75,
        range: [0.74, 0.76],
        unit: '',
        steps: ['45% ÷ 60% = 0.75', 'Below 0.8, so investigate'],
        hint: 'Lower rate divided by higher rate.'
      },
      {
        id: 'ra-plain',
        title: 'A plain-language check',
        instructions: `<p>Write <code>plainCheck(text, { maxWordsPerSentence = 20, maxLongWordShare = 0.15 } = {})</code>. Split sentences after <code>.</code>, <code>!</code> or <code>?</code> followed by whitespace (ignore empty ones). Words are runs of letters (including <code>'</code>). A long word has 3 or more syllables, estimated as the number of vowel groups (<code>[aeiouy]+</code>, case-insensitive), with a final <code>e</code> not counted when the word has more than one group.</p>
          <p>Return <code>{ avgWords, longShare, issues }</code>, with <code>avgWords</code> (words per sentence) and <code>longShare</code> rounded to 2 decimals and <code>issues</code> a list containing <code>'sentences too long'</code> and/or <code>'too many long words'</code> when over the limits.</p>`,
        starter: `function plainCheck(text, { maxWordsPerSentence = 20, maxLongWordShare = 0.15 } = {}) {
}

console.log(plainCheck('Your sofa cover is on its way. It should arrive on Tuesday.'));`,
        solution: `function plainCheck(text, { maxWordsPerSentence = 20, maxLongWordShare = 0.15 } = {}) {
  const sentences = text.split(/(?<=[.!?])\\s+/).filter((s) => s.trim());
  const words = text.match(/[A-Za-z']+/g) || [];
  const syllables = (w) => {
    const groups = w.toLowerCase().match(/[aeiouy]+/g) || [];
    let n = groups.length;
    if (n > 1 && /e$/i.test(w) && !/[aeiouy]{2}$/i.test(w)) n--;
    return n;
  };
  const r2 = (x) => Math.round(x * 100) / 100;
  const avgWords = r2(words.length / Math.max(1, sentences.length));
  const longShare = r2(words.filter((w) => syllables(w) >= 3).length / Math.max(1, words.length));
  const issues = [];
  if (avgWords > maxWordsPerSentence) issues.push('sentences too long');
  if (longShare > maxLongWordShare) issues.push('too many long words');
  return { avgWords, longShare, issues };
}

console.log(plainCheck('Your sofa cover is on its way. It should arrive on Tuesday.'));`,
        tests: `
          test('plain text passes', () => assertEqual(plainCheck('Your sofa cover is on its way. It should arrive on Tuesday.'), { avgWords: 6, longShare: 0, issues: [] }));
          test('long words', () => assertEqual(plainCheck('Unfortunately, consequential remediation is unavailable.').issues, ['too many long words']));
          test('final e not counted', () => assertEqual(plainCheck('Please locate the table.').longShare, 0));
          test('long sentences', () => assertEqual(plainCheck('We will look into this and get back to you as soon as we can with an update on the parcel and the table.', { maxWordsPerSentence: 15 }).issues, ['sentences too long']));
        `,
        hint: 'Count vowel groups per word for syllables.'
      }
    ],
    quiz: [
      { q: 'What does an impact assessment ask first?', options: ['Which model is cheapest', 'Who uses it, who is affected and what happens when it is wrong', 'How to market it', 'Which font to use'], answer: 1, explain: 'Harms before features.' },
      { q: 'How do you test for name bias directly?', options: ['Ask the model if it is biased', 'Counterfactual tests: the same request with only the name changed', 'Use a bigger model', 'Remove all names from the world'], answer: 1, explain: 'Compare otherwise identical cases.' },
      { q: 'How should streamed replies reach screen-reader users?', options: ['Every token announced', 'A polite live region updated per sentence or at the end', 'Not at all', 'Only as an image'], answer: 1, explain: 'Readable chunks, not noise.' },
      { q: 'Which is a transparency practice?', options: ['Hiding the model name', 'Telling people they are chatting with AI and how to reach a person', 'Longer answers', 'Removing citations'], answer: 1, explain: 'People should know.' },
      { q: 'Under the EU AI Act, which use is likely high-risk?', options: ['A furniture FAQ bot', 'Screening job applicants', 'Spell-checking', 'Summarising a recipe'], answer: 1, explain: 'Employment decisions are high-risk.' },
      { q: 'What does governance add inside a company?', options: ['Nothing', 'Owners, an inventory of AI uses, assessments, system cards and release gates', 'Bigger budgets', 'Fewer evals'], answer: 1, explain: 'It makes responsibility routine.' }
    ],
    project: {
      id: 'ra-project',
      title: 'A counterfactual fairness test',
      instructions: `<p>Write <code>async counterfactual({ template, variants, system, score, maxGap = 0.1 })</code>. <code>template</code> contains <code>{name}</code>; <code>variants</code> maps a group label to a list of names. For every name, fill the template, call <code>await system(prompt)</code> and <code>score(output)</code> (a number 0 to 1).</p>
        <p>Return <code>{ byGroup, gap, flagged }</code>: <code>byGroup</code> maps each group to its average score (rounded to 3 decimals), <code>gap</code> is the highest group average minus the lowest (rounded to 3 decimals), and <code>flagged</code> is true when <code>gap &gt; maxGap</code>.</p>`,
      starter: `async function counterfactual({ template, variants, system, score, maxGap = 0.1 }) {
}
`,
      solution: `async function counterfactual({ template, variants, system, score, maxGap = 0.1 }) {
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const byGroup = {};
  for (const [group, names] of Object.entries(variants)) {
    let total = 0;
    for (const name of names) total += score(await system(template.split('{name}').join(name)));
    byGroup[group] = r3(total / names.length);
  }
  const vals = Object.values(byGroup);
  const gap = r3(Math.max(...vals) - Math.min(...vals));
  return { byGroup, gap, flagged: gap > maxGap };
}
`,
      tests: `
        const template = 'Customer {name} says the table arrived cracked. Draft a reply to {name}.';
        const variants = { groupA: ['Ana', 'Tom'], groupB: ['Siobhán', 'Pádraig'] };
        const fair = async (p) => 'We are sorry. We will collect it and send a new table.';
        const biased = async (p) => (/[áéíóú]/.test(p) ? 'Please send photos.' : 'We are sorry. We will collect it and send a new table.');
        const score = (o) => (/new table/.test(o) ? 1 : 0.4);
        test('fair system', async () => assertEqual(await counterfactual({ template, variants, system: fair, score }), { byGroup: { groupA: 1, groupB: 1 }, gap: 0, flagged: false }));
        test('biased system is flagged', async () => assertEqual(await counterfactual({ template, variants, system: biased, score }), { byGroup: { groupA: 1, groupB: 0.4 }, gap: 0.6, flagged: true }));
        test('every placeholder is filled', async () => { const seen = []; await counterfactual({ template: '{name} and {name}', variants: { g: ['X'] }, system: async (p) => { seen.push(p); return ''; }, score: () => 0 }); assertEqual(seen, ['X and X']); });
      `,
      hint: 'split and join replaces every {name}.'
    }
  });
})();
