window.LESSONS.push({
  id: 'making-it-pleasant',
  title: 'Making it pleasant',
  summary: 'Design pass, phone, slow network, words.',
  sections: [
    {
      heading: 'It works. But does it feel good?',
      html: `
<p>Now a round in which <b>nothing new is added</b>. With the phone in your hand, on the market square, with two bars of signal. Four questions:</p>
<ol><li><b>The first five seconds:</b> do you understand where you are and what you can do?</li><li><b>The thumb:</b> can everything be reached and hit with one hand?</li><li><b>The bad network:</b> is there something after two seconds? What happens if you press twice?</li><li><b>The words:</b> does it speak like Mara, or like a computer?</li></ol>
<div class="tbl"><table><tr><th>Written by the agent</th><th>In Mara's words</th></tr><tr><td>"Order successfully submitted!"</td><td>"See you on Saturday, Ada!"</td></tr><tr><td>"Invalid input"</td><td>"The phone number is missing"</td></tr><tr><td>"No items available"</td><td>"The rye's all gone. There's still spelt"</td></tr><tr><td>"Session expired"</td><td>"Please sign in again, your basket is still here"</td></tr></table></div>
`
    },
    {
      heading: 'How to brief that',
      html: `
<p>Not "make it nicer". Rather, a list from a real walk: "On Bea's phone (320 pixels), the plus sign is too small for a thumb: at least 44 pixels. After pressing Order, nothing happens for two seconds: show 'One moment ...' straight away, and lock the button. Replace these six sentences: ..."</p>
<p>Everything on one list, one round, then look once more. <b>Not twenty tiny messages</b> ("a little more to the left ...").</p>
`
    }
  ],
  exercises: [
    {
      id: 'making-it-pleasant-1',
      title: 'Pressed twice in the bad network',
      instructions: `<p>Ada presses "Order", nothing happens, so she presses again. And again. The page has to say something straight away, and only send it once.</p>`,
      kind: 'code',
      files: {
      'button.js': `// send(order, done) is slow: it calls done('ok') or done('error') later
function orderButton(send) {
  const b = { label: 'Order', locked: false };
  b.press = (order) => {
    send(order, () => {});
  };
  return b;
}`
    },
      goals: [
      { t: 'While it\'s being sent: a different label, locked, and pressing again sends nothing', js: `let n = 0; const b = orderButton(() => { n++; }); b.press({}); b.press({}); b.press({}); return n === 1 && b.locked === true && b.label !== 'Order' && b.label.length > 3;` },
      { t: 'Went well: a friendly sentence with "Saturday", and it stays locked', js: `let d; const b = orderButton((o, done) => { d = done; }); b.press({}); d('ok'); return /saturday/i.test(b.label) && b.locked === true;` },
      { t: 'Went wrong: it says so and can be pressed again, with success the second time', js: `let d, n = 0; const b = orderButton((o, done) => { n++; d = done; }); b.press({}); d('error'); const free = b.locked === false && /again/i.test(b.label); b.press({}); d('ok'); return free && n === 2 && /saturday/i.test(b.label);` },
      { t: 'The same order carries the same <code>token</code> on every attempt, so that the server recognises doubles', js: `const seen = []; let d; const b = orderButton((o, done) => { seen.push(o.token); d = done; }); b.press({}); d('error'); b.press({}); const c = orderButton((o) => { seen.push(o.token); }); c.press({}); return seen.length === 3 && !!seen[0] && seen[0] === seen[1] && seen[2] !== seen[0];` }
    ],
      done: 'It answers at once, sends once, and even if the network plays a trick, the server recognises the double.',
      hint: 'The token is made once for each button (<code>String(Math.random())</code> is enough here), and is passed on with <code>{ ...order, token }</code>.',
      solution: `=== button.js
// send(order, done) is slow: it calls done('ok') or done('error') later
function orderButton(send) {
  const token = String(Math.random()).slice(2);
  const b = { label: 'Order', locked: false };
  b.press = (order) => {
    if (b.locked) return;
    b.locked = true;
    b.label = 'One moment ...';
    send({ ...order, token }, (result) => {
      if (result === 'ok') {
        b.label = 'See you on Saturday!';
      } else {
        b.locked = false;
        b.label = 'That didn\\'t work. Try again';
      }
    });
  };
  return b;
}`
    }
  ],
  quiz: [
    { q: 'What isn\'t done in this round?', options: ['Adding new features', 'Changing words', 'Making buttons bigger'], answer: 0, explain: 'Polishing what\'s there.' },
    { q: 'Which message is the best?', options: ['"Error 422: validation failed"', '"Invalid input"', '"The phone number is missing"'], answer: 2, explain: 'What\'s missing, in the words of the people.' },
    { q: 'How do you pass on your observations to the agent?', options: ['Twenty tiny messages, one after the other', 'One list with places, sizes and the new sentences', '"Make it more pleasant"'], answer: 1, explain: 'One round, then look once more.' }
  ],
  project:
  {
    id: 'making-it-pleasant-p',
    title: 'Your walk',
    instructions: `<p>Go for a walk with your project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where were you, with which device?', placeholder: '...', rows: 4 }, { label: '2. What was the first thing that annoyed you?', placeholder: '...', rows: 4 }, { label: '3. Five sentences, before and after', placeholder: '...', rows: 4 }, { label: '4. The list for the agent, in one message', placeholder: '...', rows: 4 }, { label: '5. Whom did you watch using it, without helping?', placeholder: '...', rows: 4 }],
    checklist: ['Nothing new was added', 'I\'ve watched somebody without saying anything'],
    model: `<p><b>Where:</b> in the church hall, no signal at the back, old Android.</p>
<p><b>Annoyed:</b> after "Passed on", nothing happened. I pressed three times.</p>
<p><b>Sentences:</b> "Update successful" became "Anna has the key now".</p>
<p><b>List:</b> seven points, one message, one round.</p>
<p><b>Watched:</b> the caretaker looked for the button "Lost". There isn't one yet!</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
