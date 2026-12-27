window.LESSONS.push({
  id: 'one-report-two-tools',
  title: 'One report, two tools',
  summary: 'Rebuilding the Chapter 20 dashboard, and what each tool makes easy.',
  sections: [
    {
      heading: 'The same page again',
      html: `
<p>In Chapter 20, you built the page <b>Monday</b> for Rosa in the style of Power BI: two comparisons at the top, a line with last year, shops against their target. Now you build it in the style of Tableau. This is the best way to notice what is the <b>idea</b> and what is only the <b>tool</b>.</p>
`
    },
    {
      heading: 'What each tool makes easy',
      html: `
<div class="tbl"><table><tr><th></th><th>Power BI</th><th>Tableau</th></tr><tr><td>Everything reacts to a click</td><td>by itself</td><td>with actions</td></tr><tr><td>Number cards with a target</td><td>ready-made</td><td>a sheet of your own</td></tr><tr><td>Unusual charts</td><td>needs extra visuals</td><td>from marks and shelves</td></tr><tr><td>Comparing with last year</td><td>one function, but a date table</td><td>view or condition</td></tr><tr><td>Many tables, one definition for all</td><td>strong model and DAX</td><td>relationships, metrics per workbook or in Pulse</td></tr><tr><td>Fits well with</td><td>Excel, Teams, Microsoft 365</td><td>Salesforce, many sources</td></tr><tr><td>Runs on</td><td>Windows, and in the browser</td><td>Windows, Mac, and in the browser</td></tr></table></div>
`,
      tip: 'In an interview, never say "Tool X is better". Say: "For this team I would take X, because ...". People listen to the "because".'
    }
  ],
  exercises: [
    {
      id: 'one-report-two-tools-1',
      title: 'Rosa asks',
      instructions: `<p>"Which of the two should we take now?" You know both. What do you ask first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"What does the neighbour use?"', why: 'Not a bad hint, but not the first question.' },
      { text: '"Which one looks nicer?"', why: 'With both, you can build beautiful and ugly pages.' },
      { text: '"Who will use it, what do you already pay for, and who will look after it?"', why: 'The tool is the smallest part of the costs. Lesson 23.9 goes on from here.' },
      { text: '"How many colours do you need?"', why: 'No.' }
    ],
      answer: 2,
      explain: 'The answer lies with the team, not in the tool.'
    }
  ],
  quiz: [
    { q: 'What has to be set up in Tableau that Power BI does by itself?', options: ['Colours', 'That a click in one chart filters the others', 'Sums', 'Axes'], answer: 1, explain: 'With a filter action.' },
    { q: 'What stays the same in both tools?', options: ['The formulas', 'The question, the model of the data and the order on the page', 'The names of the buttons', 'The price'], answer: 1, explain: 'That is why learning the second tool is much faster.' },
    { q: 'Half a year of 2026 is compared with the whole of 2025. What do you see?', options: ['The true growth', 'A fall that doesn\'t exist', 'An error message', 'Nothing'], answer: 1, explain: 'Only compare equal periods.' }
  ],
  project:
  {
    id: 'one-report-two-tools-p',
    title: 'My comparison',
    instructions: `<p>You have now built the same page twice. Write a comparison of one page for somebody who has to decide.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What was easier in Power BI?', placeholder: '...', rows: 4 }, { label: 'What was easier in Tableau?', placeholder: '...', rows: 4 }, { label: 'What was the same in both?', placeholder: '...', rows: 4 }, { label: 'My recommendation for a small company, with "because"', placeholder: '...', rows: 4 }],
    checklist: ['Own experience instead of advertising', 'At least two points each', 'The recommendation says under which condition it changes'],
    model: `<p><b>Power BI:</b> the click works at once, and the comparison with last year is one line of DAX that afterwards works in all charts. <b>Tableau:</b> bars with target circles in 30 seconds, and trying out another view needs only one pill. <b>The same:</b> the thinking before, the relationship by shop <b>and</b> month, the trap with the half year, the order on the page.</p>
<p><b>Recommendation</b> for a small company with Microsoft 365: Power BI, because Pro costs less per person and everybody already has an account. If most people work on Macs, or if the work is mainly exploring instead of standard reports, I'd choose Tableau.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
