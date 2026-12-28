window.LESSONS.push({
  id: 'sign-in',
  title: 'Sign-in',
  summary: 'Building, open source or a paid service.',
  sections: [
    {
      heading: 'It looks like two fields and a button',
      html: `
<p>"Sign-in? I'll do that in an afternoon." Two fields, one button. Done.</p>
<p>Then comes: password forgotten. Email address changed. Somebody tries out 10,000 passwords. The phone with the second factor is lost. Two accounts for one person. Somebody wants their account deleted. A former employee can still get in.</p>
<p>Each of these is a door. And behind it lie all your data.</p>
`
    },
    {
      heading: 'Three ways',
      html: `
<div class="tbl"><table><tr><th></th><th>Build it yourself</th><th>Open source</th><th>Paid service</th></tr><tr><td>Examples</td><td>With the tools of your framework</td><td>Keycloak, Ory, Better Auth, Supabase Auth</td><td>Auth0, Clerk, Cognito, Entra</td></tr><tr><td>Effort at the start</td><td>Two to six weeks</td><td>Days</td><td>Hours</td></tr><tr><td>Who repairs holes?</td><td>You</td><td>The project, and you install it</td><td>They</td></tr><tr><td>Costs</td><td>Your time</td><td>Running it</td><td>Per user, sometimes suddenly a lot</td></tr><tr><td>Changing later</td><td>Easy</td><td>Medium</td><td>Ask: do you get the passwords (as hashes) out?</td></tr></table></div>
<p>The advice for nearly everybody: <b>don't invent it yourself.</b> Large frameworks bring a tested sign-in with them. That's not "building it yourself" but using somebody else's work.</p>
`
    },
    {
      heading: 'Fewer passwords',
      html: `
<p>A <b>passkey</b> is a key that lives on your phone or computer. You confirm with your finger or face. Nothing is typed in, so nothing can be stolen from a false page. Apple, Google and Microsoft all support it. Offer it, and keep a second way for people who lose their phone.</p>
<p>And for the clinic: does a customer who sends one photo a year need an account at all? A <b>link by email</b> that's valid for 15 minutes is enough. No password, no "forgotten".</p>
`,
      tip: 'Two things are different: <b>who are you?</b> (sign-in) and <b>what may you do?</b> (rights). You can buy the first. The second is your own rules, and always stays with you.'
    }
  ],
  exercises: [
    {
      id: 'sign-in-1',
      title: 'Who are you, or what may you do?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Who are you?', 'What may you do?'],
      items: [
      { text: 'Confirming with your fingerprint', bucket: 'Who are you?', why: 'Sign-in.' },
      { text: 'Lena sees all photos, a customer only their own', bucket: 'What may you do?', why: 'Rights.' },
      { text: 'A code by text message', bucket: 'Who are you?', why: 'The second factor.' },
      { text: 'Only Rosa may change prices', bucket: 'What may you do?', why: 'Rights.' },
      { text: '"Continue with Google"', bucket: 'Who are you?', why: 'Somebody else confirms who you are.' },
      { text: 'Paul may move a visit, but not delete it', bucket: 'What may you do?', why: 'Rights.' }
    ]
    },
    {
      id: 'sign-in-2',
      title: 'The new rule',
      instructions: `<p>Hana reads: "Passwords have to be changed every 90 days." Should we do that?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No password is needed at all.', why: 'Then you need another good way.' },
      { text: 'Yes, it\'s safer.', why: 'Then they\'re called "Summer2027!", "Autumn2027!".' },
      { text: 'No. Today\'s advice is: long, checked against lists of stolen ones, and only changed when there\'s a reason. And better still: a second factor or passkeys.', why: 'That\'s what the American standards institute NIST recommends too.' },
      { text: 'Every 30 days!', why: 'Then they\'re on a note on the screen.' }
    ],
      answer: 2,
      explain: 'Forced changes lead to weak passwords. Length and a second factor help.'
    }
  ],
  quiz: [
    { q: 'Why shouldn\'t you invent your sign-in yourself?', options: ['It\'s forbidden', 'Because it\'s full of small doors that others have already found and closed', 'Because it looks ugly'], answer: 1, explain: 'Use what your framework, an open project or a service brings along.' },
    { q: 'What always remains your own job?', options: ['The rights: who may do what', 'Storing passwords', 'The form'], answer: 0, explain: 'Nobody else knows the rules of your clinic.' },
    { q: 'What is a passkey?', options: ['A very long password', 'A key ring', 'A key on your device that you confirm with a finger, a face or a PIN'], answer: 2, explain: 'Nothing is typed in that could be stolen.' }
  ],
  project:
  {
    id: 'sign-in-p',
    title: 'Sign-in for your project',
    instructions: `<p>Decide who signs in, and how.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which kinds of people are there? Does each of them need an account?', placeholder: '...', rows: 4 }, { label: '2. Which way: framework, open source, service? Why?', placeholder: '...', rows: 4 }, { label: '3. What happens if somebody loses their access?', placeholder: '...', rows: 4 }, { label: '4. Rights: a small table, who may do what?', placeholder: '...', rows: 4 }, { label: '5. What happens when somebody leaves?', placeholder: '...', rows: 4 }],
    checklist: ['Not everybody has to have an account', 'There\'s a way back that attackers can\'t use easily', 'Leaving has been thought of'],
    model: `<p><b>Members:</b> link by email. No password. <b>Volunteers:</b> account with a second factor. <b>Visitors:</b> none, they only look.</p>
<p><b>Way:</b> what Django brings along.</p>
<p><b>Lost access:</b> members get a new link. Volunteers: Ana resets it, but only in person.</p>
<p><b>Rights:</b> members: their own loans. Volunteers: all loans. Ana: also members.</p>
<p><b>Leaving:</b> a list on the door: key, account, mailing list. All on the same day.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
