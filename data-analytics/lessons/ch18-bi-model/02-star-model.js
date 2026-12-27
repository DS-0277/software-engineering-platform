window.LESSONS.push({
  id: 'star-model',
  title: 'A star for reporting',
  summary: 'Facts in the middle, descriptions around them.',
  sections: [
    {
      heading: 'Two kinds of tables',
      html: `
<ul><li><b>Fact tables</b> say what happened: one row per event. Long and narrow: keys and numbers. Here: <code>Sales</code>, 31,210 rows.</li><li><b>Dimension tables</b> describe: one row per thing. Short and wide: names, groups, towns. Here: <code>Shops</code> (4), <code>Products</code> (37), <code>Customers</code> (2,942).</li></ul>
<p>Put the facts in the middle and the dimensions around them, and you get a <b>star</b>. You read it as a sentence: "sales <b>by</b> shop, product, customer and day". What stands after "by" comes from a dimension. What is added up comes from the facts.</p>
`
    },
    {
      heading: 'Why not one large table?',
      html: `
<p>One could put the names of shops and products into every row of sales. For a small analysis that is fine. In a report, it takes revenge:</p>
<ul><li><b>A renamed shop</b> has to be changed in 10,000 rows instead of one.</li><li><b>Shops without sales</b> disappear, since they have no row.</li><li><b>A second fact table</b> (targets, stock) has nothing to hold on to. With a star, both hang on the same <code>Shops</code>.</li><li>Models with short, wide dimensions are smaller and faster.</li></ul>
`
    },
    {
      heading: 'Tidy up',
      html: `
<ul><li>Hide the keys (<code>shop_id</code>) from readers. Nobody wants a sum of shop numbers.</li><li>Give columns names that people understand: <code>Shop</code>, not <code>shp_nm_2</code>.</li><li><b>One</b> table per thing. If there are <code>Products</code> and <code>ProductGroups</code>, bring the group into <code>Products</code> (otherwise the star becomes a snowflake).</li></ul>
`,
      tip: 'If you can\'t say in one sentence what <b>one row</b> of your fact table is, stop. "One row is one product on one receipt" is such a sentence.'
    }
  ],
  exercises: [
    {
      id: 'star-model-1',
      title: 'Tidy the star',
      instructions: `<p>The star stands, but it isn't yet pleasant to use.</p>
<ol><li>Hide <code>Sales[shop_id]</code>, <code>Sales[product_id]</code> and <code>Sales[customer_id]</code> (switch to <b>Model</b> and click the dot beside the column in the list of fields).</li><li>A <b>table</b> with <code>Products[category]</code>, <code>Products[product]</code> and <code>Total sales</code>, sorted by sales, only the top 10.</li><li>A <b>matrix</b> with <code>Products[category]</code> in the rows, <code>Shops[shop]</code> in the columns and <code>Total sales</code>.</li></ol>`,
      kind: 'bi',
      ready: true, hidden: [], measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'model', 'data'],
      play: `show Sales[shop_id]
show Sales[product_id]
show Sales[customer_id]`,
      goals: [
      { t: 'The three keys in Sales are hidden', f: function (s, h) { return (['shop_id', 'product_id', 'customer_id'].every((c) => h.hidden('Sales[' + c + ']'))); } },
      { t: 'A table with the ten products that sell most', f: function (s, h) { return (h.visual((v, on) => v.type === 'table' && on(v, 'Products[product]') && on(v, 'Products[category]') && on(v, 'Total sales') && v.top === 10)); } },
      { t: 'A matrix of category and shop', f: function (s, h) { return (h.visual((v) => v.type === 'matrix' && (v.rows || []).includes('Products[category]') && (v.cols || []).includes('Shops[shop]') && (v.values || []).includes('Total sales'))); } }
    ],
      solution: `hide Sales[shop_id]
hide Sales[product_id]
hide Sales[customer_id]
visual { id: 'a', type: 'table', rows: ['Products[category]', 'Products[product]'], values: ['Total sales'], sort: { by: 'Total sales', desc: true }, top: 10 }
visual { id: 'b', type: 'matrix', rows: ['Products[category]'], cols: ['Shops[shop]'], values: ['Total sales'], w: 12 }`
    },
    {
      id: 'star-model-2',
      title: 'Fact or dimension?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fact', 'Dimension'],
      items: [
      { text: 'Each visit to the website', bucket: 'Fact', why: 'Something that happened, with a time.' },
      { text: 'The list of suppliers', bucket: 'Dimension', why: 'One row per supplier, descriptions.' },
      { text: 'The stock of each product at the end of each month', bucket: 'Fact', why: 'A photo per month. Also a fact, but one that can\'t be added up over time.' },
      { text: 'The calendar with weekday and holiday', bucket: 'Dimension', why: 'One row per day.' },
      { text: 'The target per shop and month', bucket: 'Fact', why: 'Numbers per shop and month.' },
      { text: 'The staff with shop and role', bucket: 'Dimension', why: 'One row per person.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is a typical sign of a missing relationship?', options: ['An error message', 'The same large number in every row', 'The chart is empty', 'The colours are wrong'], answer: 1, explain: 'The filter doesn\'t arrive, so everything is added up each time.' },
    { q: 'Which column belongs into a dimension?', options: ['Quantity', 'Sales', 'Category of the product', 'Returned (0 or 1)'], answer: 2, explain: 'Whatever comes after "by".' },
    { q: 'Why are keys like <code>shop_id</code> hidden?', options: ['They are secret', 'They are only needed for the relationship, and a sum of them is nonsense', 'They slow down the report', 'Power BI demands it'], answer: 1, explain: 'Fewer fields, fewer mistakes.' }
  ],
  project:
  {
    id: 'star-model-p',
    title: 'A star for the vet',
    instructions: `<p>A veterinary practice in Saltmarsh wants a report. They have one large table: date, name of the animal, kind of animal, name and town of the owner, name of the vet, treatment, group of treatments, minutes, price. Design the star.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is one row of the fact table?', placeholder: '...', rows: 4 }, { label: 'The columns of the fact table', placeholder: '...', rows: 4 }, { label: 'The dimensions with their columns', placeholder: '...', rows: 4 }, { label: 'Three questions that this star answers', placeholder: '...', rows: 4 }],
    checklist: ['One row is described in one sentence', 'The fact table contains only keys and numbers (and the date)', 'Animal, owner, vet, treatment and date are dimensions, or the decision against one is explained', 'The questions use "by ..."'],
    model: `<p><b>One row</b> is one treatment of one animal on one day.</p>
<p><b>Visits (facts):</b> date, animal_id, vet_id, treatment_id, minutes, price.</p>
<p><b>Dimensions:</b> Animals (animal_id, name, kind, owner, town of the owner), Vets (vet_id, name), Treatments (treatment_id, treatment, group), Date (date, month, year, weekday). I have put the owner into the animals, so that it stays a star. If one wanted to count owners often, an own table would be better.</p>
<p><b>Questions:</b> Income by group of treatments and month. Minutes by vet and weekday. Number of treatments by kind of animal and town.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
