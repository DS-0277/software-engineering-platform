window.LESSONS.push({
  id: 'shared-board',
  title: 'A shared board',
  summary: 'Tasks, owners and no double work.',
  sections: [
    {
      heading: 'When it takes longer than one conversation',
      html: `
<p>A lead with helpers fits into one run. But if several agents work on something for hours or days, they need a place where everybody sees what's going on. Workshops have solved this long ago: a <b>board</b> on the wall with cards.</p>
<p>Each card has: a task, an <b>owner</b> (exactly one, or nobody), a status, what it depends on, and where the result is.</p>
`
    },
    {
      heading: 'Taking a card must be one single step',
      html: `
<p>Two helpers look at the board at the same moment. Both see: "Chains, no owner." Both take it. The remedy is the same as in every database: looking and taking are <b>one</b> step that can't be interrupted. Either you get the card, or you learn that somebody was faster.</p>
<p>In the first line, helper 1 believes it's the owner, and works for nothing.</p>
`,
      examples: [
        { caption: 'Two hands, one card', code: `board = {"chains": None, "pads": None}

def take_badly(card, me, seen):
    if seen[card] is None:                        # looked at the board earlier
        board[card] = me
        return True
    return False

def take(card, me):
    if board[card] is None:                       # looks and takes in one go
        board[card] = me
        return True
    return False

seen_a, seen_b = dict(board), dict(board)
print("badly:", take_badly("chains", "helper 1", seen_a), take_badly("chains", "helper 2", seen_b), "| owner:", board["chains"])
print("well: ", take("pads", "helper 1"), take("pads", "helper 2"), "| owner:", board["pads"])` }
      ]
    },
    {
      heading: 'And if the owner disappears?',
      html: `
<p>A helper crashes, and its card stays "in progress" for ever. So owning is only <b>borrowed</b>: for 10 minutes, say. Whoever's still working extends it. If nobody extends it, the card is free again.</p>
`
    }
  ],
  exercises: [
    {
      id: 'shared-board-1',
      title: 'The late helper',
      instructions: `<p>Helper 1's time was up, helper 2 took over the card. Now helper 1 comes back after all, with a result. What does the board do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Keep both', why: 'And who decides which one counts?' },
      { text: 'Take it, it came first', why: 'Then helper 2\'s result overwrites it later, or the other way round.' },
      { text: 'Refuse it, and tell helper 1 that the card belongs to somebody else', why: 'Only the current owner may finish it.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Two helpers want the same card. How do you prevent both from getting it?', options: ['They should agree with each other', 'Looking and taking are one single step', 'One of them waits for a second before looking, so that the other\'s quicker'], answer: 1, explain: 'Otherwise there\'s always a gap between looking and taking.' },
    { q: 'Why does an owner only have a card for a limited time?', options: ['So that they hurry up and don\'t get lost in things that aren\'t important', 'To save cards', 'So that the card becomes free again if its owner crashes'], answer: 2, explain: 'Whoever\'s still working extends it.' },
    { q: 'Two tasks change the price list. What\'s best?', options: ['The same agent does them one after the other', 'Both at the same time by two agents, since that takes only half as long', 'Neither of them'], answer: 0, explain: 'Or split the list so that nobody touches the other\'s part.' }
  ],
  project:
  {
    id: 'shared-board-p',
    title: 'The board',
    instructions: `<p>Write the class <code>Board(cards, lease=10)</code>. <code>cards</code> goes from name to the list of names it depends on. The time is always passed in as a number.</p>
<ul><li><code>take(card, who, now)</code>: gives back <code>True</code> and makes <code>who</code> the owner for <code>lease</code> minutes if the card isn't done, everything it depends on is done, and nobody owns it (or their time is up: <code>now &gt;= until</code>). If <code>who</code> already owns it, the time is extended. Otherwise <code>False</code></li><li><code>finish(card, who, now, result)</code>: only works for the current owner within their time. Gives back <code>True</code> or <code>False</code></li><li><code>open(now)</code>: sorted list of the cards that somebody new could take now</li></ul>`,
    starter: `class Board:
    def __init__(self, cards, lease=10):
        self.cards, self.lease = cards, lease

    def take(self, card, who, now):
        return True

    def finish(self, card, who, now, result):
        return True

    def open(self, now):
        return sorted(self.cards)

b = Board({"prices": [], "check": ["prices"]})
print(b.take("check", "h1", 0), b.open(0))
`,
    hint: '<code>self.owner = {}</code> with <code>(who, until)</code> and <code>self.done = {}</code> with the results. A small method <code>_free(card, now)</code> is useful for <code>take</code> and <code>open</code>.',
    solution: `class Board:
    def __init__(self, cards, lease=10):
        self.cards, self.lease, self.owner, self.done = cards, lease, {}, {}

    def _holder(self, card, now):
        who, until = self.owner.get(card, (None, 0))
        return who if now < until else None

    def _ready(self, card):
        return card not in self.done and all(n in self.done for n in self.cards[card])

    def take(self, card, who, now):
        if not self._ready(card) or self._holder(card, now) not in (None, who):
            return False
        self.owner[card] = (who, now + self.lease)
        return True

    def finish(self, card, who, now, result):
        if card in self.done or self._holder(card, now) != who:
            return False
        self.done[card] = result
        return True

    def open(self, now):
        return sorted(c for c in self.cards if self._ready(c) and self._holder(c, now) is None)

b = Board({"prices": [], "check": ["prices"]})
print(b.take("check", "h1", 0), b.open(0))
`,
    tests: `N = lambda: Board({"prices": [], "stock": [], "check": ["prices", "stock"]})
def one():
    b = N(); assert_equal((b.take("prices", "a", 0), b.take("prices", "b", 1), b.open(1)), (True, False, ["stock"]))
test("Only one gets the card", one)
def dep():
    b = N(); r = [b.take("check", "a", 0)]
    for c in ("prices", "stock"): b.take(c, "a", 0); b.finish(c, "a", 1, "ok")
    r += [b.open(1), b.take("check", "a", 1)]; assert_equal(r, [False, ["check"], True])
test("What it depends on comes first", dep)
def gone():
    b = N(); b.take("prices", "a", 0); assert_equal((b.take("prices", "b", 9), b.take("prices", "b", 10), b.finish("prices", "a", 11, "late"), b.finish("prices", "b", 12, "ok")), (False, True, False, True))
test("Crashed: somebody else takes over, and the late one doesn't count", gone)
def ext():
    b = N(); b.take("prices", "a", 0); b.take("prices", "a", 8); assert_equal((b.take("prices", "b", 12), b.finish("prices", "a", 17, "ok"), b.take("prices", "a", 18)), (False, True, False))
test("Extended in time", ext)
`
  }
});
