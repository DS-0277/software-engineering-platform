window.LESSONS.push({
  id: 'two-pipelines',
  title: 'Two ways to build one',
  summary: 'Speech straight to speech, or a chain.',
  sections: [
    {
      heading: 'Half the customers ring up',
      html: `
<p>Rosa's phone rings forty times a day, mostly with greasy hands on the other end of the workshop. "Is my bike ready?" is a question that Pip can answer. So why not on the phone?</p>
<p>Because on the phone, nearly everything's different: there's no screen, no list, no going back and reading again. And above all: <b>silence is a mistake</b>. In a chat, five seconds are nothing. On the phone, after two seconds, somebody says "Hello? Are you still there?"</p>
`
    },
    {
      heading: 'Two ways to build it',
      html: `
<p><b>The chain</b>: speech to text, then your normal agent, then text to speech. Three parts, one after the other.</p>
<p><b>Straight through</b>: one model that takes in sound and gives out sound. No text in between.</p>
<div class="tbl"><table><tr><th></th><th>Chain</th><th>Straight through</th></tr><tr><td>You see</td><td>the text of each step</td><td>sound, and usually a transcript alongside</td></tr><tr><td>Checking, rules, trail</td><td>as with every other agent</td><td>harder: the decision is made inside</td></tr><tr><td>Tone of voice, hesitation</td><td>gets lost when turned into text</td><td>is heard</td></tr><tr><td>Changing a part</td><td>easy: another voice, another model</td><td>only the whole thing</td></tr><tr><td>Speed</td><td>each part adds something</td><td>often a little faster</td></tr><tr><td>Names and numbers</td><td>can be prepared with a word list</td><td>depends on the model</td></tr></table></div>
<p>(Checked in December 2026.) For a workshop with bookings and rules, the chain is mostly the better beginning: you already have the agent in the middle. For a conversation in which the tone counts, such as language practice, the other one.</p>
<p>Between people, there are about 200 milliseconds between question and answer. Nobody expects that from a phone agent. But below one second, it feels like a conversation, and above two, like a bad connection. The trick is <b>overlapping</b>: writing down while the caller's still speaking, and speaking the first sentence while the second's still being thought out.</p>
`,
      examples: [
        { caption: 'Where does the time go?', code: `CHAIN = [("notice that the caller has finished", 500), ("speech to text", 200), ("agent, first words", 600), ("text to speech, first sound", 200), ("phone line", 150)]

def silence(parts):
    return sum(ms for _, ms in parts)

print("chain, one after the other:", silence(CHAIN), "ms")
better = [("notice that the caller has finished", 250), ("speech to text", 0), ("agent, first words", 350), ("text to speech, first sound", 150), ("phone line", 150)]
print("overlapping, smaller model:", silence(better), "ms")
for (name, a), (_, b) in zip(CHAIN, better):
    print(f"  {name:38} {a:4} {b:4}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'two-pipelines-1',
      title: 'Speak in sentences',
      instructions: `<p>A chain is only quick if it doesn't wait for the whole answer. Write <code>pieces(stream)</code>. <code>stream</code> is a list of text snippets as they come from the model. Give back a list of the sentences that can be passed on to the voice. A sentence is finished as soon as <code>.</code>, <code>!</code> or <code>?</code> <b>followed by a space</b> has arrived (so that <code>$4.50</code> isn't torn apart). The rest comes at the end. Without spaces at the edges, no empty pieces.</p>`,
      starter: `def pieces(stream):
    return ["".join(stream)]

print(pieces(["Hello No", "or! Your bi", "ke is ready. It costs $4", ".50"]))
`,
      hint: 'Collect in <code>buffer</code>. While <code>re.search(r"[.!?] ", buffer)</code> finds something, cut it off.',
      solution: `import re

def pieces(stream):
    out, buffer = [], ""
    for snippet in stream:
        buffer += snippet
        while m := re.search(r"[.!?] ", buffer):
            out.append(buffer[:m.end()].strip())
            buffer = buffer[m.end():]
    if buffer.strip():
        out.append(buffer.strip())
    return out

print(pieces(["Hello No", "or! Your bi", "ke is ready. It costs $4", ".50"]))
`,
      tests: `test("Three sentences", lambda: assert_equal(pieces(["Hello No", "or! Your bi", "ke is ready. It costs $4", ".50"]), ["Hello Noor!", "Your bike is ready.", "It costs $4.50"]))
test("The end and the space arrive separately", lambda: assert_equal(pieces(["Yes.", " ", "Come by!"]), ["Yes.", "Come by!"]))
test("Several in one snippet", lambda: assert_equal(pieces(["A. B? C! "]), ["A.", "B?", "C!"]))
test("Nothing", lambda: assert_equal(pieces(["", " "]), []))
`
    }
  ],
  quiz: [
    { q: 'What does the chain consist of?', options: ['Speech to text, agent, text to speech', 'Three agents that listen, think and speak, and ring each other up in between', 'Three telephones'], answer: 0, explain: 'In the middle is the agent you already know.' },
    { q: 'Why does a workshop often begin with the chain?', options: ['It\'s always faster, because each of the three steps has only a small job', 'Every step can be read, checked and exchanged', 'It sounds better'], answer: 1, explain: 'Rules, gate and trail work as before.' },
    { q: 'How does a chain get faster?', options: ['By speaking faster', 'By leaving out the rules, because the model has to read them again in each turn', 'By overlapping: speaking the first sentence while the rest\'s still being made'], answer: 2, explain: 'Nobody has to wait for the whole answer.' }
  ],
  project:
  {
    id: 'two-pipelines-p',
    title: 'Is it a job for the phone?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who would ring your agent up, and in which situation?', placeholder: '...', rows: 4 }, { label: '2. The three most frequent sentences', placeholder: '...', rows: 4 }, { label: '3. Chain or straight through, and why?', placeholder: '...', rows: 4 }, { label: '4. What would be better in writing?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve read the three sentences out loud'],
    model: `<p><b>1:</b> members standing at the gate with a watering can.</p>
<p><b>2:</b> "Is the water on?" "What's the code for the gate?" "Who's got the wheelbarrow?"</p>
<p><b>3:</b> chain, because the code for the gate needs a check.</p>
<p><b>4:</b> the rules about sheds.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
