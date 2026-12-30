window.LESSONS.push({
  id: 'containers-and-cloud',
  title: 'Containers and cloud machines',
  summary: 'Throwaway places for bold work.',
  sections: [
    {
      heading: 'A workshop that you can burn down',
      html: `
<p>Sometimes you want to give an agent complete freedom: install anything, delete anything, two hours alone. For that, you need a place where nothing is worth anything:</p>
<div class="tbl"><table><tr><th>Room</th><th>Isolated by</th><th>Effort</th><th>Thrown away in</th></tr><tr><td>Your computer, with rules</td><td>rules</td><td>none</td><td>not at all</td></tr><tr><td>Sandbox</td><td>the operating system</td><td>one command</td><td>not needed</td></tr><tr><td>Container</td><td>a system of its own, shared core</td><td>an hour, once</td><td>seconds</td></tr><tr><td>Virtual machine</td><td>a computer in the computer</td><td>half a day</td><td>minutes</td></tr><tr><td>Cloud machine</td><td>a different computer</td><td>an account</td><td>by itself</td></tr></table></div>
<p>A dev container (a <code>.devcontainer</code> folder in the project) describes the room in a file. Then everybody has the same one, including the agent. How containers work inside is taught in the <a href="../devops/index.html">DevOps course</a>.</p>
`
    },
    {
      heading: 'What must not come in',
      html: `
<p>A room is only as harmless as what's inside it. If you hang your whole home folder into the container because it's convenient, you've got a container with your whole home folder. So:</p>
<ul><li>Only the project goes in, as a copy or a clone</li><li>No real keys. If it needs one, then one that can do little and expires soon</li><li>What comes out is a <b>branch</b>, and that gets reviewed like any other</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'containers-and-cloud-1',
      title: 'Two hours alone',
      instructions: `<p>You want to have a large update tried out overnight, with all questions switched off.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'On your computer, but you stay awake and look at the screen every ten minutes', why: 'Then you could answer the questions as well.' },
      { text: 'In a container or a cloud machine, with a clone of the project and without keys', why: 'In the morning, there\'s a branch or nothing. Both are fine.' },
      { text: 'On your computer, with "bypass"', why: 'One misunderstanding, and it\'s not only the project.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When is "bypass" acceptable?', options: ['In a room without secrets that you can throw away', 'When you\'re in a hurry and have made a backup this week', 'When the task is small'], answer: 0, explain: 'There, the worst case is boring.' },
    { q: 'You hang your home folder into the container. What do you gain?', options: ['Convenience and safety: your files are there, and nothing can happen to them', 'Almost nothing. Now the container can reach everything again', 'A faster agent'], answer: 1, explain: 'A room is only as harmless as what\'s in it.' },
    { q: 'In what form does the result come out of the room?', options: ['As a finished change on main', 'As a promise', 'As a branch that gets reviewed'], answer: 2, explain: 'Freedom inside, a check at the door.' }
  ],
  project:
  {
    id: 'containers-and-cloud-p',
    title: 'Your throwaway room',
    instructions: `<p>Set up a place for bold work, or plan it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which kind of room, and why?', placeholder: '...', rows: 4 }, { label: '2. What goes in, what deliberately doesn\'t?', placeholder: '...', rows: 4 }, { label: '3. How does the result come out?', placeholder: '...', rows: 4 }, { label: '4. How long does it take to throw it away and make it anew?', placeholder: '...', rows: 4 }, { label: '5. The first thing that you\'ll try in it', placeholder: '...', rows: 4 }],
    checklist: ['There\'s nothing in it that I\'d miss', 'Making it anew takes one command'],
    model: `<p><b>Kind:</b> dev container, because I've got Docker anyway.</p>
<p><b>In:</b> a clone. <b>Not:</b> ~/.ssh, .env, the photos.</p>
<p><b>Out:</b> as a branch through <code>git bundle</code>, or a push to my own copy.</p>
<p><b>Anew:</b> 40 seconds.</p>
<p><b>First:</b> update everything to the newest versions, and see what breaks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
