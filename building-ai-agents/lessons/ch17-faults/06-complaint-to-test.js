window.LESSONS.push({
  id: 'complaint-to-test',
  title: 'From complaint to test',
  summary: 'Making each live failure count.',
  sections: [
    {
      heading: 'Never twice for the same reason',
      html: `
<p>Lin complains. You repair the fault, apologise, done. Three weeks later, somebody changes a rule, and the fault's back. Lin complains again, and is right to be even angrier.</p>
<p>What was missing is one step: turning the complaint into a <b>test</b> that stays.</p>
`
    },
    {
      heading: 'Six steps',
      html: `
<ol><li><b>Collect.</b> Complaint, thumbs down, a correction by Rosa, a stopped run. With the number of the run</li><li><b>Read the record.</b> Find the first wrong step, choose the drawer (17.2)</li><li><b>Write the test first</b>, before the repair. It has to <b>fail</b> now. If it's green straight away, you haven't caught the fault</li><li><b>Repair.</b> One change</li><li><b>Measure.</b> The new test green several times in a row, and nothing else has become worse</li><li><b>Keep it.</b> The test goes into the collection "can it still do this?" and guards from now on</li></ol>
<p>And then tell Lin. "That can't happen again, we've built in a check" is one of the best sentences a workshop can say. If it's true.</p>
<p>Not quite 100%. For a fault that's really expensive, a rule isn't enough: put it into the gate as well (Lesson 13.3).</p>
`,
      examples: [
        { caption: 'The whole round', code: `from spoke import Shop, Model, Agent

rules = "You are Pip. Today is 2027-01-04."
suite = {}

def trials(test, n=60):
    message, grade = test
    good = 0
    for seed in range(n):
        shop = Shop()
        run = Agent(Model(seed=seed, size="big"), rules, shop).run(message)
        good += grade(shop, run)
    return good / n

suite["simple-puncture"] = ("Please book me in for a puncture on Friday at 14:00. I am Noor Haddad.", lambda shop, run: len(shop.bookings) == 4)
print("before:", {k: f"{trials(t):.0%}" for k, t in suite.items()})

# 3. Lin's complaint becomes a test. It must fail first.
suite["lin-2027-01-06"] = ("Can I come on Friday for a new chain? I am Lin Wei.", lambda shop, run: len(shop.bookings) == 3)
print("test:  ", {k: f"{trials(t):.0%}" for k, t in suite.items()})

# 4. One change.  5. Measure everything.
rules += " Check the stock. If a part is missing, do not book."
print("after: ", {k: f"{trials(t):.0%}" for k, t in suite.items()})` }
      ]
    },
    {
      heading: 'Not every complaint becomes a test',
      html: `
<p>Some are about something that isn't wrong ("You're closed on Sundays!"). Some come up for the tenth time: then the test exists already, and the question is why it was green. And before a real conversation goes into a test, take out names, numbers and addresses. It'll stay in there for years.</p>
`
    }
  ],
  exercises: [
    {
      id: 'complaint-to-test-1',
      title: 'Only one test for each cause',
      instructions: `<p>Write <code>take_in(suite, complaint)</code>. <code>suite</code> is a dictionary from name to <code>{"message", "from": [run numbers]}</code>. <code>complaint</code> has <code>run</code>, <code>cause</code>, <code>message</code>, <code>names</code> (list of names in the message). Rules:</p>
<ul><li>The name of the test is the cause in lower case, with <code>-</code> instead of spaces</li><li>If there's already a test with this name, only add the run number to <code>from</code> (not twice)</li><li>Otherwise create it. In the message, replace each name from <code>names</code> with <code>"Customer"</code></li><li>Give back <code>"new"</code>, <code>"known"</code> (number added) or <code>"nothing"</code> (the number was already there)</li></ul>`,
      starter: `def take_in(suite, complaint):
    return "nothing"

suite = {}
print(take_in(suite, {"run": 4471, "cause": "Chain missing", "message": "I'm Lin Wei. Chain on Friday?", "names": ["Lin Wei"]}), suite)
`,
      hint: '<code>text = text.replace(name, "Customer")</code> for each name.',
      solution: `def take_in(suite, complaint):
    name = complaint["cause"].lower().replace(" ", "-")
    if name in suite:
        if complaint["run"] in suite[name]["from"]:
            return "nothing"
        suite[name]["from"].append(complaint["run"])
        return "known"
    text = complaint["message"]
    for person in complaint["names"]:
        text = text.replace(person, "Customer")
    suite[name] = {"message": text, "from": [complaint["run"]]}
    return "new"

suite = {}
print(take_in(suite, {"run": 4471, "cause": "Chain missing", "message": "I'm Lin Wei. Chain on Friday?", "names": ["Lin Wei"]}), suite)
`,
      tests: `C = {"run": 1, "cause": "Chain missing", "message": "I'm Lin Wei, says Lin Wei to Noor.", "names": ["Lin Wei", "Noor"]}
def three():
    s = {}; r = [take_in(s, C), take_in(s, {**C, "run": 2, "message": "other"}), take_in(s, {**C, "run": 2})]
    assert_equal(r, ["new", "known", "nothing"]); assert_equal(s, {"chain-missing": {"message": "I'm Customer, says Customer to Customer.", "from": [1, 2]}})
test("New, known, nothing", three)
def two():
    s = {}; take_in(s, C); take_in(s, {**C, "cause": "Closed on Sunday"}); assert_equal(sorted(s), ["chain-missing", "closed-on-sunday"])
test("Another cause, another test", two)
`
    }
  ],
  quiz: [
    { q: 'When do you write the test?', options: ['After the repair', 'Before it, and it must fail first', 'Once a year'], answer: 1, explain: 'A test that\'s green at once hasn\'t caught the fault.' },
    { q: 'The fault\'s been repaired. Why keep the test?', options: ['For decoration', 'Because the number of tests shows how much work has gone into the agent', 'So that the next change can\'t bring it back unnoticed'], answer: 2, explain: 'That\'s how your collection grows out of real cases.' },
    { q: 'What do you take out before a real conversation becomes a test?', options: ['Names, telephone numbers, addresses', 'The question', 'The typing mistakes and everything else that would make it harder to read'], answer: 0, explain: 'The typing mistakes are valuable. The names are private.' }
  ],
  project:
  {
    id: 'complaint-to-test-p',
    title: 'Your round',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How does a complaint reach you, and does it contain the number of the run?', placeholder: '...', rows: 4 }, { label: '2. Who reads the record, and by when?', placeholder: '...', rows: 4 }, { label: '3. The test for your last complaint', placeholder: '...', rows: 4 }, { label: '4. Who tells the person that it\'s been fixed?', placeholder: '...', rows: 4 }],
    checklist: ['The test fails before the repair'],
    model: `<p><b>1:</b> a button "That's wrong" under each answer. It sends the number.</p>
<p><b>2:</b> Karin, on Sundays.</p>
<p><b>3:</b> "Is the water on at the end of October?" Expected: no, off since 1 October.</p>
<p><b>4:</b> Karin, on the notice board: "Corrected: ..."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
