window.LESSONS.push({
  id: 'what-a-pm-does',
  title: 'What a project manager does',
  summary: 'A normal week, what the job isn\'t, and how it differs from the roles next door.',
  sections: [
    {
      heading: 'Not the boss of everything',
      html: `
<p>You are the new project manager at Fern & Field. You can't lay bricks, you can't write the app, and nobody reports to you. So what are you there for?</p>
<p>You make sure that <b>the right people can do the right work at the right time, and that everybody who has to decide knows enough to do it.</b> Most of that is talking, asking, writing down and noticing.</p>
<ul><li><b>Clear up the goal.</b> What is the café for? Who will say "yes, that's it"?</li><li><b>Make a plan together.</b> The people who do the work know most about it. You ask, connect the answers and find the gaps.</li><li><b>Keep an eye on things.</b> Not whether people are busy, but whether the goal is still in reach.</li><li><b>Clear the way.</b> A missing decision, a late delivery, two people who avoid each other.</li><li><b>Tell the truth early.</b> Above all when it is unpleasant.</li></ul>
`
    },
    {
      heading: 'What a week looks like',
      html: `
<p>Plans are maybe a fifth of the job. A normal week in the middle of the café project looks like this:</p>
<div class="tbl"><table><tr><th>Day</th><th>What happens</th><th>What it is for</th></tr><tr><td>Monday</td><td>You go through the plan with Tom, who leads the building work. The windows are not confirmed</td><td>Notice early</td></tr><tr><td>Tuesday</td><td>You call the window maker. New date: four days later. You check what that moves</td><td>Know the effect before you report it</td></tr><tr><td>Wednesday</td><td>Rosa has to choose between two floors. You bring one page with both prices</td><td>Get a decision</td></tr><tr><td>Thursday</td><td>Two people disagree about the kitchen door. You go to the site with both</td><td>Clear the way</td></tr><tr><td>Friday</td><td>Six sentences to everybody: what is done, what is next, what worries you</td><td>Tell the truth early</td></tr></table></div>
<p>Notice what is missing: nobody was told how to do their own work.</p>
`
    },
    {
      heading: 'The roles next door',
      html: `
<p>Titles differ from company to company. The question behind each role stays the same.</p>
<div class="tbl"><table><tr><th>Role</th><th>The question it answers</th></tr><tr><td><b>Sponsor</b></td><td>Is this worth our money, and does it have my support?</td></tr><tr><td><b>Project manager</b></td><td>How do we get there, and are we on the way?</td></tr><tr><td><b>Product owner</b></td><td>What should be built next so that it helps most?</td></tr><tr><td><b>Scrum master</b></td><td>How can this team work together better?</td></tr><tr><td><b>Team lead</b></td><td>How do we do the work well, and how are my people?</td></tr><tr><td><b>Programme manager</b></td><td>How do several projects add up to one result?</td></tr></table></div>
<p>In a small company one person wears three of these hats. That works if you say which one you are wearing.</p>
`,
      tip: 'Ask three people in your project what they need from you this week. The answers are your real job description.'
    }
  ],
  exercises: [
    {
      id: 'what-a-pm-does-1',
      title: 'The builder asks you',
      instructions: `<p>Tom asks: "Should the beams be screwed or bolted?" You have no idea about beams. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'You look it up for an hour and decide.', why: 'Now a beginner has decided about a roof.' },
      { text: 'You say "bolted" because you have to look competent.', why: 'It is worse than not knowing: Tom would believe you.' },
      { text: 'You ask: "What speaks for each? Does it change the price, the date or something Rosa cares about?" and leave the choice to Tom if it doesn\'t.', why: 'Tom knows beams. You know what else the choice may touch.' },
      { text: 'You call a meeting with everybody.', why: 'Seven people can\'t decide about beams better than one who knows.' }
    ],
      answer: 2,
      explain: 'You don\'t have to know the answer. You have to know who does, and what hangs on it.'
    },
    {
      id: 'what-a-pm-does-2',
      title: 'A late delivery',
      instructions: `<p>You hear on Tuesday that the windows come four days late. Put your next steps in a good order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask the window maker how sure the new date is', 'Look in the plan what waits for the windows', 'Talk with Tom about what could be done first instead', 'Tell Rosa what it means and what you suggest', 'Change the plan and tell everybody it touches'],
      explain: 'If you ran to Rosa first, you could only bring a problem. After three short steps you bring a problem, its effect and a suggestion.'
    }
  ],
  quiz: [
    { q: 'What is the best description of the job?', options: ['Telling people how to do their work', 'Drawing charts and filling in forms', 'Making it possible that people do the right work in time, and that decisions are made', 'Taking the blame when it goes wrong'], answer: 2, explain: 'Charts are a tool. The work happens between people.' },
    { q: 'Who answers the question "Is the café still worth the money?"', options: ['The project manager', 'The sponsor', 'The team lead', 'The Scrum master'], answer: 1, explain: 'The project manager brings the facts for it. The decision belongs to the person whose money it is.' },
    { q: 'You hear bad news from a supplier. What comes before telling the sponsor?', options: ['Waiting a week, it may get better', 'Finding somebody to blame', 'Finding out quickly what it changes, and one or two ways to deal with it', 'Rewriting the whole plan'], answer: 2, explain: 'Quickly means hours, not weeks. If the effect is large, a first word goes out the same day.' }
  ],
  project:
  {
    id: 'what-a-pm-does-p',
    title: 'Write your own job description',
    instructions: `<p>A friend asks: "Project manager? So you make those charts?" Answer in a way that somebody outside the job understands.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. In one sentence: what are you there for?', placeholder: 'I make sure that ...', rows: 4 }, { label: '2. Three things you do in a normal week, without a single technical word', placeholder: '...', rows: 4 }, { label: '3. One thing that isn\'t your job, and whose it is', placeholder: '...', rows: 4 }, { label: '4. How would your team notice that you are good at it?', placeholder: '...', rows: 4 }],
    checklist: ['A person outside the job would understand every word', 'I describe what others get from it, not which tools I use', 'The thing that isn\'t my job has another owner', 'Question 4 is about the team, not about me being busy'],
    model: `<p><b>One sentence:</b> I make sure that twelve people who don't usually work together finish one thing that none of them could finish alone.</p>
<p><b>A normal week:</b> I ask everybody what is in their way and try to remove it. I compare what we wanted to have by today with what we have. I bring the owner decisions, small enough to be made in five minutes.</p>
<p><b>Not my job:</b> How the roof is built. That is Tom's, and he is much better at it.</p>
<p><b>The team would notice</b> that nobody has to wait for an answer, and that bad news comes early and without shouting.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
