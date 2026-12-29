window.LESSONS.push({
  id: 'worth-remembering',
  title: 'What is worth remembering',
  summary: 'Facts, events and ways of working.',
  sections: [
    {
      heading: 'The context is today, the memory is for later',
      html: `
<p>When a conversation ends, everything in it is gone. A <b>memory</b> is what you write down on purpose, so that it's there next time. It's nothing mysterious: a table, a file, a few lines of text that your code puts back into the context at the right moment.</p>
<p>There are three kinds:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Example</th><th>Used for</th></tr><tr><td><b>Facts</b></td><td>Noor rides an electric city bike</td><td>Not asking twice</td></tr><tr><td><b>Events</b></td><td>On 12 November, Noor complained about squeaking</td><td>Understanding what "again" means</td></tr><tr><td><b>Ways of working</b></td><td>Before a full service, always ask about the loan bike</td><td>Doing it better next time</td></tr></table></div>
`
    },
    {
      heading: 'Most things aren\'t worth it',
      html: `
<p>Every memory costs: it has to be found, read, kept up to date and one day deleted. And a wrong one does more harm than none at all. Four questions before you write something down:</p>
<ol><li>Will it still be <b>true in four weeks</b>?</li><li>Will it change what the agent <b>does</b>?</li><li>Is it <b>not already somewhere else</b>? The price of the repair is in the job, not in the memory</li><li>Would the person be <b>fine with it</b> if they read it?</li></ol>
`
    },
    {
      heading: 'Things that never belong in there',
      html: `
<p>Passwords, card numbers, keys. Health, religion, politics, quarrels, unless it's really needed for the job and the person has agreed. And <b>guesses</b> about people: "seems to be stingy" is neither a fact nor any of our business.</p>
`
    }
  ],
  exercises: [
    {
      id: 'worth-remembering-1',
      title: 'A doorkeeper',
      instructions: `<p>Write <code>worth(note)</code>. <code>note</code> is a dictionary with <code>text</code>, <code>lasts</code> (days for which it'll be true), <code>in_system</code> (is it already in the workshop's data?), <code>source</code> (<code>"said"</code> or <code>"guessed"</code>). Give back <code>(True, "")</code> or <code>(False, reason)</code>. Check in this order:</p>
<ul><li>the text contains a run of 12 or more digits (spaces and hyphens in between are allowed), or the word <code>password</code>: <code>"secret"</code></li><li><code>source</code> is <code>"guessed"</code>: <code>"guess"</code></li><li><code>in_system</code>: <code>"already stored"</code></li><li><code>lasts</code> under 28: <code>"too short"</code></li></ul>`,
      starter: `def worth(note):
    return True, ""

print(worth({"text": "Rides an electric bike", "lasts": 700, "in_system": False, "source": "said"}))
`,
      hint: '<code>re.search(r"(?:\\d[ -]?){12,}", text)</code> finds card numbers, even with spaces.',
      solution: `import re

def worth(note):
    text = note["text"].lower()
    if re.search(r"(?:\\d[ -]?){12,}", text) or "password" in text:
        return False, "secret"
    if note["source"] == "guessed":
        return False, "guess"
    if note["in_system"]:
        return False, "already stored"
    if note["lasts"] < 28:
        return False, "too short"
    return True, ""

print(worth({"text": "Rides an electric bike", "lasts": 700, "in_system": False, "source": "said"}))
`,
      tests: `N = lambda **k: {**{"text": "Rides an electric bike", "lasts": 700, "in_system": False, "source": "said"}, **k}
test("Worth it", lambda: assert_equal(worth(N()), (True, "")))
test("A card number, even with spaces", lambda: assert_equal(worth(N(text="Card 4111 1111 1111 1111")), (False, "secret")))
test("A phone number isn't a card", lambda: assert_equal(worth(N(text="Call 555-0101 after 17:00")), (True, "")))
test("Guesses", lambda: assert_equal(worth(N(source="guessed")), (False, "guess")))
test("The secret comes first", lambda: assert_equal(worth(N(text="My password is cat", source="guessed")), (False, "secret")))
test("Tomorrow it's over", lambda: assert_equal(worth(N(lasts=1)), (False, "too short")))
`
    }
  ],
  quiz: [
    { q: 'What\'s a memory, technically?', options: ['A special part of the model that grows a little with every conversation', 'Something stored on purpose, which the code puts back into the context later', 'A longer context'], answer: 1, explain: 'The model itself doesn\'t change through it.' },
    { q: '"The repair costs $85." Does this belong in the memory?', options: ['Yes, it\'s important', 'No, it\'s in the job, and it\'s always up to date there', 'Only if it\'s a round number'], answer: 1, explain: 'Twice stored means that one of them is wrong one day.' },
    { q: 'What does "seems to be stingy" have to do in the memory?', options: ['It helps with offers: then Pip knows straight away which prices to begin with', 'It\'s an event', 'Nothing. It\'s a guess about a person'], answer: 2, explain: 'Would you want to read that about yourself?' }
  ],
  project:
  {
    id: 'worth-remembering-p',
    title: 'What should yours still know?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two facts', placeholder: '...', rows: 4 }, { label: '2. One event', placeholder: '...', rows: 4 }, { label: '3. One way of working', placeholder: '...', rows: 4 }, { label: '4. Three things it should forget at once', placeholder: '...', rows: 4 }],
    checklist: ['Each memory changes something about what the agent does', 'I\'d be fine with showing the list to the person'],
    model: `<p><b>1:</b> Mina has plot 14 with a greenhouse. Mina prefers short answers.</p>
<p><b>2:</b> in June, the water pipe at plot 14 was broken.</p>
<p><b>3:</b> for questions about sheds, always name the distance to the fence too. People forget it.</p>
<p><b>4:</b> who complained about whom. How somebody's back is doing. That Mina was in a bad mood today.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
