window.LESSONS.push({
  id: 'tableau-prep',
  title: 'Tableau Prep',
  summary: 'A cleaning flow, compared with Power Query.',
  sections: [
    {
      heading: 'Cleaning as a flow',
      html: `
<p><b>Tableau Prep</b> is to Tableau what Power Query is to Power BI: a tool for cleaning before you build. The difference is the look. Power Query shows a <b>list of steps</b>, Prep a <b>flow</b> that you can see: from left to right, with branches and joins.</p>
<div class="tbl"><table><tr><th>In Power Query</th><th>In Tableau Prep</th></tr><tr><td>Source</td><td><b>Input step</b></td></tr><tr><td>applied steps</td><td><b>Clean step</b> (each contains many small changes)</td></tr><tr><td>Append</td><td><b>Union</b></td></tr><tr><td>Merge</td><td><b>Join</b></td></tr><tr><td>Group by</td><td><b>Aggregate</b></td></tr><tr><td>Unpivot</td><td><b>Pivot</b> (columns to rows)</td></tr><tr><td>Load</td><td><b>Output</b></td></tr></table></div>
<p>In every step, you see at the top a <b>profile</b>: each column with its values as small bars. Spelling mistakes catch the eye at once: <code>Mill Lane</code>, <code>mill lane</code>, <code>Mill Ln</code>.</p>
`
    },
    {
      heading: 'What Prep does well',
      html: `
<ul><li><b>Group and replace</b>: finds similar spellings by itself and suggests combining them.</li><li><b>Join with a picture</b>: shows how many rows on both sides found no partner. Click them, and you see which.</li><li><b>Everything is visible</b>: a colleague understands the flow without reading code.</li></ul>
<p>Prep Builder is part of a Creator licence, and flows can also be edited in the browser. To run them on a schedule on the server, companies need an extra: <b>Prep Conductor</b>.</p>
`,
      tip: 'The best place for cleaning is still as early as possible: in the database, where everybody profits from it. Use Prep and Power Query if you can\'t get it there.'
    }
  ],
  exercises: [
    {
      id: 'tableau-prep-1',
      title: 'A sensible flow',
      instructions: `<p>Three monthly files and a list of shops should become one clean table. Bring the steps into order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Input: the three files as a union', 'Clean: remove test orders and empty rows', 'Clean: combine the spellings of the shops', 'Remove duplicated rows', 'Join with the list of shops, and look at the rows without a partner', 'Aggregate to days and shops', 'Output as a data source']
    },
    {
      id: 'tableau-prep-2',
      title: 'Rows without a partner',
      instructions: `<p>In the join between orders and shops, Prep shows: 1,216 matching rows, 14 without a partner. What do you do first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Delete the 14', why: 'Perhaps they are your largest orders.' },
      { text: 'Click them and look at which shop names they have', why: '"Mill Ln". A cleaning step earlier, and they match.' },
      { text: 'Take a left join and go on', why: 'Then they lie in a group "Null", and nobody asks.' },
      { text: 'Report the 14 as an error in Prep', why: 'Prep has just helped you.' }
    ],
      answer: 1,
      explain: 'Unmatched rows are clues.'
    }
  ],
  quiz: [
    { q: 'To which tool does Tableau Prep correspond?', options: ['DAX', 'Power Query', 'Power BI Service', 'Excel charts'], answer: 1, explain: 'Both clean and shape data before the report.' },
    { q: 'Which step in Prep puts the files of three months below each other?', options: ['Join', 'Union', 'Pivot', 'Aggregate'], answer: 1, explain: 'The same as "Append" in Power Query.' },
    { q: 'What do you see in the profile of a column?', options: ['Its values and how often they appear', 'The formula', 'Who changed it', 'The licence'], answer: 0, explain: 'So you find wrong spellings.' }
  ],
  project:
  {
    id: 'tableau-prep-p',
    title: 'Two tools, one flow',
    instructions: `<p>Take the cleaning from Chapter 7, or one of your own, and describe it as a flow in Tableau Prep.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The steps with their type', placeholder: '...', rows: 4 }, { label: 'Where does the flow branch or come together?', placeholder: '...', rows: 4 }, { label: 'How do you check the result?', placeholder: '...', rows: 4 }, { label: 'What was easier in Power Query, what in Prep?', placeholder: '...', rows: 4 }],
    checklist: ['Each step has a type: input, clean, union, join, aggregate, pivot, output', 'There is a check with a known sum or number of rows', 'The comparison names one advantage each'],
    model: `<p><b>Steps.</b> Input: files of the bike station from a folder (union). Clean 1: remove rows with a duration below 2 minutes. Clean 2: group the station names. Join: weather by day. Aggregate: rides per day and station. Output: extract.</p>
<p><b>Branch:</b> behind Clean 1, a second arm writes the removed rows into a file of their own, so that somebody can look at them.</p>
<p><b>Check:</b> number of rides before = after + removed.</p>
<p><b>Power Query</b> is better at calculated columns and remembers every small step. <b>Prep</b> shows at once where rows get lost in the join.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
