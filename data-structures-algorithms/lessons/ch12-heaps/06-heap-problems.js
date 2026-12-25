window.LESSONS.push({
  id: 'heap-problems',
  title: 'Problem Set: Heaps',
  summary: 'Six problems from easy to hard. Who must be found quickly, again and again?',
  sections: [
    {
      heading: 'Signs of a heap',
      html: `
        <ul><li>"The next smallest", "the most urgent", "the earliest end".</li><li>"The k best", "the k-th biggest".</li><li>You take the best one, change it, and put it back.</li><li>You must always know the smaller or bigger end of a group that changes.</li></ul>`
    }
  ],
  exercises: [
    {
      id: 'heap-problems-1',
      title: '1. The last stone',
      instructions: `<p>Two heaviest stones smash together. If they are equal, both are gone. Otherwise the difference stays as a new stone. Repeat until at most one is left. Write <code>last_stone(stones)</code>: its weight, or 0.</p>`,
      starter: py`
import heapq

def last_stone(stones):
    pass
`,
      hint: 'A max-heap with negative numbers. Take two, push the difference if it is not 0.',
      solution: py`
import heapq

def last_stone(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        a, b = -heapq.heappop(heap), -heapq.heappop(heap)
        if a != b:
            heapq.heappush(heap, b - a)
    return -heap[0] if heap else 0
`,
      tests: py`
test('last_stone([2, 7, 4, 1, 8, 1]) gives 1', lambda: assert_equal(last_stone([2, 7, 4, 1, 8, 1]), 1))
test('last_stone([3, 3]) gives 0', lambda: assert_equal(last_stone([3, 3]), 0))
test('last_stone([5]) gives 5', lambda: assert_equal(last_stone([5]), 5))
test('last_stone([]) gives 0', lambda: assert_equal(last_stone([]), 0))
`
    },
    {
      id: 'heap-problems-2',
      title: '2. Tie the ropes',
      instructions: `<p>Tying two ropes together costs the sum of their lengths. Write <code>tie(ropes)</code>: the lowest total cost to make one rope.</p>`,
      starter: py`
import heapq

def tie(ropes):
    pass
`,
      hint: 'Always tie the two shortest.',
      solution: py`
import heapq

def tie(ropes):
    heap, cost = list(ropes), 0
    heapq.heapify(heap)
    while len(heap) > 1:
        both = heapq.heappop(heap) + heapq.heappop(heap)
        cost += both
        heapq.heappush(heap, both)
    return cost
`,
      tests: py`
test('tie([4, 3, 2, 6]) gives 29', lambda: assert_equal(tie([4, 3, 2, 6]), 29))
test('tie([5]) gives 0', lambda: assert_equal(tie([5]), 0))
test('tie([]) gives 0', lambda: assert_equal(tie([]), 0))
test('tie([1, 1, 1, 1]) gives 8', lambda: assert_equal(tie([1, 1, 1, 1]), 8))
`
    },
    {
      id: 'heap-problems-3',
      title: '3. How many rooms?',
      instructions: `<p>Meetings are <code>(start, end)</code>. A room is free again at the end time. Write <code>rooms(meetings)</code>: the smallest number of rooms.</p>`,
      starter: py`
import heapq

def rooms(meetings):
    pass
`,
      hint: 'Sort by start. The heap holds the end times of the used rooms. If the earliest end is not later than the new start, that room is used again.',
      solution: py`
import heapq

def rooms(meetings):
    ends = []
    for start, end in sorted(meetings):
        if ends and ends[0] <= start:
            heapq.heapreplace(ends, end)
        else:
            heapq.heappush(ends, end)
    return len(ends)
`,
      tests: py`
test('rooms([(0, 30), (5, 10), (15, 20)]) gives 2', lambda: assert_equal(rooms([(0, 30), (5, 10), (15, 20)]), 2))
test('rooms([(7, 10), (2, 4)]) gives 1', lambda: assert_equal(rooms([(7, 10), (2, 4)]), 1))
test('rooms([(1, 5), (5, 9)]) gives 1', lambda: assert_equal(rooms([(1, 5), (5, 9)]), 1))
test('rooms([]) gives 0', lambda: assert_equal(rooms([]), 0))
test('rooms([(1, 9), (2, 9), (3, 9)]) gives 3', lambda: assert_equal(rooms([(1, 9), (2, 9), (3, 9)]), 3))
`
    },
    {
      id: 'heap-problems-4',
      title: '4. No two neighbours alike',
      instructions: `<p>Write <code>spread(text)</code>: a new order of the letters so that no two equal letters stand side by side, or <code>""</code> if that is impossible.</p>`,
      starter: py`
import heapq

def spread(text):
    pass
`,
      hint: 'Always take the most common letter that is not the last one used. Hold the used letter back for one round, then put it in the heap again.',
      solution: py`
import heapq
from collections import Counter

def spread(text):
    heap = [(-n, c) for c, n in Counter(text).items()]
    heapq.heapify(heap)
    out, held = [], None
    while heap:
        n, c = heapq.heappop(heap)
        out.append(c)
        if held:
            heapq.heappush(heap, held)
        held = (n + 1, c) if n + 1 else None
    return "" if held else "".join(out)
`,
      tests: py`
def good(t):
    r = spread(t); return sorted(r) == sorted(t) and all(a != b for a, b in zip(r, r[1:]))
@test("Possible")
def _(): assert_true(all(good(t) for t in ("aab", "aabbcc", "x", "aaabbc", "vvvlo")), "No letter may stand beside itself, and none may be lost.")
@test("Impossible")
def _(): assert_equal([spread("aaab"), spread("zz"), spread("")], ["", "", ""])
`
    },
    {
      id: 'heap-problems-5',
      title: '5. The k-th smallest in a table',
      instructions: `<p>Each row and each column of <code>table</code> is sorted. Write <code>kth(table, k)</code>: the k-th smallest number (<code>k</code> starts at 1), without looking at everything.</p>`,
      starter: py`
import heapq

def kth(table, k):
    pass
`,
      hint: 'It is like merging the rows: the heap holds the front item of each row. Take k times.',
      solution: py`
import heapq

def kth(table, k):
    heap = [(row[0], i, 0) for i, row in enumerate(table[:k])]
    heapq.heapify(heap)
    for _ in range(k - 1):
        _, i, j = heapq.heappop(heap)
        if j + 1 < len(table[i]):
            heapq.heappush(heap, (table[i][j + 1], i, j + 1))
    return heap[0][0]
`,
      tests: py`
test('kth([[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8) gives 13', lambda: assert_equal(kth([[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8), 13))
test('kth([[-5]], 1) gives -5', lambda: assert_equal(kth([[-5]], 1), -5))
test('kth([[1, 2], [1, 3]], 2) gives 1', lambda: assert_equal(kth([[1, 2], [1, 3]], 2), 1))
test('kth([[1, 2], [3, 4]], 4) gives 4', lambda: assert_equal(kth([[1, 2], [3, 4]], 4), 4))
`
    }
  ],
  quiz: [
    { q: '"Merge the logs of 50 servers, each sorted by time." What do you use?', options: ['A heap with the front line of each log', 'One big sort without using the order', 'A stack'], answer: 0, explain: 'The heap never holds more than 50 lines.' },
    { q: '"The 100 most expensive orders of the year, from a stream."', options: ['A max-heap with all orders', 'A min-heap with 100 orders', 'Two heaps'], answer: 1, explain: 'The cheapest of the best hundred is the one to beat.' },
    { q: 'When is a heap <b>not</b> the right tool?', options: ['To always get the next smallest', 'To merge many sorted lists', 'To check quickly whether a certain number is in it'], answer: 2, explain: 'A heap has to be searched from end to end. Use a set for that.' }
  ],
  project: {
    id: 'heap-problems-p',
    title: '6. The busy machine',
    instructions: `<p>Each task is <code>(arrives, takes)</code>. One machine does one task at a time. When it is free, it takes from the waiting tasks the one with the <b>shortest</b> time, and in a tie the one with the smaller number. If nothing is waiting, it sleeps until the next task arrives. Write <code>order(tasks)</code>: the task numbers (0, 1, 2 …) in the order they are done, and <code>average_wait(tasks)</code>: the average time between arrival and start.</p>`,
    starter: py`
import heapq

def order(tasks):
    pass

def average_wait(tasks):
    pass
`,
    hint: 'Sort the numbers by arrival. Loop: put all tasks that have arrived by now into a heap (takes, number). If it is empty, jump to the next arrival. Otherwise take one and move the clock.',
    solution: py`
import heapq

def run(tasks):
    coming = sorted(range(len(tasks)), key=lambda i: tasks[i][0])
    heap, now, i, done = [], 0, 0, []
    while heap or i < len(coming):
        if not heap:
            now = max(now, tasks[coming[i]][0])
        while i < len(coming) and tasks[coming[i]][0] <= now:
            heapq.heappush(heap, (tasks[coming[i]][1], coming[i]))
            i += 1
        takes, number = heapq.heappop(heap)
        done.append((number, now - tasks[number][0]))
        now += takes
    return done

def order(tasks):
    return [number for number, _ in run(tasks)]

def average_wait(tasks):
    return sum(wait for _, wait in run(tasks)) / len(tasks) if tasks else 0
`,
    tests: py`
test('order([(1, 2), (2, 4), (3, 2), (4, 1)]) gives [0, 2, 3, 1]', lambda: assert_equal(order([(1, 2), (2, 4), (3, 2), (4, 1)]), [0, 2, 3, 1]))
test('order([(7, 10), (7, 12), (7, 5), (7, 4), (7, 2)]) gives [4, 3, 2, 0, 1]', lambda: assert_equal(order([(7, 10), (7, 12), (7, 5), (7, 4), (7, 2)]), [4, 3, 2, 0, 1]))
test('order([]) gives []', lambda: assert_equal(order([]), []))
test('order([(100, 5), (0, 1)]) gives [1, 0]', lambda: assert_equal(order([(100, 5), (0, 1)]), [1, 0]))
test('average_wait([(1, 2), (2, 4), (3, 2), (4, 1)]) gives 1.25', lambda: assert_equal(average_wait([(1, 2), (2, 4), (3, 2), (4, 1)]), 1.25))
test('average_wait([(0, 3)]) gives 0', lambda: assert_equal(average_wait([(0, 3)]), 0))
`
  }
});
