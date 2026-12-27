window.LESSONS.push({
  id: 'certifications',
  title: 'Certifications',
  summary: 'What PL-300, Tableau Data Analyst and Data+ test, and which chapters cover it.',
  sections: [
    {
      heading: 'Is it worth it?',
      html: `
<p>A certificate shows that you've learned something in an orderly way. It doesn't show that you can answer Rosa's question. In applications, it helps most if you have <b>little work experience</b>, or if a company explicitly asks for it. Consulting firms often do.</p>
<p>Before you pay: look at ten job ads that you'd like to have. How often is which certificate named? One good project (Lesson 27.3) should come first in any case.</p>
`
    },
    {
      heading: 'Three exams in comparison',
      html: `
<div class="tbl"><table><tr><th></th><th>PL-300 (Microsoft)</th><th>Tableau Data Analyst (Salesforce)</th><th>Data+ DA0-002 (CompTIA)</th></tr><tr><td>About</td><td>Power BI from the data to sharing</td><td>Tableau from the data to publishing</td><td>the basics, no fixed tool</td></tr><tr><td>Length</td><td>100 minutes</td><td>60 questions that count, plus 5 trial questions</td><td>at most 90 questions in 90 minutes</td></tr><tr><td>Passing</td><td>700 of 1,000 points</td><td>65%</td><td>675 on a scale from 100 to 900</td></tr><tr><td>Price</td><td>depends on the country</td><td>$200 plus tax</td><td>depends on the country and voucher</td></tr><tr><td>Valid</td><td>12 months, renewed free of charge online</td><td>one year</td><td>check the page of CompTIA</td></tr><tr><td>Suits you if</td><td>companies near you use Power BI</td><td>they use Tableau</td><td>you want a neutral start</td></tr></table></div>
<p>These facts are from December 2026. Exams change several times a year. Before you register, always read the official page: <a href="https://learn.microsoft.com/en-us/credentials/certifications/power-bi-data-analyst-associate/" target="_blank" rel="noopener">PL-300</a>, <a href="https://trailhead.salesforce.com/credentials/tableaudataanalyst" target="_blank" rel="noopener">Tableau</a>, <a href="https://www.comptia.org/en-us/certifications/data/" target="_blank" rel="noopener">Data+</a>.</p>
`
    },
    {
      heading: 'What this course doesn\'t cover',
      html: `
<p>Be honest with yourself about the gaps:</p>
<ul><li><b>PL-300:</b> the exam tests the real program. You know the ideas and the DAX, but not yet each menu. Practise in Power BI Desktop (Windows, or in a virtual machine on a Mac) and in the Power BI service: workspaces, gateways, refresh, sensitivity labels.</li><li><b>Tableau Data Analyst:</b> Tableau Prep, publishing and managing on Tableau Cloud. On a Mac, the program runs directly.</li><li><b>Data+:</b> terms from the world of databases and storage, kinds of files and environments, rules of data protection by name. Much of it is vocabulary.</li></ul>
`
    },
    {
      heading: 'How to prepare in four weeks',
      html: `
<ol><li><b>Week 1:</b> read the official list of skills. Mark each point: green, yellow, red.</li><li><b>Weeks 2 and 3:</b> only the red and yellow ones, one hour a day, in the real tool.</li><li><b>Week 4:</b> the free practice assessment. Look up each wrong answer, also each lucky one. Then register.</li></ol>
`,
      tip: 'Stay away from websites with "real exam questions". They break the rules of the exam, you can lose your certificate, and they are often wrong. The official practice questions are enough.'
    }
  ],
  exercises: [
    {
      id: 'certifications-1',
      title: 'Which exam fits?',
      instructions: `<p>Three people ask you. What do you recommend?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['PL-300', 'Tableau Data Analyst', 'Data+', 'None for now'],
      items: [
      { text: 'All ads in your town say "Power BI", and you already build reports with it', bucket: 'PL-300', why: 'Then it is close to your work.' },
      { text: 'Your company runs entirely on Microsoft', bucket: 'PL-300', why: 'It also gets something out of it.' },
      { text: 'The consulting firm you\'d like to join builds Tableau dashboards for its customers', bucket: 'Tableau Data Analyst', why: 'Such firms often count certificates.' },
      { text: 'You come from another job and want an overview without deciding on a tool', bucket: 'Data+', why: 'Neutral, and broad rather than deep.' },
      { text: 'You have no project yet to show', bucket: 'None for now', why: 'First a project, then a certificate.' },
      { text: 'You want it only because everyone on the internet has one', bucket: 'None for now', why: 'That isn\'t a reason. A better one may come.' }
    ]
    }
  ],
  quiz: [
    { q: 'When does a certificate help most?', options: ['Always', 'With little work experience, or when the company asks for it', 'After ten years in the job', 'Instead of a project'], answer: 1, explain: 'It opens doors. Inside, your work counts.' },
    { q: 'How do you find out what an exam tests today?', options: ['In a video from two years ago', 'On the official page, in the current list of skills', 'From a list of "real questions"', 'By asking an AI and nothing else'], answer: 1, explain: 'Exams change several times a year.' },
    { q: 'PL-300 is about Power BI. What do you still need after this course?', options: ['Nothing', 'Practice in the real program and in the service: menus, refresh, workspaces, gateways', 'A course in statistics', 'Tableau'], answer: 1, explain: 'You bring the ideas and DAX along. The hands still need practice.' }
  ],
  project:
  {
    id: 'certifications-p',
    title: 'Your plan',
    instructions: `<p>Decide, with a reason. "None" is a full answer, too.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What do ten job ads near me ask for?', placeholder: 'Tools, certificates, how often', rows: 4 }, { label: 'My decision, and why', placeholder: '...', rows: 4 }, { label: 'My three largest gaps', placeholder: 'From the list of skills or from the ads', rows: 4 }, { label: 'What I do about them, and until when', placeholder: '...', rows: 4 }],
    checklist: ['The ads were really counted', 'The reason has to do with your goal, not with the exam', 'The gaps are named exactly ("gateways", not "Power BI")', 'There is a date in the calendar'],
    model: `<p><b>Ten ads:</b> Excel 9, SQL 8, Power BI 7, Tableau 2, Python 3. A certificate was named in 2 of 10, both times as "a plus".</p>
<p><b>Decision:</b> first a project with open bus data, then PL-300. Power BI is asked for most, and in both firms that name it, I'd like to work.</p>
<p><b>Gaps:</b> the Power BI service (workspaces, refresh, gateway), sensitivity labels, speed in Power Query.</p>
<p><b>Plan:</b> the project until 15 February. Then four weeks for the exam, Tuesday and Thursday evenings and Saturday mornings. Date for the exam: 20 March.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
