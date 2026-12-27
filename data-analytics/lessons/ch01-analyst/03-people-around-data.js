window.LESSONS.push({
  id: 'people-around-data',
  title: 'The people around the data',
  summary: 'Analyst, data engineer, analytics engineer, data scientist: who does what, and who asks the questions.',
  sections: [
    {
      heading: 'One order, many hands',
      html: `
<p>A customer in Oakford buys a peace lily online. Before this order appears in a report, several people have worked on its way:</p>
<ul><li>A <b>software developer</b> built the shop, which writes the order into a database.</li><li>A <b>data engineer</b> built the pipeline that copies the orders every night into a place for analysis, checks them and repairs what breaks.</li><li>An <b>analytics engineer</b> turned the raw tables into clean, tested ones with clear names, so that "sales" means the same everywhere.</li><li>A <b>data analyst</b> noticed that peace lilies sell twice as well since the new photo, and told marketing.</li><li>A <b>data scientist</b> built a model that guesses who will buy again.</li></ul>
<p>In a company with 5,000 people these are five teams. In a company with 50, they are often one person.</p>
`
    },
    {
      heading: 'Where the analyst stands',
      html: `
<p>The analyst is the one who talks to both sides. On one side are the people with the questions, who say "customers", "margin" and "last season". On the other side are tables called <code>order_lines</code> and columns called <code>cust_id</code>. Translating between the two is half of the job.</p>
<p>This is why job ads for analysts ask for two kinds of skills:</p>
<div class="tbl"><table><tr><th>Tools</th><th>Everything else</th></tr><tr><td>Spreadsheets and SQL, nearly always</td><td>Asking until the question is clear</td></tr><tr><td>Power BI or Tableau</td><td>Explaining a result to people who hate numbers</td></tr><tr><td>Some statistics</td><td>Saying "I don't know yet", and by when you will</td></tr></table></div>
<p>You will practise both columns. Many lessons in this course have no formula in them at all.</p>
`
    },
    {
      heading: 'The people with the questions',
      html: `
<p>Everybody who needs your answer, or is affected by it, is a <b>stakeholder</b>. These are yours for the next 29 chapters:</p>
<ul><li><b>Rosa</b> started Fern & Field in 2016 and decides about money and shops. Rosa reads the first two lines of every message.</li><li><b>Omar</b> buys the plants. He needs to know what will be sold, four weeks before it is.</li><li><b>Ida</b> does the marketing: adverts, newsletter, discounts.</li><li><b>Tess</b> does the books and finds every cent that doesn't match.</li><li><b>Milo</b> runs the shop at Station Road and knows the customers by name.</li></ul>
<p>The same finding needs a different message for each of them. "Returns of Calathea are up" means a call to the supplier for Omar, lost money for Tess, and unhappy faces for Milo.</p>
`,
      tip: 'Ask people like Milo before you trust a strange number. "Oh, that was the week of the flood" saves a day of statistics.'
    }
  ],
  exercises: [
    {
      id: 'people-around-data-1',
      title: 'Who would you ask?',
      instructions: `<p>You work at a larger company now, with all these jobs. Who can help you with what?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Data engineer', 'Analytics engineer', 'Data scientist', 'Shop manager'],
      items: [
      { text: 'Last night\'s orders didn\'t arrive', bucket: 'Data engineer', why: 'The pipeline is the data engineer\'s work.' },
      { text: 'We need the data of the parcel company every day', bucket: 'Data engineer', why: 'A new source needs a new pipeline.' },
      { text: 'Two reports show different sales, because each defines them in its own way', bucket: 'Analytics engineer', why: 'One tested table with one definition solves this.' },
      { text: 'The column "status_3" has no description', bucket: 'Analytics engineer', why: 'Clean, described tables are this job\'s product.' },
      { text: 'We want to guess which customers will leave', bucket: 'Data scientist', why: 'A model with many inputs.' },
      { text: 'Why was the shop empty on 4 April?', bucket: 'Shop manager', why: 'The people on the spot know what no table contains.' }
    ]
    },
    {
      id: 'people-around-data-2',
      title: 'A message for Rosa',
      instructions: `<p>You found out that 24 of 100 Calatheas come back since October. Before that, it was 3 of 100. Rosa reads two lines. Which two?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"One in four Calatheas comes back since October, before that it was one in thirty. Omar should ask the supplier what changed. Until then, let\'s stop selling them online."', why: 'What, how much, and what to do. The method can stand below, for whoever wants it.' },
      { text: '"The return rate of Calathea is 24.31%, which is significant at the 5% level."', why: 'Precise and correct, but it doesn\'t say what it means for the company.' },
      { text: '"I analysed the column returned in the table order_lines, grouped by product_id and month. Product 7 shows an outlier."', why: 'True, and nobody outside your team can read it.' },
      { text: '"There may be an issue with some of the houseplants. I\'ll look into it in more detail."', why: 'Rosa learns nothing and will have to ask.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Who makes sure that new orders arrive in the analysis database every night?', options: ['The data analyst', 'The data engineer', 'The data scientist', 'The owner of the shop'], answer: 1, explain: 'Pipelines are data engineering. In a small company, it may still be you.' },
    { q: 'What does an analytics engineer mainly produce?', options: ['Models that predict customers', 'Computers for the analysts', 'Clean, tested and described tables that everybody can use', 'Slides for the board'], answer: 2, explain: 'Between the raw data and the reports stand these tables. Chapter 29 shows where this job leads.' },
    { q: 'What is a stakeholder?', options: ['A person who owns shares', 'A tool for reports', 'Anybody who needs the answer or is affected by it', 'The person who enters the data'], answer: 2, explain: 'The word sounds like money, but it means everybody with an interest in the result.' }
  ],
  project:
  {
    id: 'people-around-data-p',
    title: 'One finding, three messages',
    instructions: `<p>Suppose you found this out: <b>orders that arrive more than four days after the order are twice as likely to be returned.</b> About one online order in seven is that late.</p>
<p>Write a message of one or two sentences to each of these three people. Each of them should know what it means for their own work.</p>`,
    kind: 'decision',
    prompts: [{ label: 'To Rosa, who decides', placeholder: 'The most important thing first', rows: 4 }, { label: 'To Tess, who does the books', placeholder: 'What does it cost?', rows: 4 }, { label: 'To the parcel team at Station Road', placeholder: 'What can they do tomorrow?', rows: 4 }],
    checklist: ['Each message says something different, not the same text three times', 'Rosa\'s message suggests a decision', 'Tess can see how it is connected with money', 'The parcel team learns what they can do, without blame', 'No message contains the name of a table or a column'],
    model: `<p><b>To Rosa.</b> Late parcels come back twice as often as others, and one in seven is late. I suggest we promise four days instead of two and look for a second parcel company before autumn.</p>
<p><b>To Tess.</b> Every late parcel doubles the risk that we pay the postage twice and lose the plant. I'd like to work out with you what one returned order costs us.</p>
<p><b>To the parcel team.</b> Orders that leave the house within a day almost never come back. The ones that wait over the weekend are the problem. Could Friday's orders be packed on Friday, before the shop closes?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
