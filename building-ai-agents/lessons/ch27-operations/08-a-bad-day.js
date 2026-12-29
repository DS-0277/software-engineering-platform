window.LESSONS.push({
  id: 'a-bad-day',
  title: 'A bad day',
  summary: 'Stop, limit, repair, tell people.',
  sections: [
    {
      heading: 'Monday, 9:00',
      html: `
<p>Rosa rings: "Noor's here and says Pip has cancelled the appointment. Felix's as well. And nobody's asked for it."</p>
<p>What do you do first? Not: look for the cause. Not: improve the rules quickly. The order is:</p>
<ol><li><b>Stop.</b> The damage first. Is there a switch that only takes away <b>cancelling</b>? Then this one. If not: everything off</li><li><b>Limit.</b> Who's affected? Your trail knows: all <code>cancel_booking</code> since Friday (Lesson 11.1)</li><li><b>Put right.</b> Restore the appointments. Ring people up, before they're standing at the door</li><li><b>Then understand.</b> What's changed since Friday? A new version of the rules, a new model, a new guide page?</li><li><b>Learn.</b> The case becomes a test task (Lesson 17.6)</li></ol>
`
    },
    {
      heading: 'What has to be ready before',
      html: `
<p>On such a day, it's too late to build something. So beforehand:</p>
<ul><li><b>Switches in steps</b>: a single tool off, only suggestions, everything off. Tried out, not only planned</li><li><b>Yesterday's version</b>, back with one command: rules, tools, model <b>together</b> (Lesson 17.5)</li><li><b>A list</b>: who's rung up, who may stop it, what's said to customers</li><li><b>A text</b> for customers, half finished: "We've made a mistake ..."</li></ul>
`
    },
    {
      heading: 'Afterwards: no culprits',
      html: `
<p>Write down what happened, in the order of the clock. Then ask "why?" until something appears that you can change. "Mina put a page into the guide" isn't a cause. "A page in the guide can make Pip cancel appointments" is one. <b>Look for the gap, not for the person.</b></p>
<p>Three minutes, because the trail has the run number, the action and the version. Without them, you'd be on the phone all day.</p>
`,
      examples: [
        { caption: 'Find those affected', code: `TRAIL = [("Fri 17:02", "R-410", "book_repair", "B-214 Noor", 41), ("Sat 09:15", "R-422", "cancel_booking", "B-198 Lin", 42), ("Sat 11:40", "R-431", "part_stock", "CH-11", 42),
         ("Sun 10:05", "R-440", "cancel_booking", "B-214 Noor", 42), ("Sun 18:30", "R-451", "cancel_booking", "B-199 Felix", 42), ("Thu 10:00", "R-377", "cancel_booking", "B-187 Petra", 41)]
ASKED_FOR = {"R-377", "R-422"}                                         # in these runs, the customer really wrote "cancel"

affected = [t for t in TRAIL if t[2] == "cancel_booking" and t[1] not in ASKED_FOR]
print("affected:", [(when, what) for when, _, _, what, _ in affected])
print("version of the rules:", {v for *_, v in affected}, "| in use since Friday evening: 42")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'a-bad-day-1',
      title: 'A switch with steps',
      instructions: `<p>Write the class <code>Switch</code>. There are the levels <code>"normal"</code>, <code>"suggest"</code>, <code>"off"</code>, and beside them a set of single tools that are off. <code>level(name)</code> sets the level, <code>tool_off(name)</code> and <code>tool_on(name)</code> switch a tool. <code>may(tool, changes)</code> gives back a pair <code>(verdict, reason)</code>. <code>changes</code> says whether the tool changes something. In this order:</p>
<ul><li>level <code>off</code>: <code>("no", "Pip is switched off")</code></li><li>the tool is off: <code>("no", "NAME is switched off")</code></li><li>level <code>suggest</code> and <code>changes</code>: <code>("ask", "only suggestions at the moment")</code></li><li>otherwise <code>("yes", "")</code></li></ul>
<p>An unknown level raises a <code>ValueError</code>. <code>history</code> is a list of all the changes: <code>"level: off"</code>, <code>"off: NAME"</code>, <code>"on: NAME"</code>. If nothing changes, nothing's written down.</p>`,
      starter: `class Switch:
    def __init__(self):
        self.history = []

    def level(self, name):
        pass

    def tool_off(self, name):
        pass

    def tool_on(self, name):
        pass

    def may(self, tool, changes):
        return "yes", ""

s = Switch()
s.tool_off("cancel_booking")
print(s.may("cancel_booking", True), s.may("book_repair", True), s.history)
`,
      hint: 'A set for the tools that are off, and a text for the level.',
      solution: `class Switch:
    LEVELS = ("normal", "suggest", "off")

    def __init__(self):
        self.now, self.tools, self.history = "normal", set(), []

    def level(self, name):
        if name not in self.LEVELS:
            raise ValueError(f"No level {name}")
        if name != self.now:
            self.now = name
            self.history.append(f"level: {name}")

    def tool_off(self, name):
        if name not in self.tools:
            self.tools.add(name)
            self.history.append(f"off: {name}")

    def tool_on(self, name):
        if name in self.tools:
            self.tools.remove(name)
            self.history.append(f"on: {name}")

    def may(self, tool, changes):
        if self.now == "off":
            return "no", "Pip is switched off"
        if tool in self.tools:
            return "no", f"{tool} is switched off"
        if self.now == "suggest" and changes:
            return "ask", "only suggestions at the moment"
        return "yes", ""

s = Switch()
s.tool_off("cancel_booking")
print(s.may("cancel_booking", True), s.may("book_repair", True), s.history)
`,
      tests: `def one():
    s = Switch(); s.tool_off("cancel"); s.tool_off("cancel"); assert_equal([s.may("cancel", True), s.may("book", True), s.history], [("no", "cancel is switched off"), ("yes", ""), ["off: cancel"]]); s.tool_on("cancel"); s.tool_on("x"); assert_equal((s.may("cancel", True), s.history), (("yes", ""), ["off: cancel", "on: cancel"]))
test("A single tool", one)
def levels():
    s = Switch(); s.level("suggest"); r = [s.may("book", True), s.may("stock", False)]; s.level("off"); s.level("off"); r.append(s.may("stock", False)); assert_equal(r, [("ask", "only suggestions at the moment"), ("yes", ""), ("no", "Pip is switched off")]); assert_equal(s.history, ["level: suggest", "level: off"])
test("Levels", levels)
test("A typing error mustn't pass quietly", lambda: assert_raises(ValueError, lambda: Switch().level("of")))
`
    }
  ],
  quiz: [
    { q: 'Pip is cancelling appointments without being asked. What do you do first?', options: ['Look for the cause', 'Write better rules', 'Stop it: take away the cancelling, or switch everything off'], answer: 2, explain: 'Damage first, cause later.' },
    { q: 'What must be rolled back together?', options: ['Rules, tools and model', 'Only the rules, because they\'re the part that was changed most recently', 'Only the website'], answer: 0, explain: 'They were tested together.' },
    { q: '"Mina put a page into the guide." Is that the cause?', options: ['Yes, so talk to Mina and make sure that only Rosa may write in the guide', 'No: the gap is that a page in the guide can trigger cancellations', 'The cause doesn\'t matter'], answer: 1, explain: 'Look for the gap, not for the person.' }
  ],
  project:
  {
    id: 'a-bad-day-p',
    title: 'Your plan for a bad day',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your switches, from small to large', placeholder: '...', rows: 4 }, { label: '2. How do you find those affected in five minutes?', placeholder: '...', rows: 4 }, { label: '3. The text to those affected', placeholder: '...', rows: 4 }, { label: '4. Who\'s allowed to press the switch, without asking you?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve switched it off once on purpose, and looked at what happens'],
    model: `<p><b>1:</b> no more entering; photos only collected; everything off.</p>
<p><b>2:</b> the list of entries with date and version.</p>
<p><b>3:</b> "On Sunday, we entered a wrong reading for you. It's been corrected. You don't have to do anything."</p>
<p><b>4:</b> Karin, Mina and Omar, at any time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
