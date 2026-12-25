window.LESSONS.push({
  id: 'mock-interviews',
  title: 'Mock Interviews',
  summary: 'A clock, a problem, hints that cost points, and an honest score.',
  sections: [
    {
      heading: 'How to practise',
      html: `
        <p>Reading solutions feels like learning, but it is not. You learn when <b>you</b> search. Give yourself 25 minutes for each problem. If you have no idea after 15, take <b>one</b> hint and go on. Then read the solution, close it, and write it again the next day.</p>
        <ul><li><b>Speak aloud</b>, even alone. It feels strange, and it is exactly what you need.</li><li>Write in a simple editor, without completion.</li><li>After each problem write down one sentence: "I should have seen it, because…"</li></ul>`
    },
    {
      heading: 'How you are scored',
      html: `
        <p>Most companies use four points. The interview room uses the same ones:</p>
        <ol><li><b>Understanding</b>: questions, examples, edge cases</li><li><b>Solution</b>: a right idea with the right cost</li><li><b>Code</b>: it works, it is readable</li><li><b>Communication</b>: others can follow you</li></ol>
        <p>You do not need the full score in each. A clear strength in two and no weak spot is often enough.</p>`
    },
    {
      heading: 'A plan for four weeks',
      html: `
        <ul><li><b>Week 1</b>: Chapters 1 to 6 and their problem sets. Arrays, lists, stacks, hash tables make up half of all questions.</li><li><b>Week 2</b>: Chapters 7 to 12. Trees and binary search every day.</li><li><b>Week 3</b>: Chapters 13 to 18. Graphs, then dynamic programming.</li><li><b>Week 4</b>: one interview in this room each day. Repeat what went wrong. Then the final exam.</li></ul>`
    }
  ],
  exercises: [
    {
      id: 'mock-interviews-1',
      title: 'Mock 1: 15 minutes',
      instructions: `<p>The clock is ticking. "You get two sorted lists of meeting times, one for each person: <code>(start, end)</code> pairs. Return all times when <b>both</b> are free to meet: the parts that lie in both lists, at least <code>length</code> minutes long." Write <code>both_free(a, b, length)</code>. The lists show when each person <b>is free</b>.</p>`,
      starter: py`
def both_free(a, b, length):
    pass

print(both_free([(10, 50), (60, 120)], [(0, 15), (60, 70), (80, 100)], 8))
`,
      hint: 'Two pointers. The common part of two intervals is max(starts) to min(ends). Then move on in the list whose interval ends first.',
      solution: py`
def both_free(a, b, length):
    out, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        start, end = max(a[i][0], b[j][0]), min(a[i][1], b[j][1])
        if end - start >= length:
            out.append((start, end))
        if a[i][1] < b[j][1]:
            i += 1
        else:
            j += 1
    return out

print(both_free([(10, 50), (60, 120)], [(0, 15), (60, 70), (80, 100)], 8))
`,
      tests: py`
test('both_free([(10, 50), (60, 120)], [(0, 15), (60, 70), (80, 100)], 8) gives [(60, 70), (80, 100)]', lambda: assert_equal(both_free([(10, 50), (60, 120)], [(0, 15), (60, 70), (80, 100)], 8), [(60, 70), (80, 100)]))
test('both_free([(10, 50)], [(0, 15)], 5) gives [(10, 15)]', lambda: assert_equal(both_free([(10, 50)], [(0, 15)], 5), [(10, 15)]))
test('both_free([(0, 100)], [], 1) gives []', lambda: assert_equal(both_free([(0, 100)], [], 1), []))
test('both_free([(0, 5), (5, 10)], [(0, 10)], 5) gives [(0, 5), (5, 10)]', lambda: assert_equal(both_free([(0, 5), (5, 10)], [(0, 10)], 5), [(0, 5), (5, 10)]))
test('both_free([(i * 10, i * 10 + 5) for i in range(5000)], [(0, 10 ** 6)], 5)[-1] gives (49990, 49995)', lambda: assert_equal(both_free([(i * 10, i * 10 + 5) for i in range(5000)], [(0, 10 ** 6)], 5)[-1], (49990, 49995)))
`
    },
    {
      id: 'mock-interviews-2',
      title: 'Mock 2: 25 minutes',
      instructions: `<p>"A word can be cut into words from a dictionary. Return <b>one</b> way with the <b>fewest</b> pieces, as a text with spaces, or <code>None</code>. <code>text</code> has up to 300 letters." Write <code>cut(text, words)</code>. Before you write: what is the state? What is the simple solution, and why is it too slow?</p>`,
      starter: py`
def cut(text, words):
    pass

print(cut("parcelpostoffice", ["parcel", "post", "office", "postoffice"]))
`,
      hint: 'best[i] is the fewest pieces for the first i letters, together with the place where the last piece begins. For each i try all words that end there.',
      solution: py`
def cut(text, words):
    words = set(words) - {""}
    best = [(0, 0)] + [None] * len(text)                    # (pieces, start of the last piece)
    for i in range(1, len(text) + 1):
        for w in words:
            j = i - len(w)
            if j >= 0 and best[j] and text.endswith(w, 0, i):
                if best[i] is None or best[j][0] + 1 < best[i][0]:
                    best[i] = best[j][0] + 1, j
    if best[-1] is None:
        return None
    pieces, i = [], len(text)
    while i:
        j = best[i][1]
        pieces.append(text[j:i])
        i = j
    return " ".join(reversed(pieces))

print(cut("parcelpostoffice", ["parcel", "post", "office", "postoffice"]))
`,
      tests: py`
@test("The example")
def _(): assert_equal(cut("parcelpostoffice", ["parcel", "post", "office", "postoffice"]), "parcel postoffice")
@test("Impossible and empty")
def _(): assert_equal([cut("abc", ["ab"]), cut("", ["a"]), cut("a", [])], [None, "", None])
@test("The trap for backtracking")
def _(): assert_equal(cut("a" * 200 + "b", ["a", "aa", "aaa"]), None); r = cut("a" * 200, ["a", "aa", "aaa"]); assert_equal([r.replace(" ", ""), len(r.split())], ["a" * 200, 67])
`
    }
  ],
  quiz: [
    { q: 'After 15 minutes you have no idea. What do you do when you practise?', options: ['Read the whole solution', 'Take one hint and go on by yourself', 'Leave this problem for ever'], answer: 1, explain: 'The search is the training.' },
    { q: 'What is the most common weak point in interviews?', options: ['Silence: nobody can follow the thoughts', 'Slow typing', 'Too many questions'], answer: 0, explain: 'Practise speaking, not only solving.' },
    { q: 'When do you repeat a problem that you could not solve?', options: ['Never', 'At once, ten times', 'The next day, and again a week later'], answer: 2, explain: 'Repeating with pauses stays in your memory.' }
  ],
  project: {
    id: 'mock-interviews-p',
    title: 'Mock 3: 45 minutes',
    instructions: `<p>"Design a small <b>game ranking</b>. Players collect points all day." Write the class <code>Ranking</code>:</p>
      <ul><li><code>add(player, points)</code>: adds points (can be negative). New players begin with 0.</li><li><code>top(k)</code>: the <code>k</code> best players as a list of names. Equal points: alphabetical order.</li><li><code>rank(player)</code>: place of this player, counting from 1. Players with the same points share the place: 1, 2, 2, 4. <code>None</code> for unknown ones.</li></ul>
      <p>There are up to 3000 players and 3000 calls. First agree with yourself: which operation is frequent? A sorted list with <code>bisect</code> is a good and honest answer here. Say aloud what it costs.</p>`,
    starter: py`
from bisect import bisect_left, insort

class Ranking:
    def __init__(self):
        pass

    def add(self, player, points):
        pass

    def top(self, k):
        pass

    def rank(self, player):
        pass
`,
    hint: 'A dictionary player to points, and a sorted list of (−points, player). On add: find the old entry with bisect_left and delete it, then insort the new one. rank: bisect_left(list, (−points, "")) + 1, because "" comes before every name.',
    solution: py`
from bisect import bisect_left, insort

class Ranking:
    def __init__(self):
        self.points, self.table = {}, []

    def add(self, player, points):
        if player in self.points:
            del self.table[bisect_left(self.table, (-self.points[player], player))]
        self.points[player] = self.points.get(player, 0) + points
        insort(self.table, (-self.points[player], player))

    def top(self, k):
        return [player for _, player in self.table[:k]]

    def rank(self, player):
        if player not in self.points:
            return None
        return bisect_left(self.table, (-self.points[player], "")) + 1
`,
    tests: py`
import random
@test("Small")
def _():
    r = Ranking(); r.add("Ann", 5); r.add("Ben", 9); r.add("Cleo", 5); r.add("Dan", 1); assert_equal([r.top(3), r.top(10), [r.rank(x) for x in ("Ben", "Ann", "Cleo", "Dan", "Zoe")]], [["Ben", "Ann", "Cleo"], ["Ben", "Ann", "Cleo", "Dan"], [1, 2, 2, 4, None]]); r.add("Dan", 10); r.add("Ben", -9); assert_equal([r.top(1), r.rank("Ben")], [["Dan"], 4])
@test("Same as sorting again each time")
def _():
    d, r, p = random.Random(2), Ranking(), {}
    for _ in range(800):
        n = d.choice("ABCDEFGHIJKL"); x = d.randint(-5, 9); p[n] = p.get(n, 0) + x; r.add(n, x); s = sorted(p, key=lambda q: (-p[q], q)); assert_equal(r.top(4), s[:4]); assert_equal(r.rank(n), 1 + sum(v > p[n] for v in p.values()))
@test("Many players")
def _():
    r = Ranking()
    for i in range(3000): r.add(f"p{i:04}", i)
    for i in range(3000): r.add(f"p{i:04}", 3000 - 2 * i)
    assert_equal([r.top(2), r.rank("p2999")], [["p0000", "p0001"], 3000])
`
  }
});
