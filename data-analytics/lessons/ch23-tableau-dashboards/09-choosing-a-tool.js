window.LESSONS.push({
  id: 'choosing-a-tool',
  title: 'Choosing a tool',
  summary: 'Cost, skills, data size, sharing, lock-in.',
  sections: [
    {
      heading: 'Five questions',
      html: `
<ol><li><b>Who</b> uses it? Ten people who look, or two who build? What do they already know?</li><li><b>What</b> is already paid for? Microsoft 365? Google? Salesforce?</li><li><b>How much</b> data, from where? An Excel file, or a billion rows in the cloud?</li><li><b>How</b> is it shared? Inside the company, with customers, on the web?</li><li><b>What if</b> we want to leave again? Which part could we take with us?</li></ol>
`
    },
    {
      heading: 'What it costs',
      html: `
<p>Prices per person and month, in US dollars, as of December 2026. Always check before you decide:</p>
<div class="tbl"><table><tr><th>Tool</th><th>Looking</th><th>Building</th><th></th></tr><tr><td><b>Power BI Pro</b></td><td>14</td><td>14</td><td>Premium Per User 24</td></tr><tr><td><b>Tableau Cloud</b> (Standard, paid yearly)</td><td>15 (Viewer)</td><td>75 (Creator)</td><td>Explorer 42</td></tr><tr><td><b>Metabase</b></td><td>0 on your own server</td><td>0</td><td>in the cloud: Starter 100 a month with 5 people, then 6 each</td></tr><tr><td><b>Superset</b></td><td>0 on your own server</td><td>0</td><td></td></tr><tr><td><b>Data Studio</b></td><td>0</td><td>0</td><td>Pro 9 per project</td></tr><tr><td><b>Looker</b></td><td>on request</td><td>on request</td><td>for larger companies</td></tr></table></div>
<p>For 1 person who builds and 10 who look: Power BI 11 × 14 = <b>$154</b>, Tableau 75 + 10 × 15 = <b>$225</b> a month. But the largest cost isn't in the table: the <b>working time</b> of whoever looks after it.</p>
`
    },
    {
      heading: 'Lock-in',
      html: `
<p>Almost everything that you build in one tool <b>stays</b> in this tool: DAX doesn't run in Tableau. You can take with you:</p>
<ul><li>the <b>clean tables</b> in the database</li><li>the <b>SQL</b></li><li>the <b>definitions</b>, if they are written down</li><li>your <b>ideas</b> for pages</li></ul>
<p>So: put as much as possible into the database and into documents, and as little as possible into clever tricks of the tool.</p>
`,
      tip: 'Try the favourite for two weeks with <b>one real report</b> and two real readers. After this, you know more than after ten demos.'
    }
  ],
  exercises: [
    {
      id: 'choosing-a-tool-1',
      title: 'Free is cheapest?',
      instructions: `<p>Milo's friend says: "Take Superset, it costs nothing." Fern & Field has seven office workers and no IT department. What do you answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Great, saved!"', why: 'Who installs it, updates it, makes backups?' },
      { text: '"The licence is free. But somebody has to look after a server, a few hours each month. That is more than $154."', why: 'At 5 hours per month, the free tool is the most expensive one.' },
      { text: '"Open source is unsafe"', why: 'Not true in general.' },
      { text: '"Superset can\'t do bar charts"', why: 'It can do dozens of kinds.' }
    ],
      answer: 1,
      explain: 'Always count the hours, too.'
    }
  ],
  quiz: [
    { q: 'Which costs are most often forgotten?', options: ['The colours', 'The working time for looking after it', 'The electricity', 'The mouse'], answer: 1, explain: 'It is usually more than the licences.' },
    { q: 'How do you reduce the dependency on a tool?', options: ['By buying two', 'Clean tables, SQL and definitions stay outside the tool', 'By building everything in the tool', 'With a long contract'], answer: 1, explain: 'They work with any tool.' },
    { q: 'What is the best test before the decision?', options: ['An advertising video', 'Two weeks with one real report and real readers', 'The number of functions', 'The opinion of a friend'], answer: 1, explain: 'You notice what is missing only in daily life.' }
  ],
  project:
  {
    id: 'choosing-a-tool-p',
    title: 'A recommendation for Rosa',
    instructions: `<p>Write the recommendation for Fern & Field: seven people in the office (Windows and one Mac), four managers with tablets, an SQL database with 31,000 sales lines, Microsoft 365 already in use.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The recommendation in one sentence', placeholder: '...', rows: 4 }, { label: 'Three reasons', placeholder: '...', rows: 4 }, { label: 'Costs per month, calculated', placeholder: '...', rows: 4 }, { label: 'The largest risk, and what we do about it', placeholder: '...', rows: 4 }, { label: 'What would change my mind', placeholder: '...', rows: 4 }],
    checklist: ['The first sentence contains the answer', 'The costs are calculated with a number of people', 'A weakness of the choice is named openly', 'There is a condition for another choice'],
    model: `<p><b>Power BI Pro, for eleven people, from January.</b></p>
<p><b>Reasons:</b> 1. We already have Microsoft accounts, so nobody needs a new password. 2. The managers only need the app on the tablet. 3. Our data is small, the simplest licence is enough.</p>
<p><b>Costs:</b> 11 × $14 = $154 a month, plus about four hours a month of my time.</p>
<p><b>Risk:</b> Power BI Desktop doesn't run on the Mac. Ida builds in the browser, and the large model is made on a Windows computer. The definitions stand in a document, and the cleaning in the database, so that we aren't trapped.</p>
<p><b>I'd change my mind</b> if we want to show reports to customers on our website, or if more people change to Macs.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
