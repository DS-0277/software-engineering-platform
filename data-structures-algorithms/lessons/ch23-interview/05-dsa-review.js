window.LESSONS.push({
  id: 'dsa-review',
  title: 'Review and Final Exam',
  summary: 'The whole course on one page, a check that finds your gaps, and the last test.',
  sections: [
    {
      heading: 'The whole course on one page',
      html: `
        <ul><li><b>Count steps, not seconds.</b> And say what n is.</li><li><b>Sorted data</b> is worth a lot: binary search, two pointers, neighbours stand together.</li><li><b>A hash table</b> turns "search" into "look". It costs memory and knows no order.</li><li><b>A stack</b> remembers where you came from. Recursion is a stack that you do not see.</li><li><b>Trees</b> halve the work, as long as they stay balanced.</li><li><b>A heap</b> knows only the smallest one, but that is often enough.</li><li><b>Graphs are everywhere</b>: maps, tasks, puzzles, states of a game. BFS for the fewest steps, Dijkstra for the lowest cost, DFS for whole branches.</li><li><b>Greedy</b> needs a proof. <b>Backtracking</b> needs a good early "no". <b>Dynamic programming</b> needs one clear sentence.</li><li><b>Hard problems</b> exist. Know them, and offer a good answer instead of the best one.</li></ul>`
    },
    {
      heading: 'The costs to know by heart',
      html: `
        <div class="al-scroll"><table><tr><th>Structure</th><th>Find</th><th>Add</th><th>Remove</th><th>Good at</th></tr><tr><td>Array</td><td>O(1) by place</td><td>O(1) at the end</td><td>O(n) in the middle</td><td>walking through</td></tr><tr><td>Linked list</td><td>O(n)</td><td>O(1) at a known node</td><td>O(1) at a known node</td><td>taking things out of the middle</td></tr><tr><td>Hash table</td><td>O(1)</td><td>O(1)</td><td>O(1)</td><td>looking up</td></tr><tr><td>Balanced tree</td><td>O(log n)</td><td>O(log n)</td><td>O(log n)</td><td>order and ranges</td></tr><tr><td>Heap</td><td>O(1) smallest</td><td>O(log n)</td><td>O(log n) smallest</td><td>always the next one</td></tr><tr><td>Trie</td><td>O(length)</td><td>O(length)</td><td>O(length)</td><td>beginnings of words</td></tr></table></div>`
    },
    {
      heading: 'Where are your gaps?',
      html: `
        <p>Take the check below before the exam. It asks one question from each chapter and then tells you which chapters are worth another look. You can repeat it as often as you like: the questions change.</p>`
    },
    {
      heading: 'The final exam',
      html: `
        <p>The <a href="#/final">final exam</a> has 80 questions from Chapters 1 to 20, four from each. There is no time limit, and you may take it again. With 70 percent you have passed. At the end you see your result <b>chapter by chapter</b>, so you know where to go back.</p>`
    },
    {
      heading: 'What comes after',
      html: `
        <ul><li><b>Use it.</b> Look for one slow place in a program of your own, measure it, and choose a better structure.</li><li><b>Keep going.</b> One problem a day is better than twenty on a Sunday.</li><li><b>Go deeper.</b> The classic book is "Introduction to Algorithms" by Cormen, Leiserson, Rivest and Stein. "The Algorithm Design Manual" by Skiena is easier to read.</li><li><b>Neighbours of this course</b>: <a href="../data-engineering/index.html">Data Engineering</a> shows how databases use trees and hashes, and <a href="../system-design/index.html">System Design</a> puts caches and queues to work.</li></ul>`,
      tip: 'You do not need to remember every line of code. Remember the <b>idea</b> and the <b>cost</b>. The code grows again from there.'
    }
  ],
  exercises: [
    {
      id: 'dsa-review-1',
      title: 'Once through the course',
      instructions: `<p>A little of everything. <code>friends</code> is a list of pairs who know each other. Write <code>introduce(friends, a, b)</code>: the shortest chain from <code>a</code> to <code>b</code> as a list of names, both included, or <code>None</code>. If there are several shortest ones, take the one that comes first in alphabetical order.</p>`,
      starter: py`
def introduce(friends, a, b):
    pass

print(introduce([("Ann", "Ben"), ("Ben", "Dan"), ("Ann", "Cleo"), ("Cleo", "Dan")], "Ann", "Dan"))
`,
      hint: 'BFS from b gives the distance to b for everybody. Then walk from a: always to the alphabetically first neighbour whose distance is one smaller.',
      solution: py`
from collections import deque

def introduce(friends, a, b):
    near = {a: set(), b: set()}
    for x, y in friends:
        near.setdefault(x, set()).add(y)
        near.setdefault(y, set()).add(x)
    far, queue = {b: 0}, deque([b])
    while queue:
        x = queue.popleft()
        for y in near[x]:
            if y not in far:
                far[y] = far[x] + 1
                queue.append(y)
    if a not in far:
        return None
    chain = [a]
    while chain[-1] != b:
        x = chain[-1]
        chain.append(min(y for y in near[x] if far.get(y) == far[x] - 1))
    return chain

print(introduce([("Ann", "Ben"), ("Ben", "Dan"), ("Ann", "Cleo"), ("Cleo", "Dan")], "Ann", "Dan"))
`,
      tests: py`
test('introduce([("Ann", "Ben"), ("Ben", "Dan"), ("Ann", "Cleo"), ("Cleo", "Dan")], "Ann", "Dan") gives ["Ann", "...', lambda: assert_equal(introduce([("Ann", "Ben"), ("Ben", "Dan"), ("Ann", "Cleo"), ("Cleo", "Dan")], "Ann", "Dan"), ["Ann", "Ben", "Dan"]))
test('introduce([("A", "B")], "A", "C") gives None', lambda: assert_equal(introduce([("A", "B")], "A", "C"), None))
test('introduce([], "A", "A") gives ["A"]', lambda: assert_equal(introduce([], "A", "A"), ["A"]))
test('introduce([(i, i + 1) for i in range(5000)], 0, 5000)[-1] gives 5000', lambda: assert_equal(introduce([(i, i + 1) for i in range(5000)], 0, 5000)[-1], 5000))
test('introduce([("S", "z"), ("S", "a"), ("a", "m"), ("m", "T"), ("z", "T")], "S", "T") gives ["S", "z", "T"]', lambda: assert_equal(introduce([("S", "z"), ("S", "a"), ("a", "m"), ("m", "T"), ("z", "T")], "S", "T"), ["S", "z", "T"]))
`
    },
    {
      id: 'dsa-review-2',
      title: 'Right or wrong?',
      instructions: `<p>Which of these statements are true? Write a dictionary <code>answers</code> with <code>True</code> or <code>False</code> for 1 to 8.</p>
        <ol><li>Binary search works on every list.</li><li>A dictionary in Python finds a key in O(1) on average.</li><li>Quicksort is never slower than O(n log n).</li><li>BFS finds the fewest steps if all roads count the same.</li><li>Dijkstra works with negative roads.</li><li>A heap is a sorted list.</li><li>A balanced tree with a million keys has about 20 levels.</li><li>If a problem is NP-complete, small inputs can still be solved exactly.</li></ol>`,
      starter: py`
answers = {
    1: None,
}
`,
      hint: 'Think of one counterexample for each. 3: a bad pivot. 5: a road that gives back later. 6: only the smallest one is sure.',
      solution: py`
answers = {1: False, 2: True, 3: False, 4: True, 5: False, 6: False, 7: True, 8: True}
`,
      tests: py`
RIGHT = {1: False, 2: True, 3: False, 4: True, 5: False, 6: False, 7: True, 8: True}
LESSONS = {1: "Chapter 8", 2: "Chapter 6", 3: "Chapter 9", 4: "Chapter 14", 5: "Chapter 15", 6: "Chapter 12", 7: "Chapter 11", 8: "Chapter 21"}
@test("All eight are answered")
def _(): assert_equal(sorted(k for k, v in answers.items() if v in (True, False)), list(range(1, 9)))
@test("All eight are right")
def _(): wrong = [f"number {k} (see {LESSONS[k]})" for k in RIGHT if answers.get(k) != RIGHT[k]]; assert_true(not wrong, "Look again at " + ", ".join(wrong) + ".")
`
    }
  ],
  quiz: [
    { q: 'Which structure would you choose for "the next most urgent task"?', options: ['A dictionary', 'A heap', 'A linked list'], answer: 1, explain: 'Always the smallest or biggest one, with new ones coming in.' },
    { q: 'What is the most important part of a dynamic programming solution?', options: ['One clear sentence that says what a box means', 'A table with two dimensions', 'The word "cache"'], answer: 0, explain: 'The code follows from the sentence.' },
    { q: 'You have a working solution that is quick enough. What now?', options: ['Make it quicker, whatever it costs', 'Use a more advanced structure', 'Test the edges, keep it simple and stop'], answer: 2, explain: 'Simple code that is quick enough is the goal.' }
  ],
  project: {
    id: 'dsa-review-p',
    title: 'The town in one program',
    instructions: `<p>The last task of the course. Parcel Town has roads <code>(a, b, minutes)</code> and parcels <code>(number, place, value)</code>. The driver starts at <code>"Depot"</code> and has <code>time</code> minutes. Every parcel must be brought <b>separately</b>: from the depot to its place and back again.</p>
      <p>Write <code>best_shift(roads, parcels, time)</code>: a pair <code>(value, numbers)</code>: the greatest total value, and the numbers of the chosen parcels, sorted. Places that cannot be reached are left out. In the tests the best choice is the only one. Up to 200 roads, 100 parcels, <code>time</code> up to 1000. You need two big ideas of this course, one after the other.</p>`,
    starter: py`
def best_shift(roads, parcels, time):
    pass

print(best_shift([("Depot", "Mill", 5), ("Mill", "Lake", 5)], [(1, "Mill", 10), (2, "Lake", 15), (3, "Depot", 1)], 20))
`,
    hint: 'Dijkstra from the depot gives the minutes. Each parcel then "weighs" 2 · minutes. The rest is the knapsack from Chapter 18, with a walk back through the table.',
    solution: py`
import heapq

def best_shift(roads, parcels, time):
    near = {}
    for a, b, m in roads:
        near.setdefault(a, []).append((b, m))
        near.setdefault(b, []).append((a, m))
    far, heap = {"Depot": 0}, [(0, "Depot")]
    while heap:
        d, p = heapq.heappop(heap)
        if d > far[p]:
            continue
        for q, m in near.get(p, []):
            if d + m < far.get(q, float("inf")):
                far[q] = d + m
                heapq.heappush(heap, (d + m, q))
    items = [(n, 2 * far[p], v) for n, p, v in parcels if p in far]
    best = [[0] * (time + 1)]
    for _, w, v in items:
        old = best[-1]
        best.append([max(old[k], v + old[k - w]) if k >= w else old[k] for k in range(time + 1)])
    chosen, k = [], time
    for i in range(len(items), 0, -1):
        if best[i][k] != best[i - 1][k]:
            chosen.append(items[i - 1][0])
            k -= items[i - 1][1]
    return best[-1][time], sorted(chosen)

print(best_shift([("Depot", "Mill", 5), ("Mill", "Lake", 5)], [(1, "Mill", 10), (2, "Lake", 15), (3, "Depot", 1)], 20))
`,
    tests: py`
import random
R = [("Depot", "Mill", 5), ("Mill", "Lake", 5), ("Depot", "Lake", 30), ("Isle", "Rock", 1)]
@test("A short shift")
def _(): assert_equal(best_shift(R, [(1, "Mill", 10), (2, "Lake", 15), (3, "Depot", 1)], 20), (16, [2, 3]))
@test("A longer shift")
def _(): assert_equal(best_shift(R, [(1, "Mill", 10), (2, "Lake", 15), (3, "Rock", 99)], 30), (25, [1, 2]))
@test("Nothing fits")
def _(): assert_equal([best_shift(R, [(1, "Lake", 5)], 3), best_shift([], [], 10)], [(0, []), (0, [])])
@test("The biggest size")
def _():
    r = random.Random(5); roads = [("Depot" if i == 1 else f"P{i - 1}", f"P{i}", r.randint(1, 9)) for i in range(1, 60)]; parcels = [(i, f"P{r.randint(1, 59)}", 2 ** i) for i in range(100)]; far, s = {"Depot": 0}, 0
    for a, b, m in roads: s += m; far[b] = s
    left, want = 1000, []
    v, got = best_shift(roads, parcels, 1000); assert_equal(v, sum(2 ** i for i in got)); assert_true(sum(2 * far[parcels[i][1]] for i in got) <= 1000)
    for i in range(99, -1, -1):
        w = 2 * far[parcels[i][1]]
        if w <= left: left -= w; want.append(i)
    assert_equal(got, sorted(want))
`
  }
});
