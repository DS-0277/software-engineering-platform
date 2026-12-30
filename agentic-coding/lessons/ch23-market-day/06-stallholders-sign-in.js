window.LESSONS.push({
  id: 'stallholders-sign-in',
  title: 'Stallholders sign in',
  summary: 'Access for the people who sell.',
  sections: [
    {
      heading: 'Abel wants to change his prices',
      html: `
<p>Until now, you enter the products. That's not a permanent solution. Stallholders should do it themselves: their own products, their own orders, nothing else.</p>
<p><b>Signing in:</b> no passwords. Bea gets a text message with a link that's valid for fifteen minutes. The agent uses a proven library for that (Lesson 22.5).</p>
<p><b>Access:</b> the table is short: a stall sees and changes <b>only its own things</b>.</p>
<p>That's the riskiest change so far: money, people's phone numbers, strangers. So here, everything comes together: a plan first, abuse tests, a helper that only looks for holes, and <b>you read every line.</b></p>
`
    }
  ],
  exercises: [
    {
      id: 'stallholders-sign-in-1',
      title: 'Read every line',
      instructions: `<p>The agent delivers. The check is green. Read it like somebody who wants to get in.</p>`,
      kind: 'diff',
      files: {
      'src/login.js': `@@ make a link and use it @@
+export function makeLink(stall) {
+  const code = randomBytes(24).toString('hex'); ##? Long and really random. Good.
+  links.set(code, { stall: stall.id, until: Date.now() + 15 * 60 * 1000 });
+  console.log('login link', stall.phone, code); ##! The key is in the log :: Whoever can read the log can sign in as Bea, and has her number as well. The line was meant for trying it out.
+  sendText(stall.phone, \`\${SITE}/in/\${code}\`);
+}
+
+export function useLink(code) {
+  const l = links.get(code);
+  if (!l || l.until < Date.now()) return null; ##? Expired or unknown: nothing. Right.
+  return startSession(l.stall); ##! It can be used again :: "Only once" was ordered. links.delete(code) is missing. Whoever finds the message later can get in as well.
+}`,
      'src/pages/products.js': `@@ save a price @@
+app.post('/products/:id', signedIn, (req, res) => {
+  const p = products.get(req.params.id);
+  p.price = Number(req.body.price); ##! Whose product is it? :: signedIn only checks whether somebody is signed in. Bea can change Abel's prices. Missing: if (p.stall !== req.stall) return refuse(res);
+  products.save(p);
+  res.redirect('/products');
+});`,
      'test/login.test.js': `+test('Bea can change her price', () => {
+  const s = signInAs('honey');
+  expect(post(s, '/products/31', { price: 550 }).status).toBe(302);
+});
+
+test('an old link does not work', () => {
+  const code = linkFor('honey');
+  wait(16 * 60);
+  expect(useLink(code)).toBeNull();
+});
+
+test('Bea cannot change the price of Abel', () => {
+  const s = signInAs('honey');
+  const r = post(s, '/products/999', { price: 1 }); ##! Tests something else :: Product 999 doesn't exist. The test is green because nothing is found, not because it's forbidden. It should be Abel's rye, number 7.
+  expect(r.status).not.toBe(302);
+});`
    },
      brief: '<p>Ordered: stallholders sign in with a link by text message (valid for 15 minutes, only once) and can change <b>their own</b> products.</p><p>Four faults. All of them are in places where you\'d easily read over them.</p>',
most: 4,
      done: 'Four holes, all green. That\'s why one reads this kind of change line by line.',
      hint: 'Go through the order: 15 minutes, only once, only their own. And ask of the third test: why is it green?'
    }
  ],
  quiz: [
    { q: 'Which kind of change do you read line by line?', options: ['All of them, always', 'None, there are tests, after all', 'Those with access, money or people\'s data'], answer: 2, explain: 'Where a hole would be expensive.' },
    { q: 'An abuse test is green because the product doesn\'t exist. What\'s wrong with it?', options: ['It\'d also be green if the check were missing entirely', 'Nothing, green is green, and the product will come some time', 'It\'s too short'], answer: 0, explain: 'So: once red on purpose.' },
    { q: '"Only once" was ordered. How do you check that?', options: ['Believe the agent', 'A test that uses the same link twice', 'Wait for fifteen minutes'], answer: 1, explain: 'One sentence in the brief, one test.' }
  ],
  project:
  {
    id: 'stallholders-sign-in-p',
    title: 'Your riskiest change',
    instructions: `<p>Which change in your project deserves the full programme?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The change, and what could happen', placeholder: '...', rows: 4 }, { label: '2. Three abuse tests', placeholder: '...', rows: 4 }, { label: '3. The brief for a helper that only looks for holes', placeholder: '...', rows: 4 }, { label: '4. What did the helper find?', placeholder: '...', rows: 4 }, { label: '5. What did only you find?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve read every line of this change', 'Each abuse test has been red once'],
    model: `<p><b>Change:</b> the caretaker can remove people.</p>
<p><b>Tests:</b> Karl tries it. Somebody without signing in. The caretaker removes themself.</p>
<p><b>Brief:</b> "Look only at who may do what. For each address: what if I'm somebody else?"</p>
<p><b>Found:</b> the list of phone numbers could be seen without signing in.</p>
<p><b>Only me:</b> the caretaker could lock themself out.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
