window.LESSONS.push({
  id: 'certifications',
  title: 'Certifications',
  summary: 'PMP, CAPM, PRINCE2 and Scrum exams, and the chapters that help.',
  sections: [
    {
      heading: 'Do you need one?',
      html: `
<p><b>No, not to do good work. Sometimes yes, to get in the door.</b> Large companies and public authorities often filter by them. Look at ten job ads that you'd like to answer: what's in at least three of them?</p>
<div class="tbl"><table><tr><th>Certificate</th><th>For whom</th><th>Requirements</th><th>Exam</th><th>Costs</th></tr><tr><td><b>CAPM</b> (PMI)</td><td>Beginning</td><td>23 hours of education</td><td>150 questions, 3 hours</td><td>$225 members, $300 others</td></tr><tr><td><b>PMP</b> (PMI)</td><td>Experience</td><td>35 hours of education, and three to five years of leading projects, depending on your schooling</td><td>180 questions, 240 minutes</td><td>$425 members, $675 others</td></tr><tr><td><b>PRINCE2 7 Foundation</b></td><td>Beginning, above all in Europe</td><td>None</td><td>60 questions, 60 minutes, 60% to pass</td><td>Differs by country</td></tr><tr><td><b>PRINCE2 7 Practitioner</b></td><td>After the Foundation</td><td>Foundation, or for example PMP</td><td>70 marks, 150 minutes, 60%, the official book is allowed</td><td>Differs by country</td></tr><tr><td><b>PSM I</b> (Scrum.org)</td><td>Scrum</td><td>None</td><td>80 questions, 60 minutes, 85% to pass</td><td>$200</td></tr><tr><td><b>CSM</b> (Scrum Alliance)</td><td>Scrum</td><td>A course of at least 14 hours</td><td>50 questions, 60 minutes, 37 right to pass</td><td>In the course price</td></tr></table></div>
<p><i>Checked in December 2026. Prices and rules change: look at the provider's page before you register.</i></p>
`
    },
    {
      heading: 'The PMP exam since July 2026',
      html: `
<p>On 9 July 2026, the PMP exam changed. The three areas now are <b>People 33%, Process 41%, Business Environment 26%</b> (before that, 42, 50 and 8). So benefits, strategy, rules, sustainability and AI have become much more important, and questions come from predictive, agile and hybrid projects.</p>
<p>The questions are nearly always situations: <i>"What should the project manager do <b>first</b>?"</i> Three patterns help:</p>
<ul><li><b>Understand first,</b> then act. Analyse the effects before you change something.</li><li><b>Talk directly</b> to the people concerned before you go one level higher.</li><li><b>Solve it in the team,</b> serve the value, don't go round agreed procedures.</li></ul>
<p>Your certificate has to be renewed: PMP and CAPM every three years, PRINCE2 every three years, CSM every two. PSM I doesn't expire.</p>
`
    },
    {
      heading: 'Learning without wasting money',
      html: `
<ol><li>Read the official content outline (free of charge). Mark what you don't know.</li><li>Take one good book or course. Not five.</li><li><b>Practise questions</b> under real conditions, and with every wrong one: <i>why</i> was I wrong?</li><li>Register as soon as you're regularly about ten points above the pass mark. A date helps more than another chapter.</li></ol>
`,
      tip: 'Beware of offers with a "100% pass guarantee" or "real exam questions". The latter are a breach of the rules, and can cost you your certificate.'
    }
  ],
  exercises: [
    {
      id: 'certifications-1',
      title: 'Which one first?',
      instructions: `<p>Yuna's led two projects in the shop, on the side, for half a year. She'd like to work as a project manager in a software company. What do you advise?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'PMP: it\'s the best known.', why: 'She doesn\'t meet the experience requirement yet.' },
      { text: 'Look at ten job ads first. Then probably PSM I or CAPM, plus two good pages in the portfolio.', why: 'Cheap, possible now, and it fits the goal.' },
      { text: 'All four.', why: 'That\'d be about $1,500, and a year.' },
      { text: 'None, certificates are nonsense.', why: 'Some doors do have a filter.' }
    ],
      answer: 1
    },
    {
      id: 'certifications-2',
      title: 'What applies to which exam?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['PMP', 'CAPM', 'PSM I'],
      items: [
      { text: 'Asks for several years of experience in leading projects', bucket: 'PMP', why: '' },
      { text: 'Business Environment has counted for 26% since July 2026', bucket: 'PMP', why: '' },
      { text: 'Made for beginners, 23 hours of education', bucket: 'CAPM', why: '' },
      { text: 'Tests business analysis with 27%', bucket: 'CAPM', why: '' },
      { text: '85% right in 60 minutes', bucket: 'PSM I', why: '' },
      { text: 'Doesn\'t expire', bucket: 'PSM I', why: '' }
    ]
    }
  ],
  quiz: [
    { q: 'What changed most in the PMP exam in July 2026?', options: ['It\'s become shorter', 'The Business Environment area grew from 8% to 26%', 'Agile\'s been removed', 'There are no more situations'], answer: 1, explain: 'Benefits, strategy, sustainability and AI count for more.' },
    { q: '"What should the project manager do first?" What\'s usually right?', options: ['Inform the sponsor at once', 'Change the plan', 'Understand and analyse the situation, and talk to those concerned', 'Replace the supplier'], answer: 2, explain: 'Then act, then, if necessary, go one level higher.' },
    { q: 'Which exam needs no course and no experience, and doesn\'t expire?', options: ['PMP', 'CSM', 'PSM I', 'CAPM'], answer: 2, explain: '80 questions, 60 minutes, 85%.' }
  ],
  project:
  {
    id: 'certifications-p',
    title: 'Your decision',
    instructions: `<p>Use something real from your own work or everyday life.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Ten job ads that appeal to you: which certificates are in them, and how often?', placeholder: '...', rows: 4 }, { label: '2. Which one fits what you\'ve got now? What\'s missing?', placeholder: '...', rows: 4 }, { label: '3. What does it cost, in money and hours?', placeholder: '...', rows: 4 }, { label: '4. Your decision, with a date. "No" is an answer, too', placeholder: '...', rows: 4 }],
    checklist: ['I really looked at ten ads', 'I checked the requirements on the provider\'s page', 'There\'s a date for a decision'],
    model: `<p><b>Ten ads:</b> Scrum in 7, PMP in 3 ("an advantage"), PRINCE2 in 2, none required in 4.</p>
<p><b>Fits:</b> PSM I. Missing: read the Scrum Guide three times (13 pages!), and do practice questions.</p>
<p><b>Costs:</b> $200, about 25 hours.</p>
<p><b>Decision:</b> Exam on 20 February. If I'm not at 95% in the open test by 10 February, two weeks later. PMP: look at it again in two years.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
