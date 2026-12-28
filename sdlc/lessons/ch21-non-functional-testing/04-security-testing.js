window.LESSONS.push({
  id: 'security-testing',
  title: 'Security and vulnerability testing',
  summary: 'Access checks, bad input and known weaknesses.',
  sections: [
    {
      heading: 'Be the wrong person',
      html: `
<p>Functional tests ask: "Can Karim see his visit?" Security tests ask: "Can <b>Ada</b> see Karim's visit?" You take on the role of somebody who isn't supposed to do this.</p>
<p>The list of the most common weaknesses comes from OWASP. In the <b>Top 10 from 2025</b>, these are at the top:</p>
<ol><li><b>Broken access control:</b> somebody sees or does what they shouldn't</li><li><b>Security misconfiguration:</b> standard passwords, open storage, chatty error pages</li><li><b>Software supply chain failures:</b> a package with a hole or with poison in it</li><li><b>Cryptographic failures:</b> secrets that are badly protected or not at all</li><li><b>Injection:</b> text from outside becomes a command</li></ol>
`
    },
    {
      heading: 'Three kinds of tests that you can write tomorrow',
      html: `
<p><b>1. The rights table.</b> Who may do what? One test for each field, above all for every "no":</p>
<div class="tbl"><table><tr><th></th><th>Own visit</th><th>Someone else's visit</th><th>All visits of today</th></tr><tr><td>Not signed in</td><td>no</td><td>no</td><td>no</td></tr><tr><td>Customer</td><td>yes</td><td><b>no</b></td><td><b>no</b></td></tr><tr><td>Lena</td><td>yes</td><td>yes</td><td>yes</td></tr></table></div>
<p><b>2. Bad input.</b> <code>' OR 1=1 --</code>, <code>&lt;script&gt;</code>, <code>../../secrets</code>, a text with a million letters. Expected: it's refused or shown as text, and never carried out.</p>
<p><b>3. Known weaknesses.</b> Scanners compare your packages with lists of known holes (vulnerability scan). Every day, because the lists grow, even if your code doesn't change.</p>
`,
      tip: 'Make two test customers, Karim and Ada, and for every new page, try it out: sign in as Ada, use Karim\'s number. Thirty seconds that would have prevented half of all data leaks.'
    }
  ],
  exercises: [
    {
      id: 'security-testing-1',
      title: 'Tests for every "no"',
      instructions: `<p><code>canSee</code> decides who may see a visit. The team only tested the "yes". Write tests for the "no", and close the two holes.</p>
<p><b>The rule:</b> customers see only their own visits. Staff (<code>doctor</code>, <code>desk</code>) see all of them. Whoever isn't signed in (<code>null</code>) sees nothing. Somebody who has left (<code>active: false</code>) sees nothing either.</p>`,
      kind: 'code',
      files: {
      'access.js': `function canSee(user, visit) {
  if (user && user.role === 'customer') return visit.customer === user.id;
  return true;
}`,
      'access.test.js': `const visit = { id: 77, customer: 'karim' };

test('Karim sees his own visit', () => expect(canSee({ id: 'karim', role: 'customer', active: true }, visit)).toBe(true));
test('Lena sees it', () => expect(canSee({ id: 'lena', role: 'doctor', active: true }, visit)).toBe(true));`
    },
      goals: [
      { t: 'The rule is right for everybody, also for unknown roles', js: `const v = { id: 77, customer: 'karim' }, u = (id, role, active = true) => ({ id, role, active }); return canSee(u('karim', 'customer'), v) === true && canSee(u('ada', 'customer'), v) === false && canSee(null, v) === false && canSee(u('lena', 'doctor'), v) === true && canSee(u('paul', 'desk'), v) === true && canSee(u('old', 'doctor', false), v) === false && canSee(u('x', 'gardener'), v) === false;` },
      { t: 'At least three tests are about a "no", and they\'d find the old holes', js: `const all = src('access.js'), r1 = swap('access.js', all, "function canSee(user, visit) { if (user && user.role === 'customer') return visit.customer === user.id; return true; }"), r2 = swap('access.js', all, "function canSee(user, visit) { if (!user) return false; if (user.role === 'customer') return visit.customer === user.id; return ['doctor','desk'].includes(user.role); }"), r3 = swap('access.js', all, "function canSee(user, visit) { return !!user && user.active; }");
return T.length >= 5 && T.every(t => t.ok) && [r1, r2, r3].every(r => r.some(t => !t.ok));` }
    ],
      hint: 'Turn it round: everything is forbidden (<code>return false</code> at the end), and only what\'s listed is allowed. That\'s called "deny by default".',
      solution: `=== access.js
const STAFF = ['doctor', 'desk'];

// everything is forbidden that isn't expressly allowed
function canSee(user, visit) {
  if (!user || !user.active) return false;
  if (STAFF.includes(user.role)) return true;
  if (user.role === 'customer') return visit.customer === user.id;
  return false;
}
=== access.test.js
const visit = { id: 77, customer: 'karim' };

test('Karim sees his own visit', () => expect(canSee({ id: 'karim', role: 'customer', active: true }, visit)).toBe(true));
test('Lena sees it', () => expect(canSee({ id: 'lena', role: 'doctor', active: true }, visit)).toBe(true));
test('Ada doesn\\'t see Karim\\'s visit', () => expect(canSee({ id: 'ada', role: 'customer', active: true }, visit)).toBe(false));
test('who isn\\'t signed in sees nothing', () => expect(canSee(null, visit)).toBe(false));
test('who has left sees nothing', () => expect(canSee({ id: 'old', role: 'doctor', active: false }, visit)).toBe(false));`
    },
    {
      id: 'security-testing-2',
      title: 'Which of the weaknesses is it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Access', 'Configuration', 'Supply chain', 'Injection'],
      items: [
      { text: 'The number in the address is changed, and Karim\'s photo appears', bucket: 'Access', why: 'Place 1 on the list.' },
      { text: 'The storage with all photos is open to everybody', bucket: 'Configuration', why: 'One wrong tick.' },
      { text: 'A small package from the internet reads passwords', bucket: 'Supply chain', why: 'You brought it in yourself.' },
      { text: 'A note with <script> runs in Lena\'s browser', bucket: 'Injection', why: 'Text becomes a command.' },
      { text: 'The password of the test system is admin', bucket: 'Configuration', why: 'And it\'s reachable from outside.' },
      { text: 'A customer can call the address for "all visits"', bucket: 'Access', why: 'The button was hidden, the door was open.' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s at the top of the OWASP Top 10 from 2025?', options: ['Weak colours', 'Broken access control', 'Slow pages'], answer: 1, explain: 'Somebody sees or does what they aren\'t allowed to.' },
    { q: 'Why is it important to test the "no"?', options: ['Because a missing check never shows up in tests of the "yes"', 'Because "no" is shorter', 'It isn\'t'], answer: 0, explain: 'Everybody who may do it can. The question is who else.' },
    { q: 'Why do you scan your packages every day, although your code hasn\'t changed?', options: ['Out of habit', 'Because they change by themselves', 'Because new holes in old packages become known'], answer: 2, explain: 'The list grows, not your code.' }
  ],
  project:
  {
    id: 'security-testing-p',
    title: 'Your rights table',
    instructions: `<p>Make the rights table for your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The roles, also "not signed in" and "has left"', placeholder: '...', rows: 4 }, { label: '2. The things that need protection', placeholder: '...', rows: 4 }, { label: '3. The table with yes and no', placeholder: '...', rows: 4 }, { label: '4. Three "no" that you tried out. What happened?', placeholder: '...', rows: 4 }, { label: '5. When were your packages last scanned?', placeholder: '...', rows: 4 }],
    checklist: ['Everything that isn\'t listed is forbidden', 'The "no" were tried on the server, not on the page', 'It was my own product, or I had permission'],
    model: `<p><b>Roles:</b> stranger, member, helper, board, former member.</p>
<p><b>Protected:</b> addresses, fines, who has borrowed what.</p>
<p><b>Table:</b> members see their own loans, and only "taken" for others.</p>
<p><b>Tried:</b> as a member, opened <code>/loans/41</code>. <b>I could see who has the chainsaw!</b> Repaired.</p>
<p><b>Scan:</b> never. Now every Monday.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
