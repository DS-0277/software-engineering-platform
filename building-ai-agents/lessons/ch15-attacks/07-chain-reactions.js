window.LESSONS.push({
  id: 'chain-reactions',
  title: 'Small fault, large damage',
  summary: 'Loops and chain reactions, and how to break them.',
  sections: [
    {
      heading: 'Three hundred offers before breakfast',
      html: `
<p>At 6:00, the price import has a hiccup: chains now cost $2.80 instead of $28. Pip updates the price list. The offer agent sees the "price drop" and writes to 300 customers. The ordering agent sees 90 new orders and orders 90 chains. At 8:30, Rosa comes in with a coffee.</p>
<p>Nobody did anything wrong. Every part did its job, <b>very quickly</b>, and trusted the part before it.</p>
`
    },
    {
      heading: 'Four breakers',
      html: `
<ul><li><b>A sanity check at each border</b>: a price that changes by more than 30% stops and waits for a person</li><li><b>Limits per time</b>: at most 20 messages an hour. The 21st asks</li><li><b>A fuse</b>: after three errors in a row, or too many of anything, the whole branch switches itself off. And only a person switches it back on</li><li><b>One big red button</b> that stops everything at once. Try it out <b>before</b> you need it</li></ul>
`,
      examples: [
        { caption: 'A fuse', code: `class Fuse:
    """Blows after too many faults in a short time. Then nothing gets through until somebody resets it."""
    def __init__(self, faults=3, within=60):
        self.faults, self.within, self.times, self.blown = faults, within, [], False

    def run(self, act, now):
        if self.blown:
            return "blown: ask a person"
        try:
            return act()
        except Exception as e:
            self.times = [t for t in self.times if now - t < self.within] + [now]
            self.blown = len(self.times) >= self.faults
            return f"fault: {e}"

def supplier():
    raise ConnectionError("no answer")

fuse, calls = Fuse(), 0
for second in range(0, 100, 10):
    result = fuse.run(supplier, second)
    calls += result.startswith("fault")
    print(f"{second:3} s: {result}")
print("the supplier was called", calls, "times instead of 10")` }
      ]
    },
    {
      heading: 'Loops between agents',
      html: `
<p>Two agents that answer each other ("Thanks!" "You're welcome, anything else?" "No, thanks!" ...) can keep that up all night. So every message carries a <b>counter</b> that goes up at each hop. At 5, it's over.</p>
`
    }
  ],
  exercises: [
    {
      id: 'chain-reactions-1',
      title: 'Sensible changes only',
      instructions: `<p>Write <code>check_batch(old, new, percent=30, most=10)</code>. <code>old</code> and <code>new</code> are dictionaries from part to price. Give back a dictionary with</p>
<ul><li><code>"apply"</code>: dictionary of the changes that may go through</li><li><code>"hold"</code>: sorted list of the parts whose price changes by <b>more than</b> <code>percent</code> percent, is 0 or below, or is new (not in <code>old</code>)</li><li><code>"stop"</code>: <code>True</code> if more than <code>most</code> parts change at all. Then <code>"apply"</code> is empty</li></ul>
<p>Unchanged prices appear nowhere.</p>`,
      starter: `def check_batch(old, new, percent=30, most=10):
    return {"apply": dict(new), "hold": [], "stop": False}

print(check_batch({"CH-11": 28, "BP-02": 14}, {"CH-11": 2.8, "BP-02": 15}))
`,
      hint: '<code>abs(new - old) / old * 100 &gt; percent</code>. Watch out for <code>old == 0</code>: then hold it too.',
      solution: `def check_batch(old, new, percent=30, most=10):
    changed = {p: v for p, v in new.items() if old.get(p) != v}
    odd = lambda p, v: v <= 0 or not old.get(p) or abs(v - old[p]) / old[p] * 100 > percent
    hold = sorted(p for p, v in changed.items() if odd(p, v))
    stop = len(changed) > most
    return {"apply": {} if stop else {p: v for p, v in changed.items() if p not in hold}, "hold": hold, "stop": stop}

print(check_batch({"CH-11": 28, "BP-02": 14}, {"CH-11": 2.8, "BP-02": 15}))
`,
      tests: `O = {"a": 10, "b": 20, "c": 30}
test("A small change goes through", lambda: assert_equal(check_batch(O, {**O, "a": 13}), {"apply": {"a": 13}, "hold": [], "stop": False}))
test("A slipped decimal point", lambda: assert_equal(check_batch(O, {**O, "b": 2, "a": 11}), {"apply": {"a": 11}, "hold": ["b"], "stop": False}))
test("Zero, and unknown", lambda: assert_equal(check_batch(O, {"a": 0, "z": 5})["hold"], ["a", "z"]))
test("Everything at once", lambda: assert_equal(check_batch(O, {"a": 11, "b": 21, "c": 31}, most=2), {"apply": {}, "hold": [], "stop": True}))
test("Nothing new", lambda: assert_equal(check_batch(O, dict(O)), {"apply": {}, "hold": [], "stop": False}))
`
    }
  ],
  quiz: [
    { q: 'What makes chain reactions so harmful?', options: ['Each part trusts the one before it, and everything goes very fast', 'The parts are badly built, and each one makes at least one mistake per run', 'They\'re loud'], answer: 0, explain: 'Each one did its job.' },
    { q: 'What does a fuse do?', options: ['It repairs the mistake', 'After several faults, it stops the branch until a person switches it back on', 'It makes a sound'], answer: 1, explain: 'Better nothing than the wrong thing 300 times.' },
    { q: 'Two agents keep thanking each other. What helps?', options: ['Rules about politeness: at most one "thank you" in each conversation', 'A better model', 'A counter in each message that ends it after a few hops'], answer: 2, explain: 'Everything that goes in circles needs an end.' }
  ],
  project:
  {
    id: 'chain-reactions-p',
    title: 'Your chain',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What happens automatically after one step of your agent? And after that?', placeholder: '...', rows: 4 }, { label: '2. One wrong value at the beginning: how far does it get?', placeholder: '...', rows: 4 }, { label: '3. Where do you put a check, a limit, a fuse?', placeholder: '...', rows: 4 }, { label: '4. The big red button: where is it, and who\'s tried it?', placeholder: '...', rows: 4 }],
    checklist: ['The button has been pressed once for practice'],
    model: `<p><b>1:</b> weather service, frost warning, mail to 60 members.</p>
<p><b>2:</b> minus 40 degrees in July: 60 mails.</p>
<p><b>3:</b> check: values below -25 or above 45 are held. Limit: one warning a day. Fuse: two errors of the service in a row.</p>
<p><b>4:</b> a switch on the committee's page. Karin tried it on 3 May.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
