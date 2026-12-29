window.LESSONS.push({
  id: 'where-it-lives',
  title: 'Where the agent lives',
  summary: 'Website, messages, email, phone.',
  sections: [
    {
      heading: 'People don\'t come to the agent',
      html: `
<p>The best agent is of no use if nobody opens the page. Noor writes messages. Rosa lives in e-mail. Idris has greasy hands and can only talk. So the agent goes where the people are.</p>
<p>But each place has rules of its own.</p>
`
    },
    {
      heading: 'What differs',
      html: `
<div class="tbl"><table><tr><th></th><th>Website</th><th>Messages</th><th>E-mail</th><th>Phone</th></tr><tr><td><b>Answer expected within</b></td><td>seconds</td><td>minutes</td><td>hours</td><td>one second</td></tr><tr><td><b>Length</b></td><td>medium</td><td>1 to 3 sentences</td><td>a complete answer</td><td>one sentence</td></tr><tr><td><b>Buttons, tables</b></td><td>yes</td><td>few</td><td>links</td><td>none</td></tr><tr><td><b>Who is it?</b></td><td>signed in</td><td>phone number</td><td>sender, can be forged</td><td>number, can be forged</td></tr><tr><td><b>Several at once</b></td><td>tabs</td><td>one thread</td><td>threads</td><td>one thing after another</td></tr></table></div>
<p>Look at the row "Who is it?" An e-mail that comes "from Noor" needn't be from Noor. So in e-mail, Pip answers general questions, but sends private things only after a sign-in link (Lesson 13.5).</p>
`
    },
    {
      heading: 'One agent, several doors',
      html: `
<p>Build it so that the <b>core</b> knows nothing about the place: it gets a question and gives back an answer with parts (text, choices, table, link). For each place, there's a small <b>translator</b> that makes something fitting out of it.</p>
`,
      examples: [
        { caption: 'One answer, four translations', code: `ANSWER = {"text": "Your blue city bike is ready.", "price": 85, "choices": ["Collect today", "Collect tomorrow"], "link": "spokeandbell.example/j101"}

def website(a):
    return f"{a['text']} Price: \${a['price']}.  " + "  ".join(f"[{c}]" for c in a["choices"])

def messages(a):
    return f"{a['text']} \${a['price']}. " + " ".join(f"{n}: {c}" for n, c in enumerate(a["choices"], 1))

def email(a):
    return f"Hello,\\n{a['text']} It comes to \${a['price']}. We're open until 18:00.\\nChoose a time here: {a['link']}\\nPip, the AI assistant of Spoke & Bell"

def phone(a):
    return f"{a['text']} It comes to {a['price']} dollars. Would you like to {' or '.join(c.lower() for c in a['choices'])}?"

for place in (website, messages, email, phone):
    print(f"--- {place.__name__}\\n{place(ANSWER)}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'where-it-lives-1',
      title: 'Too long for a message',
      instructions: `<p>Write <code>split_message(text, limit)</code>. Long answers have to be divided into several messages, none longer than <code>limit</code>. Separate at paragraphs (<code>"\\n\\n"</code>) if possible, and put as many paragraphs as fit into one message (joined with <code>"\\n\\n"</code>). If a single paragraph is too long, separate it at spaces, as many words as fit. A single word that's longer than <code>limit</code> is cut hard. Empty paragraphs are left out.</p>`,
      starter: `def split_message(text, limit):
    return [text[i:i + limit] for i in range(0, len(text), limit)]

print(split_message("Hello Noor.\\n\\nYour bike is ready. It comes to 85 dollars.", 30))
`,
      hint: 'First divide everything into pieces that fit (a paragraph, or parts of one). Then collect greedily. Parts of the same long paragraph become messages of their own, but the last one can still take the next paragraph.',
      solution: `def pieces(paragraph, limit):
    out, now = [], ""
    for word in paragraph.split(" "):
        while len(word) > limit:
            if now:
                out.append(now)
                now = ""
            out.append(word[:limit])
            word = word[limit:]
        if now and len(now) + 1 + len(word) > limit:
            out.append(now)
            now = word
        else:
            now = f"{now} {word}" if now else word
    return out + ([now] if now else [])

def split_message(text, limit):
    out = []
    for paragraph in text.split("\\n\\n"):
        paragraph = paragraph.strip()
        if not paragraph:
            continue
        first, *rest = [paragraph] if len(paragraph) <= limit else pieces(paragraph, limit)
        if out and len(out[-1]) + 2 + len(first) <= limit:
            out[-1] += "\\n\\n" + first
        else:
            out.append(first)
        out += rest
    return out

print(split_message("Hello Noor.\\n\\nYour bike is ready. It comes to 85 dollars.", 30))
`,
      tests: `test("Fits into one", lambda: assert_equal(split_message("a\\n\\nb", 10), ["a\\n\\nb"]))
test("At paragraphs", lambda: assert_equal(split_message("aaaa\\n\\nbbbb\\n\\ncc", 8), ["aaaa", "bbbb\\n\\ncc"]))
test("At spaces", lambda: assert_equal(split_message("one two three four", 9), ["one two", "three", "four"]))
test("Hard, if there's no other way", lambda: assert_equal(split_message("abcdefghij", 4), ["abcd", "efgh", "ij"]))
test("Never too long, nothing lost", lambda: (lambda t: (assert_true(all(len(p) <= 20 for p in split_message(t, 20))), assert_equal(" ".join(split_message(t, 20)).split(), t.split())))("Hello Noor.\\n\\n\\n\\nYour bike is ready since this morning.\\n\\nBye"))
`
    }
  ],
  quiz: [
    { q: 'An e-mail "from Noor" asks for the last invoice. What does Pip do?', options: ['Send it straight away, because the name and the address in the mail are right', 'Send a sign-in link, because the sender can be forged', 'Delete it'], answer: 1, explain: 'Who\'s asking is a question for each door.' },
    { q: 'How do you build an agent for four places?', options: ['One core, and a small translator for each place', 'Four agents, each with rules, tools and a memory that fit its place', 'One text that fits everywhere'], answer: 0, explain: 'Then a correction to the core helps everywhere.' },
    { q: 'What\'s different on the phone compared with the website?', options: ['Nothing', 'There are more tables', 'One short sentence at a time, an answer within a second, no buttons'], answer: 2, explain: 'See Chapter 22.' }
  ],
  project:
  {
    id: 'where-it-lives-p',
    title: 'Your agent\'s doors',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where are your people already?', placeholder: '...', rows: 4 }, { label: '2. The same answer for two places', placeholder: '...', rows: 4 }, { label: '3. How do you know in each place who\'s writing?', placeholder: '...', rows: 4 }, { label: '4. What\'s not possible in one of the places?', placeholder: '...', rows: 4 }],
    checklist: ['The core of my agent doesn\'t know which door the question came through'],
    model: `<p><b>1:</b> in the club's messaging group, and older members on the phone.</p>
<p><b>2:</b> message: "Water's off from 1 November. More: link." Phone: "The water's off from the first of November. Is there anything else?"</p>
<p><b>3:</b> phone number against the list of members. For the bank details, that's not enough.</p>
<p><b>4:</b> on the phone, nobody can send a photo.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
