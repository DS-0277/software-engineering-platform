window.LESSONS.push({
  id: 'union-find',
  title: 'Union-Find',
  summary: 'Neighbours join hands, and groups grow together. Are these two in the same group?',
  sections: [
    {
      heading: 'Groups that only grow',
      html: `
        <p>New friendships arrive one by one. Again and again somebody asks: do Ann and Finn belong to the same group? You could search the graph each time. That costs <code>O(V + E)</code> for every question.</p>
        <p><b>Union-find</b> (or disjoint sets) answers it nearly at once. The idea: each group has a <b>leader</b>. Each person points to somebody who is nearer to the leader. The leader points to themselves.</p>
        <ul><li><b>find(x)</b>: follow the pointers up to the leader.</li><li><b>union(a, b)</b>: find both leaders. If they differ, one leader now points to the other.</li></ul>`,
      examples: [
        { code: py`
class Groups:
    def __init__(self, people):
        self.parent = {p: p for p in people}
        self.size = {p: 1 for p in people}

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]     # skip one: the way gets shorter
            x = self.parent[x]
        return x

    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                                      # already together
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a                                    # the small one joins the big one
        self.size[a] += self.size[b]
        return True

g = Groups(["Ann", "Ben", "Cleo", "Dan"])
g.union("Ann", "Ben")
g.union("Cleo", "Dan")
print(g.find("Ann") == g.find("Ben"), g.find("Ann") == g.find("Dan"))
g.union("Ben", "Dan")
print(g.find("Ann") == g.find("Dan"))
`, js: `
class Groups {
  constructor(people) {
    this.parent = new Map(people.map((p) => [p, p]));
    this.size = new Map(people.map((p) => [p, 1]));
  }
  find(x) {
    const up = this.parent;
    while (up.get(x) !== x) {
      up.set(x, up.get(up.get(x)));
      x = up.get(x);
    }
    return x;
  }
  union(a, b) {
    a = this.find(a); b = this.find(b);
    if (a === b) return false;
    if (this.size.get(a) < this.size.get(b)) [a, b] = [b, a];
    this.parent.set(b, a);
    this.size.set(a, this.size.get(a) + this.size.get(b));
    return true;
  }
}

const g = new Groups(["Ann", "Ben", "Cleo", "Dan"]);
g.union("Ann", "Ben"); g.union("Cleo", "Dan");
console.log(g.find("Ann") === g.find("Ben"), g.find("Ann") === g.find("Dan"));
g.union("Ben", "Dan");
console.log(g.find("Ann") === g.find("Dan"));
` }
      ]
    },
    {
      heading: 'Two small tricks',
      html: `
        <ol><li><b>Union by size</b>: the smaller group joins the bigger one. So the way up never gets longer than <code>log n</code>.</li><li><b>Path compression</b>: while you walk up, let everybody point further up. Next time the way is shorter.</li></ol>
        <p>With both tricks, one operation costs almost nothing. The exact bound is called <code>α(n)</code>. For every number of people that could ever exist, it is less than 5.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find and union nearly <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>groups that only grow</li><li>cycles while adding edges</li><li>Kruskal</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>groups must be split again: union-find cannot do that</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'union-find-1',
      title: 'Count the groups',
      instructions: `<p>Write <code>count_groups(n, pairs)</code>: people 0 to <code>n − 1</code>. How many groups are there after all pairs have joined?</p>`,
      starter: py`
def count_groups(n, pairs):
    pass
`,
      hint: 'Begin with n groups. Each union of two different leaders makes one less.',
      solution: py`
def count_groups(n, pairs):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in pairs:
        a, b = find(a), find(b)
        if a != b:
            parent[a] = b
            n -= 1
    return n
`,
      tests: py`
test('count_groups(5, [(0, 1), (1, 2), (3, 4)]) gives 2', lambda: assert_equal(count_groups(5, [(0, 1), (1, 2), (3, 4)]), 2))
test('count_groups(3, []) gives 3', lambda: assert_equal(count_groups(3, []), 3))
test('count_groups(3, [(0, 1), (1, 2), (2, 0)]) gives 1', lambda: assert_equal(count_groups(3, [(0, 1), (1, 2), (2, 0)]), 1))
test('count_groups(100000, [(i, i + 1) for i in range(99999)]) gives 1', lambda: assert_equal(count_groups(100000, [(i, i + 1) for i in range(99999)]), 1))
`
    },
    {
      id: 'union-find-2',
      title: 'The road too many',
      instructions: `<p>A tree got <b>one</b> extra road. Now it has a circle. <code>roads</code> lists all roads in the order in which they were built. Write <code>extra_road(roads)</code>: the first road that closed a circle.</p>`,
      starter: py`
def extra_road(roads):
    pass
`,
      hint: 'Join the ends of each road. If they are already in the same group, this road closes the circle.',
      solution: py`
def extra_road(roads):
    parent = {}
    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in roads:
        ra, rb = find(a), find(b)
        if ra == rb:
            return (a, b)
        parent[ra] = rb
    return None
`,
      tests: py`
test('extra_road([(1, 2), (1, 3), (2, 3)]) gives (2, 3)', lambda: assert_equal(extra_road([(1, 2), (1, 3), (2, 3)]), (2, 3)))
test('extra_road([(1, 2), (2, 3), (3, 4), (1, 4), (1, 5)]) gives (1, 4)', lambda: assert_equal(extra_road([(1, 2), (2, 3), (3, 4), (1, 4), (1, 5)]), (1, 4)))
test('extra_road([(1, 2)]) gives None', lambda: assert_equal(extra_road([(1, 2)]), None))
`
    }
  ],
  quiz: [
    { q: 'What does <code>find(x)</code> return?', options: ['True or False', 'All members of the group', 'The leader of x\'s group'], answer: 2, explain: 'Two people are together exactly when they have the same leader.' },
    { q: 'Why does the small group join the big one?', options: ['Then the ways up stay short', 'To keep the names in order', 'The big one has the better leader'], answer: 0, explain: 'If it were the other way round, a long chain could grow.' },
    { q: 'What can union-find <b>not</b> do?', options: ['Join two groups', 'Split a group again', 'Handle many people'], answer: 1, explain: 'It forgets which friendship connected the groups.' }
  ],
  project: {
    id: 'union-find-p',
    title: 'One person, many accounts',
    instructions: `<p><code>accounts</code> is a list like <code>["Ann", "ann@post.org", "a@town.org"]</code>: a name, then addresses. Two accounts belong to the <b>same person</b> if they share an address. The same name alone means nothing. Write <code>merge_accounts(accounts)</code>: one entry per person: the name, then all addresses sorted. Sort the entries too.</p>`,
    starter: py`
def merge_accounts(accounts):
    pass
`,
    hint: 'Join the account numbers: remember for each address the first account that had it. Then collect the addresses for each leader.',
    solution: py`
def merge_accounts(accounts):
    parent = list(range(len(accounts)))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    first = {}
    for i, (_, *mails) in enumerate(accounts):
        for m in mails:
            if m in first:
                parent[find(i)] = find(first[m])
            else:
                first[m] = i
    groups = {}
    for m, i in first.items():
        groups.setdefault(find(i), []).append(m)
    for i in range(len(accounts)):
        groups.setdefault(find(i), [])
    return sorted([accounts[i][0]] + sorted(mails) for i, mails in groups.items())
`,
    tests: py`
test('merge_accounts([["Ann", "a1", "a2"], ["Ann", "a2", "a3"], ["Ben", "b"], ["Ann", "x"]]) gives [["Ann", "a1",...', lambda: assert_equal(merge_accounts([["Ann", "a1", "a2"], ["Ann", "a2", "a3"], ["Ben", "b"], ["Ann", "x"]]), [["Ann", "a1", "a2", "a3"], ["Ann", "x"], ["Ben", "b"]]))
test('merge_accounts([["A", "1"], ["A", "2"], ["A", "1", "2"]]) gives [["A", "1", "2"]]', lambda: assert_equal(merge_accounts([["A", "1"], ["A", "2"], ["A", "1", "2"]]), [["A", "1", "2"]]))
test('merge_accounts([]) gives []', lambda: assert_equal(merge_accounts([]), []))
test('merge_accounts([["Zoe"]]) gives [["Zoe"]]', lambda: assert_equal(merge_accounts([["Zoe"]]), [["Zoe"]]))
`
  }
});
