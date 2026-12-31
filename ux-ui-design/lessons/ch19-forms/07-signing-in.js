window.LESSONS.push({
  id: 'signing-in',
  title: 'Signing in',
  summary: 'Guest, password, passkey, forgotten.',
  sections: [
    {
      heading: '"Please create an account"',
      html: `
<p>A ferry in 20 minutes, two children, two bicycles, and the page says: "Register to continue." Marek needs a <b>ticket</b>, not a relationship.</p>
<p><b>Guest first.</b> Offer an account when it has a benefit, best <b>after</b> the purchase: "Would you like to save this for next time? One touch."</p>
`
    },
    {
      heading: 'The ways compared',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>Good</th><th>Bad</th></tr><tr><td><b>Guest</b></td><td>quickest</td><td>nothing saved</td></tr><tr><td><b>Code or link by email</b></td><td>nothing to remember</td><td>you have to switch to your mail</td></tr><tr><td><b>Password</b></td><td>everybody knows it</td><td>forgotten, stolen, used twice</td></tr><tr><td><b>Passkey</b></td><td>one look or finger, protects against phishing</td><td>still new for some, explain it</td></tr><tr><td><b>"Sign in with ..."</b> (Apple, Google)</td><td>quick</td><td>"Which one did I use last time?"</td></tr></table></div>
<p>A <b>passkey</b> is a digital key on your device that you release with your face, finger or PIN. There's no password that could be stolen from the server. By the end of 2026, Apple, Google and Microsoft support it everywhere (checked in December 2026). Always offer a second way for new or lost devices.</p>
`
    },
    {
      heading: 'Passwords: what\'s current',
      html: `
<p>The US authority NIST, whose advice many follow, says today: <b>length counts</b> (allow long ones, 64 characters and more), <b>no</b> strange rules ("a capital letter, a digit, a special character"), <b>no</b> forced change every 90 days, compare with lists of stolen passwords, allow pasting. WCAG 2.2 adds: signing in mustn't demand a memory test or a puzzle <b>without an alternative</b>.</p>
`
    },
    {
      heading: 'Small words, great effect',
      html: `
<ul><li><b>"Email or password is incorrect"</b> instead of "This account doesn't exist": otherwise strangers find out who's registered.</li><li>Keep the email that's been typed in when moving to "Forgotten?".</li><li><b>"Stay signed in"</b> with a clear consequence: "On this phone for 90 days."</li><li>After signing in, <b>go back to where people were.</b> Not to the start page.</li></ul>
`,
      tip: 'Forget your password deliberately and time how long it takes until you\'re in again. That\'s the way that thousands of people take.'
    }
  ],
  exercises: [
    {
      id: 'signing-in-1',
      title: 'The ways to the ticket',
      instructions: `<p>At the moment, everybody has to create an account before paying. Change the lines so that people can pay without one, and are offered the account only after they have their ticket.</p>`,
      kind: 'flow',
      flow: `choose screen "Choose the sailing"
force screen "Create an account"
pay screen "Pay"
ticket screen "Ticket"
back end "On the ferry"
choose > force
force > pay
pay > ticket`,
      add: false, lock: ['choose', 'force', 'pay', 'ticket', 'back'],
      goals: [
      { t: 'From the sailing, you go straight to paying', f: function (s, h) { return (h.link('choose', 'pay')); } },
      { t: 'No account before paying', f: function (s, h) { return (!h.reach('force', 'pay') && !h.link('choose', 'force')); } },
      { t: 'The account is offered after the ticket', f: function (s, h) { return (h.link('ticket', 'force')); } },
      { t: 'With and without an account, everybody gets on the ferry', f: function (s, h) { return (h.link('ticket', 'back') && h.link('force', 'back')); } }
    ],
      hint: 'Take away the two lines around "Create an account", then draw: sailing to pay, ticket to account, ticket to ferry, account to ferry.',
      solution: `cut choose force
cut force pay
choose > pay
ticket > force
ticket > back
force > back`
    },
    {
      id: 'signing-in-2',
      title: 'Marek has bought as a guest and is looking for the ticket',
      instructions: `<p>What does the page "Find my ticket" need?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An account', why: 'There isn\'t one.' },
      { text: 'Email and booking number, plus "Send me the ticket again"', why: 'Both are in the email, or in the head.' },
      { text: 'The card number', why: 'Never ask for that.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When do you best offer an account?', options: ['Before the first page', 'After the first purchase, when the benefit is clear', 'As soon as somebody has put a ticket into the basket, before the payment'], answer: 1, explain: 'Guest first.' },
    { q: 'What\'s a passkey?', options: ['An especially long password', 'A code that\'s sent by text message', 'A key on your device that you release with face, finger or PIN'], answer: 2, explain: 'There\'s nothing that could be guessed or stolen from the server.' },
    { q: 'Which password rule is considered outdated?', options: ['Changing it every 90 days', 'Allowing long passwords', 'Comparing the password with lists of passwords that have been stolen'], answer: 0, explain: 'It leads to "Summer1", "Summer2" ...' }
  ],
  project:
  {
    id: 'signing-in-p',
    title: 'Ways in',
    instructions: `<p>Design signing in for your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Who comes how often, on which device?', placeholder: '...', rows: 4 }, { label: 'Is an account needed at all? From when on?', placeholder: '...', rows: 4 }, { label: 'Which way first, which second?', placeholder: '...', rows: 4 }, { label: 'What happens if somebody has forgotten, or lost the phone?', placeholder: '...', rows: 4 }, { label: 'The three most important texts', placeholder: '...', rows: 4 }],
    checklist: ['There\'s something useful to see without an account', 'I tried out "forgotten" in another app and timed it'],
    model: `<p><b>Who:</b> six people in the house, once a week, always on the same phone.</p>
<p><b>Account:</b> not for looking. The invitation link shows the week. Only for ticking off: a name.</p>
<p><b>First:</b> link by message. <b>Second:</b> passkey for whoever manages the house.</p>
<p><b>Lost:</b> somebody else in the house sends a new link.</p>
<p><b>Texts:</b> "You're in Lime Street 4. Who are you?" "The link was used by somebody else. Ask Jo for a new one." "Stay signed in on this phone."</p>
<p><b>Timed:</b> 4 minutes 10 for my electricity provider.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
