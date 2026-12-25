window.LESSONS.push({
  id: 'lru-cache',
  title: 'LRU and LFU Caches',
  summary: 'The shelf is small. When something new comes, what must go?',
  sections: [
    {
      heading: 'A shelf with little room',
      html: `
        <p>Getting a parcel from the cellar is slow. So you keep some on a shelf beside you. This is a <b>cache</b>. But the shelf holds only a few. When it is full and a new parcel comes, one must go. Which one?</p>
        <ul><li><b>LRU</b>, least recently used: the one that nobody asked for since the <b>longest time</b>.</li><li><b>LFU</b>, least frequently used: the one that was asked for the <b>fewest times</b>.</li></ul>
        <p>Browsers, databases and processors work like this all day.</p>`
    },
    {
      heading: 'Two structures, one job',
      html: `
        <p>We need <code>get</code> and <code>put</code> in <code>O(1)</code>. A dictionary finds a parcel at once, but it does not know which one is the oldest. A doubly linked list (Chapter 4) knows the order, but cannot find anything. <b>Together</b> they can do it: the dictionary points to the node in the list.</p>
        <ul><li><code>get</code>: find the node, move it to the front.</li><li><code>put</code>: put it in front. If there are too many, take the last node away, from both structures.</li></ul>
        <p>In Python this is easy, because a dictionary remembers the order in which keys came in. <code>OrderedDict</code> can also move a key to the end.</p>`,
      examples: [
        { code: py`
from collections import OrderedDict

class LRU:
    def __init__(self, room):
        self.room = room
        self.data = OrderedDict()               # oldest first, newest last

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)              # just used
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.room:
            self.data.popitem(last=False)       # the oldest goes

shelf = LRU(2)
shelf.put("map", 1)
shelf.put("pen", 2)
shelf.get("map")
shelf.put("cup", 3)                             # pen was not used for the longest time
print(list(shelf.data), shelf.get("pen"))
`, js: `
class LRU {
  constructor(room) { this.room = room; this.data = new Map(); }
  get(key) {
    if (!this.data.has(key)) return null;
    const value = this.data.get(key);
    this.data.delete(key);                        // take it out and put it in again: now it is the newest
    this.data.set(key, value);
    return value;
  }
  put(key, value) {
    this.data.delete(key);
    this.data.set(key, value);
    if (this.data.size > this.room) {
      this.data.delete(this.data.keys().next().value);   // the oldest key
    }
  }
}
const shelf = new LRU(2);
shelf.put("map", 1);
shelf.put("pen", 2);
shelf.get("map");
shelf.put("cup", 3);
console.log([...shelf.data.keys()], shelf.get("pen"));
` }
      ]
    },
    {
      heading: 'LFU',
      html: `
        <p>For LFU, count how often each key was used. Keep one ordered shelf <b>for each count</b>. If something must go, look at the shelf with the smallest count and take the oldest there. Each step is still <code>O(1)</code>. You build it in the project.</p>`,
      tip: 'You know a ready-made cache already: <code>@lru_cache(maxsize=100)</code> from <code>functools</code>. <code>@cache</code> is the same without a limit.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>get <code>O(1)</code></li><li>put <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(room)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>slow answers that are asked again soon</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>everything is asked only once: then a cache only costs memory</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'lru-cache-1',
      title: 'Without OrderedDict',
      instructions: `<p>Interviewers want to see the two structures. Write the class <code>LRU(room)</code> with <code>get(key)</code> (or <code>None</code>) and <code>put(key, value)</code>. Use a dictionary and your own doubly linked list. <code>OrderedDict</code> and <code>move_to_end</code> are not allowed.</p>`,
      starter: py`
class LRU:
    def __init__(self, room):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass
`,
      hint: 'Two guard nodes, old and new, save all special cases. Two helpers: cut(node) and add_new(node), which puts it just before "new". Each node also needs its key, so that you can delete it from the dictionary.',
      solution: py`
class Node:
    def __init__(self, key=None, value=None):
        self.key, self.value, self.before, self.after = key, value, None, None

class LRU:
    def __init__(self, room):
        self.room, self.nodes = room, {}
        self.old, self.new = Node(), Node()
        self.old.after, self.new.before = self.new, self.old

    def cut(self, node):
        node.before.after, node.after.before = node.after, node.before

    def add_new(self, node):
        node.before, node.after = self.new.before, self.new
        node.before.after = self.new.before = node

    def get(self, key):
        node = self.nodes.get(key)
        if node is None:
            return None
        self.cut(node)
        self.add_new(node)
        return node.value

    def put(self, key, value):
        if key in self.nodes:
            self.cut(self.nodes[key])
        node = self.nodes[key] = Node(key, value)
        self.add_new(node)
        if len(self.nodes) > self.room:
            last = self.old.after
            self.cut(last)
            del self.nodes[last.key]
`,
      tests: py`
import random
from collections import OrderedDict
@test("The oldest one goes")
def _():
    c = LRU(2); c.put("map", 1); c.put("pen", 2); c.get("map"); c.put("cup", 3); assert_equal([c.get("map"), c.get("pen"), c.get("cup")], [1, None, 3])
@test("A new value for an old key")
def _():
    c = LRU(2); c.put(1, 1); c.put(2, 2); c.put(1, 9); c.put(3, 3); assert_equal([c.get(1), c.get(2), c.get(3)], [9, None, 3])
@test("Many steps")
def _():
    r, c, m = random.Random(4), LRU(5), OrderedDict()
    for i in range(5000):
        k = r.randrange(9)
        if r.random() < .5:
            w = m.get(k)
            if k in m: m.move_to_end(k)
            assert_equal(c.get(k), w)
        else:
            c.put(k, i); m[k] = i; m.move_to_end(k)
            if len(m) > 5: m.popitem(last=False)
@test("Your own list")
def _(): assert_true("OrderedDict" not in source and "move_to_end" not in source, "Build the linked list yourself.")
`
    },
    {
      id: 'lru-cache-2',
      title: 'Hits and misses',
      instructions: `<p>Write <code>hits(room, wishes)</code>: <code>wishes</code> is a list of keys. For each one: if it is on the shelf, this is a hit. Otherwise it is fetched and put on the shelf (LRU). Return the number of hits.</p>`,
      starter: py`
def hits(room, wishes):
    pass

print(hits(2, ["a", "b", "a", "c", "b"]))
`,
      hint: 'A plain dictionary is enough: pop the key and put it in again to make it the newest. The oldest key is next(iter(d)).',
      solution: py`
def hits(room, wishes):
    shelf, found = {}, 0
    for w in wishes:
        if w in shelf:
            found += 1
            del shelf[w]
        elif len(shelf) == room:
            del shelf[next(iter(shelf))]
        shelf[w] = True
    return found

print(hits(2, ["a", "b", "a", "c", "b"]))
`,
      tests: py`
test('hits(2, ["a", "b", "a", "c", "b"]) gives 1', lambda: assert_equal(hits(2, ["a", "b", "a", "c", "b"]), 1))
test('hits(3, ["a", "b", "a", "c", "b"]) gives 2', lambda: assert_equal(hits(3, ["a", "b", "a", "c", "b"]), 2))
test('hits(1, ["a", "a", "a"]) gives 2', lambda: assert_equal(hits(1, ["a", "a", "a"]), 2))
test('hits(4, []) gives 0', lambda: assert_equal(hits(4, []), 0))
test('hits(3, [1, 2, 3, 4] * 100) gives 0', lambda: assert_equal(hits(3, [1, 2, 3, 4] * 100), 0))
`
    }
  ],
  quiz: [
    { q: 'An LRU shelf with 3 places holds, from old to new: A, B, C. You ask for A. Then D comes. Who goes?', options: ['A', 'B', 'C'], answer: 1, explain: 'A was just used and moved to the end. Now B is the oldest.' },
    { q: 'Why does the linked list need the key in each node?', options: ['To delete it from the dictionary when it is thrown out', 'To sort the list', 'It does not need it'], answer: 0, explain: 'The last node is found through the list, not through the dictionary.' },
    { q: 'In a loop you ask for 1, 2, 3, 4, 1, 2, 3, 4 … with an LRU of size 3. How many hits?', options: ['Three of four', 'None', 'All after the first round'], answer: 1, explain: 'Each number is thrown out just before it is needed again.' }
  ],
  project: {
    id: 'lru-cache-p',
    title: 'The LFU cache',
    instructions: `<p>Write the class <code>LFU(room)</code> with <code>get(key)</code> (or <code>None</code>) and <code>put(key, value)</code>. Every <code>get</code> that finds something and every <code>put</code> counts as one use. When a <b>new</b> key comes and the shelf is full, throw out the key with the fewest uses. If several have the same number, the one that was not used for the longest time goes. All in <code>O(1)</code>.</p>`,
    starter: py`
from collections import defaultdict, OrderedDict

class LFU:
    def __init__(self, room):
        pass

    def get(self, key):
        pass

    def put(self, key, value):
        pass
`,
    hint: 'Three things: value[key], uses[key], and shelves[count], an OrderedDict of keys. Remember the smallest count. When a key moves up from the smallest shelf and leaves it empty, smallest += 1. A new key sets smallest = 1.',
    solution: py`
from collections import defaultdict, OrderedDict

class LFU:
    def __init__(self, room):
        self.room, self.value, self.uses = room, {}, {}
        self.shelves, self.smallest = defaultdict(OrderedDict), 0

    def use(self, key):
        n = self.uses[key]
        del self.shelves[n][key]
        if n == self.smallest and not self.shelves[n]:
            self.smallest += 1
        self.uses[key] = n + 1
        self.shelves[n + 1][key] = True

    def get(self, key):
        if key not in self.value:
            return None
        self.use(key)
        return self.value[key]

    def put(self, key, value):
        if key in self.value:
            self.value[key] = value
            self.use(key)
            return
        if len(self.value) == self.room:
            old, _ = self.shelves[self.smallest].popitem(last=False)
            del self.value[old], self.uses[old]
        self.value[key], self.uses[key], self.smallest = value, 1, 1
        self.shelves[1][key] = True
`,
    tests: py`
import random
@test("The one with the fewest uses goes")
def _():
    c = LFU(2); c.put(1, 1); c.put(2, 2); a = c.get(1); c.put(3, 3); b = [c.get(2), c.get(3)]; c.put(4, 4)
    assert_equal([a, b, c.get(1), c.get(3), c.get(4)], [1, [None, 3], None, 3, 4])
@test("A put on an old key counts as a use")
def _(): c = LFU(2); c.put(1, 1); c.put(2, 2); c.put(1, 5); c.put(3, 3); assert_equal([c.get(1), c.get(2), c.get(3)], [5, None, 3])
@test("Many steps")
def _():
    r, c, m, t = random.Random(6), LFU(4), {}, 0
    for i in range(4000):
        k = r.randrange(8); t += 1
        if r.random() < .5:
            if k in m: m[k][1:] = [m[k][1] + 1, t]
            assert_equal(c.get(k), m[k][0] if k in m else None)
        else:
            c.put(k, i)
            if k in m: m[k] = [i, m[k][1] + 1, t]
            else:
                if len(m) == 4: del m[min(m, key=lambda x: m[x][1:])]
                m[k] = [i, 1, t]
`
  }
});
