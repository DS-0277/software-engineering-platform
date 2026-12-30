window.LESSONS.push({
  id: 'holes-in-code',
  title: 'Holes in generated code',
  summary: 'Missing access checks, injection, open defaults.',
  sections: [
    {
      heading: 'It works, and it\'s open',
      html: `
<p>The most common security holes don't come from attackers in your project. They're in the code that the agent writes for you. It works, it looks good, and the door is open. Because you'd said: "Show the order", and not: "but only to the person it belongs to".</p>
<div class="tbl"><table><tr><th>Hole</th><th>How it shows</th></tr><tr><td>Missing access check</td><td><code>/order/77</code> shows other people's orders</td></tr><tr><td>Injection</td><td>Input gets built into an SQL query, a command or a page</td></tr><tr><td>Open defaults</td><td><code>cors: '*'</code>, debug mode on, admin/admin</td></tr><tr><td>Trusting the browser</td><td>The price comes from the form</td></tr><tr><td>Secrets in the page</td><td>A key in the JavaScript that everybody can read</td></tr><tr><td>Too much told</td><td>The error message shows the database query</td></tr></table></div>
<p>The first one is by far the most important: at OWASP, "Broken Access Control" has been number 1 for years. How web security works in detail is a course of its own. Here it's about finding the typical holes in the review.</p>
`
    },
    {
      heading: 'How to ask for it',
      html: `
<ul><li><b>Beforehand:</b> put the access rule into the brief. "Only the person who placed the order may see it. Everybody else gets 404"</li><li><b>As a test:</b> "Write a test in which Ben asks for Ada's order"</li><li><b>Afterwards:</b> a new session with a clear order: "Look for access without a check, for input in queries, for secrets. For each finding, a request that proves it." In Claude Code, there's <code>/security-review</code></li><li><b>With tools:</b> scanners for code and for packages, in the pipeline</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'holes-in-code-1',
      title: 'The security review',
      instructions: `<p>Ordered: <b>"A page on which a customer sees their order and can add a note."</b> Find the holes.</p>`,
      kind: 'diff',
      files: {
      'src/server/order-page.js': `+app.get('/order/:id', (req, res) => {
+  const o = db.get('SELECT * FROM orders WHERE id = ' + req.params.id); ##! SQL injection :: The number from the address is built straight into the query. "1 OR 1=1" is enough. Use a placeholder: WHERE id = ?
+  if (!o) return res.status(404).send('Not found'); ##? Right: no more is told than necessary.
+  res.send(page(o)); ##! Nobody checks whose order it is :: Whoever changes the number sees names, phone numbers and orders of others. It has to be compared with the customer who's signed in.
+});
+
+app.post('/order/:id/note', (req, res) => {
+  const { note, cents } = req.body;
+  db.run('UPDATE orders SET note = ?, cents = ? WHERE id = ? AND customer = ?', note, cents, req.params.id, req.user.id); ##! The price comes from the browser :: Nobody ordered that the price can be changed. Whoever sends cents=1 pays one cent.
+  res.redirect('/order/' + req.params.id);
+});`,
      'src/server/errors.js': `+app.use((err, req, res, next) => {
+  res.status(500).send('<pre>' + err.stack + '</pre>'); ##! The error tells everything :: File names, queries, versions: a map for attackers. Put it into the log, and show people a friendly sentence.
+});`,
      'src/pages/stall-orders.js': `   for (const o of orders) {
     html += '<li>' + o.qty + ' x ' + escape(o.item);
+    html += '<em>' + o.note + '</em></li>'; ##! The note isn't escaped :: Whoever writes a script into the note has it run on the computer of the stall, with the stall's sign-in. escape() is right there in the line above.
   }`
    },
      brief: '<p>Ordered: a customer sees <b>their own</b> order and can add a note for the stall. The stall reads the note on its page.</p>', most: 4,
      done: 'Five holes. And the page worked perfectly.',
      hint: 'Go through every place where something comes from outside: address, form, note. And ask at each output: who may see it?'
    }
  ],
  quiz: [
    { q: 'Which hole is the most common and the most dangerous?', options: ['Missing access checks: whoever changes the number sees other people\'s things', 'Slow pages: whoever sends enough requests can bring the whole shop to a standstill', 'Old colours'], answer: 0, explain: 'Number 1 at OWASP for years.' },
    { q: 'Where can a price come from?', options: ['From the form, it\'s the most convenient', 'Only from your own database', 'From the web address'], answer: 1, explain: 'The browser belongs to the customer. They can send whatever they like.' },
    { q: 'How do you make sure that Ben can\'t see Ada\'s order?', options: ['With a sentence in the brief: "Make sure that nobody sees foreign orders"', 'By hiding the link', 'With a test in which Ben asks for Ada\'s order and gets 404'], answer: 2, explain: 'The rule goes into the brief, the test proves it.' }
  ],
  project:
  {
    id: 'holes-in-code-p',
    title: 'Be the attacker',
    instructions: `<p>Attack your own project. (Only your own!)</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Change a number in an address. What do you see?', placeholder: '...', rows: 4 }, { label: '2. Write `<b>bold</b>` into every field. Where does it turn bold?', placeholder: '...', rows: 4 }, { label: '3. Send a request twice, or without being signed in', placeholder: '...', rows: 4 }, { label: '4. Look into the page\'s source code: what\'s in it that has no business there?', placeholder: '...', rows: 4 }, { label: '5. What became a test?', placeholder: '...', rows: 4 }],
    checklist: ['I only tested what belongs to me', 'Every finding is now a test or a repair'],
    model: `<p><b>Number:</b> <code>/answer/21</code> showed Karl's answer. Ouch.</p>
<p><b>Bold:</b> the name in the list. Repaired with escape.</p>
<p><b>Without signing in:</b> the export of addresses! It was only the link that was hidden.</p>
<p><b>Source code:</b> a comment with the name of the test server.</p>
<p><b>Tests:</b> three. "Somebody else's answer gives 404" is now the first in the file.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
