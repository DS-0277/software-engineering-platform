window.LESSONS.push({
  id: 'question-to-plan',
  title: 'From question to plan',
  summary: 'Sub-questions, and what counts as an answer.',
  sections: [
    {
      heading: 'The first of five kinds of agent',
      html: `
<p>In this part of the course, every chapter builds one small working agent of its kind: research, browser, voice, data, code. Everything from the last chapters comes back: tools, planning, memory, checks, tests.</p>
<p>We'll begin with the most widespread one. A research agent gets a question, searches, reads, and writes a report. You've already seen the parts in Chapter 10. New is the <b>scale</b>: not one lookup but fifty, not one source but twenty that contradict each other.</p>
`
    },
    {
      heading: 'Rosa\'s question',
      html: `
<p>> "Velo Direct offers a new chain, the EverChain. It costs $41 instead of $28 and is supposed to last three times as long. Should we switch?"</p>
<p>If you type this straight into a search box, you find advertising. The question can't be searched for. It has to be <b>taken apart</b> into questions that can:</p>
<ul><li>How long does the CH-11 last with us? (own notes)</li><li>How long does the EverChain last, according to somebody who <b>isn't</b> selling it?</li><li>Under which conditions? Rain, salt, cargo bikes?</li><li>Does it fit our customers' bikes?</li><li>What does the fitting cost in either case?</li></ul>
`
    },
    {
      heading: 'What counts as an answer?',
      html: `
<p>Before the first search, write down what the end looks like. Otherwise the agent reads for ever, or stops after the first page:</p>
<ul><li><b>The decision</b> it's about: switch, yes or no</li><li><b>What would tip it</b>: "If it lasts at least one and a half times as long, it pays off"</li><li><b>What counts as proof</b>: measured, at most two years old, not from the seller</li><li><b>When it's over</b>: every sub-question has an answer with a source, or "not found" after an honest search</li></ul>
<p>One small sum before the research, and the question has changed: it doesn't have to be three times. One and a half is enough. So it's not "is the advertising right?" but "does it last clearly longer than 3,800 km with us?"</p>
`,
      examples: [
        { caption: 'When does it pay off?', code: `def cost_per_1000_km(price, fitting, km):
    return round((price + fitting) / km * 1000, 2)

old = cost_per_1000_km(28, 20, 3000)
print("CH-11, 3,000 km:", old)
for times in (1.0, 1.2, 1.3, 1.5, 2.0, 3.0):
    new = cost_per_1000_km(41, 20, 3000 * times)
    print(f"EverChain, lasts {times} times as long: {new:6} {'pays off' if new < old else 'does not'}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'question-to-plan-1',
      title: 'A plan with a finish line',
      instructions: `<p>Write the class <code>Research(questions, enough=1)</code>. <code>questions</code> is a list of texts. <code>found(question, answer, source)</code> notes an answer. <code>gave_up(question)</code> marks a question as "not found". <code>open()</code> gives back the questions, in their order, that have fewer than <code>enough</code> answers from <b>different</b> sources and haven't been given up. <code>finished()</code> gives back <code>True</code> if nothing's open. An unknown question raises a <code>KeyError</code>.</p>`,
      starter: `class Research:
    def __init__(self, questions, enough=1):
        self.questions = questions

    def open(self):
        return self.questions

    def finished(self):
        return False

r = Research(["How long does it last?", "Does it fit?"])
print(r.open(), r.finished())
`,
      hint: 'One set of sources for each question: <code>self.sources = {q: set() for q in questions}</code>. A set in itself ignores doubles.',
      solution: `class Research:
    def __init__(self, questions, enough=1):
        self.answers = {q: [] for q in questions}
        self.enough, self.lost = enough, set()

    def found(self, question, answer, source):
        self.answers[question].append((answer, source))

    def gave_up(self, question):
        self.answers[question]
        self.lost.add(question)

    def open(self):
        return [q for q, a in self.answers.items() if q not in self.lost and len({s for _, s in a}) < self.enough]

    def finished(self):
        return not self.open()

r = Research(["How long does it last?", "Does it fit?"])
print(r.open(), r.finished())
`,
      tests: `def one():
    r = Research(["a", "b"]); r.found("a", "3,000 km", "notes"); assert_equal((r.open(), r.finished()), (["b"], False)); r.gave_up("b"); assert_equal(r.finished(), True)
test("Found or given up", one)
def two():
    r = Research(["a"], enough=2); r.found("a", "x", "s1"); r.found("a", "y", "s1"); assert_equal(r.open(), ["a"]); r.found("a", "x", "s2"); assert_equal(r.open(), [])
test("The same source twice is one source", two)
test("A question that isn't in the plan", lambda: assert_raises(KeyError, lambda: Research(["a"]).found("z", "x", "s")))
test("The same for giving up", lambda: assert_raises(KeyError, lambda: Research(["a"]).gave_up("z")))
`
    }
  ],
  quiz: [
    { q: 'Why take the question apart first?', options: ['The question itself can\'t be searched for, its parts can', 'So that the report gets longer and shows how thoroughly the work was done', 'For the search engine\'s sake'], answer: 0, explain: 'And every part gets its own answer with a source.' },
    { q: 'When is the research over?', options: ['When the budget\'s used up, because you should always use all of it', 'After ten pages', 'When every sub-question has an answer with a source, or an honest "not found"'], answer: 2, explain: 'Written down before it begins.' },
    { q: 'What did the small sum achieve?', options: ['Nothing', 'It showed which result would tip the decision', 'It replaced the research'], answer: 1, explain: 'Not "three times?" but "one and a half times?"' }
  ],
  project:
  {
    id: 'question-to-plan-p',
    title: 'A question of your own',
    instructions: `<p>Something you've been wanting to know for a long time and that can't be answered with one search.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The question, and the decision behind it', placeholder: '...', rows: 4 }, { label: '2. Three to five sub-questions that can be searched for', placeholder: '...', rows: 4 }, { label: '3. What would tip the decision?', placeholder: '...', rows: 4 }, { label: '4. What counts as proof, what doesn\'t?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve done a small sum first, if one was possible'],
    model: `<p><b>1:</b> Is a rain barrel worth it for our plot?</p>
<p><b>2:</b> How much rain falls from May to September? How large is the shed roof? What does tap water cost with us? What does a barrel cost?</p>
<p><b>3:</b> if it's paid for itself in five years.</p>
<p><b>4:</b> the weather service, yes. The barrel's packaging, no.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
