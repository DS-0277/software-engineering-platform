/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation, program): a program is shown
 * under the question, and tests/verify-dsa.js runs it and compares what it prints with the right option.
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain, code) {
    if (code) q += '<pre class="kl-code">' + (window.highlightCode ? window.highlightCode(code, 'python') : code) + '</pre>';
    all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter, run: code });
  }
  ask(1, 'Why does this course count steps and not seconds?', ['Seconds are too short to measure', 'The number of steps does not depend on the computer', 'Steps are always smaller than seconds', 'Python cannot measure time'], 1, 'The same code takes different times on different machines, but it always does the same work.');
  ask(1, 'A loop of n rounds contains another loop of n rounds. How often does the inner line run?', ['2 × n times', 'n + 2 times', 'n × n times', 'n times'], 2, 'Loops inside loops multiply. Loops one after the other add.');
  ask(1, 'What is a loop invariant?', ['A fact that is true at the start of every round', 'A variable that may not change', 'The number of rounds', 'A test that runs once at the end'], 0, 'When the last round is over, the fact is still true, and it tells you that the answer is right.');
  ask(1, 'You wrote a fast version of a function. What is the best way to look for mistakes in it?', ['Run it once with a big list', 'Read it aloud', 'Make it even faster', 'Compare it with a slow, simple version on many small random inputs'], 3, 'A disagreement gives you a mistake and a tiny example of it at the same time.');
  ask(2, 'Which list is ordered from the slowest growth to the fastest?', ['<code>O(n)</code>, <code>O(log n)</code>, <code>O(n²)</code>', '<code>O(1)</code>, <code>O(n log n)</code>, <code>O(n)</code>', '<code>O(log n)</code>, <code>O(n log n)</code>, <code>O(n²)</code>', '<code>O(2ⁿ)</code>, <code>O(n²)</code>, <code>O(n)</code>'], 2, 'Logarithmic, then a little more than linear, then quadratic.');
  ask(2, 'What does this program print?', ['4', '7', 'None', '2'], 0, 'It prints 4, the first item that appears twice. count is a hidden loop, so the worst case is O(n²).', py`
def f(items):
    for x in items:
        if items.count(x) > 1:
            return x

print(f([4, 7, 4, 7]))
`);
  ask(2, 'A search that halves needs 20 steps for a million items. How many for 4 million?', ['80', '40', '21', '22'], 3, 'Four times as many items are two doublings, so two more steps.');
  ask(2, '<code>append</code> on a dynamic array is amortized <code>O(1)</code>. What does that mean?', ['A single append can be slow, but many appends together cost a constant amount each', 'Every append takes the same time', 'Appends are only quick for small lists', 'The average over random lists is constant'], 0, 'Moving to a bigger place is expensive but rare.');
  ask(3, 'Why is reading <code>a[i]</code> in an array O(1)?', ['The array is sorted', 'The processor remembers all items', 'The address of box i can be calculated directly', 'Arrays are short'], 2, 'Start address plus i times the box size.');
  ask(3, 'You insert at the front of a list with 1,000 items. What happens?', ['Nothing moves', '1,000 items move one place', 'The list is sorted again', '10 items move'], 1, 'Everybody behind the new item has to make room, so it is O(n).');
  ask(3, '<code>total</code> holds running totals with a 0 in front. What is the sum of positions 3 to 5?', ['<code>total[5] - total[3]</code>', '<code>total[6] - total[3]</code>', '<code>total[5] - total[2]</code>', '<code>total[6] - total[2]</code>'], 1, 'Everything up to and including 5, minus everything before 3.');
  ask(3, 'What does this program print?', ['5', '3', '6', '9'], 2, 'The best row is 5, -1, 2.', py`
here = best = 0
for x in [3, -4, 5, -1, 2]:
    here = max(x, here + x)
    best = max(best, here)
print(best)
`);
  ask(4, 'What is slow in a linked list?', ['Adding in front', 'Reaching the item at position i', 'Removing the head', 'Linking two lists when you hold both ends'], 1, 'You have to follow the links from the head.');
  ask(4, 'You insert X between B and C. Which order is right?', ['<code>B.next = X</code>, then <code>X.next = B.next</code>', '<code>X.next = B.next</code>, then <code>B.next = X</code>', '<code>C.next = X</code>, then <code>X.next = B</code>', 'The order does not matter'], 1, 'Otherwise the way to C is lost.');
  ask(4, 'What are a slow and a fast pointer good for?', ['Sorting a list', 'Copying a list', 'Finding the middle and finding loops with O(1) memory', 'Adding numbers'], 2, 'Fast takes two steps, slow takes one.');
  ask(4, 'Array and linked list are both O(n) to walk through. Why is the array usually faster?', ['Neighbours in memory are loaded into the cache together', 'Arrays have fewer items', 'Linked lists are sorted', 'Python stores arrays on the disk'], 0, 'Big-O drops exactly this kind of constant.');
  ask(5, 'You push A, B, C on a stack and pop once. Then you push D. What comes off if you pop everything?', ['A, B, D', 'D, B, A', 'D, C, B, A', 'B, A, D'], 1, 'C left first. Then D is on top of B and A.');
  ask(5, 'Why does a ring buffer use <code>%</code>?', ['To count the items', 'To sort them', 'To go on at place 0 after the last place', 'To save memory'], 2, '(front + count) % capacity takes you round the corner.');
  ask(5, 'You need the 10 newest messages, and older ones may disappear. What fits best?', ['<code>deque(maxlen=10)</code>', 'A stack', 'A sorted list', 'A dictionary'], 0, 'The oldest one falls out by itself.');
  ask(5, 'What does this program print?', ['{2: 5, 5: 3}', '{2: 5, 3: 4, 4: None}', '{2: 5, 3: 4}', '{5: 2, 4: 3}'], 2, '5 answers 2, and 4 answers 3. 5 and 4 are still waiting.', py`
waiting, answer = [], {}
for x in [2, 5, 3, 4]:
    while waiting and waiting[-1] < x:
        answer[waiting.pop()] = x
    waiting.append(x)
print(answer)
`);
  ask(6, 'What does a hash function do?', ['It turns a key into a number that leads to a box', 'It sorts the keys', 'It makes a password safe', 'It removes doubles'], 0, 'The same key must always give the same number.');
  ask(6, 'What is a collision?', ['A key is missing', 'The table is full', 'Two different keys get the same box', 'Two equal keys'], 2, 'Chaining and probing are the two answers to it.');
  ask(6, 'In a table with linear probing you remove a key. Why is a tombstone needed?', ['To count the removed keys', 'Otherwise searches stop too early and miss keys behind it', 'To save memory', 'To keep the order'], 1, 'An empty box means "not here", and that would be a lie.');
  ask(6, 'Which value can be a dictionary key in Python?', ['<code>[1, 2]</code>', '<code>{1, 2}</code>', '<code>{"a": 1}</code>', '<code>(1, 2)</code>'], 3, 'A tuple of unchangeable values cannot change, so its hash stays the same.');
  ask(7, 'What does this print?', ['<code>4321</code>', '<code>1234</code>', '<code>01234</code>', '<code>10</code>'], 1, 'The number is added after the inner call has finished, so 1 comes first.', py`
def f(n):
    if n == 0:
        return ""
    return f(n - 1) + str(n)

print(f(4))
`);
  ask(7, 'A recursion has depth n and makes one call per level. What does it cost in memory?', ['<code>O(1)</code>', '<code>O(log n)</code>', '<code>O(n)</code>, for the waiting calls', '<code>O(n²)</code>'], 2, 'Each waiting call keeps its frame on the call stack.');
  ask(7, '<code>T(n) = 2 T(n/2) + n</code>. What is the total?', ['<code>O(log n)</code>', '<code>O(n)</code>', '<code>O(n log n)</code>', '<code>O(n²)</code>'], 2, 'All log n levels cost n each.');
  ask(7, 'Which recursion becomes a simple loop with constant memory?', ['One where the recursive call is the last thing that happens', 'One with two calls', 'One without a base case', 'One over a tree'], 0, 'Nothing waits, so nothing must be remembered.');
  ask(8, 'Which data can you search with plain binary search?', ['Any list', 'A sorted list with fast access to every position', 'A linked list', 'A set'], 1, 'It must jump to the middle, and one look must tell the direction.');
  ask(8, 'What does this print?', ['<code>2</code>', '<code>4</code>', '<code>3</code>', '<code>1</code>'], 2, 'The distance of the two borders is the number of 3s.', py`
from bisect import bisect_left, bisect_right

a = [1, 3, 3, 3, 8]
print(bisect_right(a, 3) - bisect_left(a, 3))
`);
  ask(8, 'About how many looks does binary search need for a billion sorted items?', ['30', '1,000', '31,623', '500 million'], 0, '2³⁰ is about a billion.');
  ask(8, 'You want the smallest van that makes the job in 5 trips. Which idea is best?', ['Try all sizes from 1', 'Sort the parcels and take the median', 'Take the biggest parcel times 5', 'Search between "surely too small" and "surely enough", and check each guess'], 3, 'If one size works, every bigger one works too, so there is one border.');
  ask(9, 'Which sort always needs O(n log n), whatever the input looks like?', ['Quicksort', 'Insertion sort', 'Merge sort', 'Bubble sort'], 2, 'It always splits in the middle and merges every level once.');
  ask(9, 'What does this print?', ['<code>[\'fig\', \'pear\', \'plum\', \'kiwi\', \'apple\']</code>', '<code>[\'fig\', \'kiwi\', \'pear\', \'plum\', \'apple\']</code>', '<code>[\'apple\', \'fig\', \'kiwi\', \'pear\', \'plum\']</code>', '<code>[\'fig\', \'kiwi\', \'plum\', \'pear\', \'apple\']</code>'], 0, 'Python\'s sort is stable, so words with the same length keep their order.', py`
words = ["pear", "fig", "plum", "kiwi", "apple"]
print(sorted(words, key=len))
`);
  ask(9, 'When does quicksort become O(n²)?', ['When the list has more than a million items', 'When all items are different', 'When the pivot is again and again the smallest or biggest item', 'Never'], 2, 'Then each pass finishes only one item. Random pivots protect you.');
  ask(9, 'You need the median of a million unsorted numbers, once. What is the best choice?', ['Bubble sort and the middle', 'A linked list', 'Binary search', 'Quickselect'], 3, 'It goes on with only one side, so it is O(n) on average.');
  ask(10, 'What does this print?', ['<code>4236</code>', '<code>2346</code>', '<code>3264</code>', '<code>4263</code>'], 1, 'It is inorder: left, node, right. For a search tree the result is sorted.', py`
def walk(node):
    if node:
        value, left, right = node
        walk(left)
        print(value, end="")
        walk(right)

walk((4, (2, None, (3, None, None)), (6, None, None)))
`);
  ask(10, 'A search tree has a million keys and is bushy. About how many steps does one search need?', ['1', '20', '1,000', '500,000'], 1, 'It goes down one level at each step, and there are about 20 levels.');
  ask(10, 'You delete a node with two children from a search tree. What takes its place?', ['Its left child', 'The last leaf', 'The smallest key of its right subtree', 'Nothing, the place stays empty'], 2, 'It is the next bigger key, so the order stays correct.');
  ask(10, 'Which structure turns a depth-first walk into a level-by-level walk?', ['A bigger stack', 'A sorted list', 'A set', 'A queue in place of the stack'], 3, 'The oldest node is visited first, so one level is finished before the next begins.');
  ask(11, 'You add the keys 1 to 1000 in sorted order to a plain search tree. What is its height?', ['9', '31', '500', '999'], 3, 'Every key goes to the right of the last one, so the tree is a chain.');
  ask(11, 'What does a rotation keep the same?', ['The height', 'The sorted order of the keys', 'The root', 'The number of leaves'], 1, 'Inorder gives the same list before and after the turn.');
  ask(11, 'Why do databases prefer B-trees over binary trees?', ['They need no order', 'They use no memory', 'One node fills a disk page, so only a few slow reads are needed', 'They are easier to write'], 2, 'Hundreds of keys per node make the tree very flat.');
  ask(11, 'How does a skip list stay quick?', ['It rotates nodes', 'It sorts itself every hour', 'It limits the number of keys', 'Random heights build express lanes over the list'], 3, 'On average half of the nodes reach each next lane.');
  ask(12, 'Which list is a valid min-heap?', ['<code>[5, 3, 8, 1]</code>', '<code>[1, 4, 2, 9, 5]</code>', '<code>[2, 1, 3]</code>', '<code>[1, 6, 2, 5]</code>'], 1, 'Every parent must be at most as big as its children at 2i + 1 and 2i + 2.');
  ask(12, 'What does this print?', ['<code>5 1</code>', '<code>8 5</code>', '<code>1 2</code>', '<code>2 1</code>'], 2, 'The heap always gives the smallest item first.', py`
import heapq

h = [5, 1, 8, 3]
heapq.heapify(h)
heapq.heappush(h, 2)
print(heapq.heappop(h), heapq.heappop(h))
`);
  ask(12, 'You need the 10 biggest of a billion numbers that arrive one after the other. What do you keep in memory?', ['All numbers', 'The first 10 numbers', 'A max-heap with a billion items', 'A min-heap with the 10 biggest so far'], 3, 'A new number only has to beat the smallest of the ten.');
  ask(12, 'What does building a heap with heapify cost?', ['<code>O(log n)</code>', '<code>O(n)</code>', '<code>O(n log n)</code>', '<code>O(n²)</code>'], 1, 'Most nodes are near the bottom and sink only a little.');
  ask(13, 'A trie holds car, card, cat and dog. How many letter nodes does it have?', ['4', '8', '13', '7'], 1, 'c, a, r, d, t for the first three words, and d, o, g for the last one.');
  ask(13, 'What does this print?', ['<code>0 car</code>', '<code>1 cat</code>', '<code>2 cat</code>', '<code>1 card</code>'], 3, 'In a sorted list, all words with the same beginning stand side by side.', py`
from bisect import bisect_left

words = ["cab", "car", "card", "cat", "dog"]
i = bisect_left(words, "car")
print(i, words[i + 1])
`);
  ask(13, 'What is the failure table of the pattern <code>abab</code>?', ['<code>[0, 0, 1, 2]</code>', '<code>[0, 1, 2, 3]</code>', '<code>[0, 0, 0, 0]</code>', '<code>[1, 2, 1, 2]</code>'], 0, '<code>aba</code> begins and ends with <code>a</code>, and <code>abab</code> begins and ends with <code>ab</code>.');
  ask(13, 'One big text never changes, and thousands of people search in it. What do you prepare?', ['A failure table for each search', 'A heap of all letters', 'A suffix array of the text', 'Nothing'], 2, 'Prepare once, then each search needs only <code>O(m log n)</code>.');
  ask(14, 'A graph without directions has 10 edges. What is the sum of all degrees?', ['10', '5', '20', '100'], 2, 'Each edge has two ends.');
  ask(14, 'What does this print?', ['<code>ABCD</code>', '<code>ABDC</code>', '<code>ACBD</code>', '<code>ABCDD</code>'], 0, 'A queue gives breadth-first order: ring by ring.', py`
from collections import deque

graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
seen, queue, order = {"A"}, deque(["A"]), []
while queue:
    node = queue.popleft()
    order.append(node)
    for near in graph[node]:
        if near not in seen:
            seen.add(near)
            queue.append(near)
print("".join(order))
`);
  ask(14, 'You want the path with the fewest roads. Which search?', ['DFS, because it is deep', 'BFS, because it goes ring by ring', 'Both always find it', 'Topological sort'], 1, 'DFS finds a path, but perhaps a long one.');
  ask(14, 'Kahn\'s method stops, and some tasks were never ready. What does it mean?', ['The queue was too small', 'These tasks have no arrows', 'The tasks are finished', 'These tasks are in a cycle, or wait for one'], 3, 'Each of them still waits for another one that never gets ready.');
  ask(15, 'The roads of a map have different lengths, all above 0. Which method finds the shortest ways from one place?', ['BFS', 'Dijkstra', 'Topological sort', 'Kruskal'], 1, 'BFS counts roads, not kilometres.');
  ask(15, 'What does this print?', ['<code>1</code>', '<code>3</code>', '<code>2</code>', '<code>5</code>'], 2, 'Three pairs join groups. "AC" are together already. E stays alone.', py`
parent = {x: x for x in "ABCDE"}

def find(x):
    while parent[x] != x:
        x = parent[x]
    return x

groups = 5
for a, b in ("AB", "CD", "BD", "AC"):
    ra, rb = find(a), find(b)
    if ra != rb:
        parent[ra] = rb
        groups -= 1
print(groups)
`);
  ask(15, 'You connect 12 houses with a minimum spanning tree. How many cables?', ['12', '66', '24', '11'], 3, 'One less than the number of houses.');
  ask(15, 'What does Bellman-Ford find that Dijkstra cannot handle?', ['Ways with negative costs', 'Ways in big graphs', 'Ways in trees', 'Ways with equal costs'], 0, 'It relaxes all edges again and again, so an early mistake is corrected.');
  ask(16, 'Coins 1, 3 and 4. Which amount shows that "the biggest coin first" can be wrong?', ['5', '4', '6', '7'], 2, 'Greedy: 4 + 1 + 1. Better: 3 + 3.');
  ask(16, 'What does this print?', ['<code>2</code>', '<code>3</code>', '<code>4</code>', '<code>5</code>'], 1, '(2, 3), then (3, 4), then (4, 7). The last one starts at 6 and overlaps.', py`
requests = [(1, 5), (2, 3), (3, 4), (4, 7), (6, 8)]
free, count = 0, 0
for start, end in sorted(requests, key=lambda r: r[1]):
    if start >= free:
        count += 1
        free = end
print(count)
`);
  ask(16, 'In a Huffman tree, the rarest letters stand', ['near the root', 'always on the left', 'in the middle', 'at the deepest places'], 3, 'They are joined first, and every later join pushes them one step down.');
  ask(16, 'What is the best proof that a greedy rule is <b>wrong</b>?', ['It is slow', 'One input for which another answer is better', 'It needs sorting', 'It has no loop'], 1, 'One counterexample is enough.');
  ask(17, 'What are the three steps inside the loop of a backtracking program?', ['Sort, search, stop', 'Choose, explore, take back', 'Push, pop, peek', 'Split, solve, combine'], 1, 'Taking the choice back makes room for the next one.');
  ask(17, 'What does this print?', ['<code>12 DC</code>', '<code>6 AB</code>', '<code>6 CD</code>', '<code>16 DD</code>'], 2, 'Pairs without order: AB, AC, AD, BC, BD, CD.', py`
out = []
def go(text, start):
    if len(text) == 2:
        out.append(text)
        return
    for i in range(start, 4):
        go(text + "ABCD"[i], i + 1)
go("", 0)
print(len(out), out[-1])
`);
  ask(17, 'In minimax it is the opponent\'s turn, and the moves are worth 4, −1 and 7 for you. What is the position worth?', ['7', '4', '10', '−1'], 3, 'A perfect opponent takes the move that is worst for you.');
  ask(17, 'How many subsets does a set with 20 things have?', ['1,048,576', '400', '20', '190'], 0, '2 to the power of 20.');
  ask(18, 'When is dynamic programming useful?', ['When all small questions are different', 'When the same small questions come again and again', 'When the data is sorted', 'When there is only one choice'], 1, 'Each answer is worked out once and written down.');
  ask(18, 'What does this print?', ['<code>[1, 1, 2, 3, 5]</code>', '<code>[1, 2, 3, 4, 5, 6]</code>', '<code>[1, 1, 2, 3, 5, 8]</code>', '<code>[1, 1, 2, 4, 8, 16]</code>'], 2, 'Each number is the sum of the two before it.', py`
ways = [1, 1]
for i in range(2, 6):
    ways.append(ways[i - 1] + ways[i - 2])
print(ways)
`);
  ask(18, 'What is the edit distance between "house" and "mouse"?', ['1', '2', '0', '5'], 0, 'One swap: h for m.');
  ask(18, 'One row, each parcel only once. Why do you fill the knapsack row from right to left?', ['It is quicker', 'The van is loaded from the back', 'The weights are sorted', 'So that the numbers you read do not contain this parcel yet'], 3, 'From left to right, the same parcel could be taken several times.');
  ask(19, 'What does this print?', ['32', '2', '0', '17'], 1, 'Everything that appears twice cancels out.', py`
left = 0
for n in [6, 9, 6, 2, 9]:
    left ^= n
print(left)
`);
  ask(19, 'You test whether 9,999 is a prime. How far must you look?', ['Up to 9,998', 'Up to 5,000', 'Up to 99', 'Up to 10'], 2, 'One of the two factors is never bigger than the root.');
  ask(19, 'How many multiplications does <code>pow(a, n, m)</code> need for n = 1,000,000,000?', ['About 30 to 60', '1,000,000,000', 'About 31,000', '500,000,000'], 0, 'The exponent is halved in each round.');
  ask(19, 'In how many ways can you choose 2 of 10 people, if the order does not matter?', ['20', '90', '100', '45'], 3, '10 · 9 / 2.');
  ask(20, 'An LRU cache is full. A new thing comes. What is thrown out?', ['The biggest thing', 'The thing that was used most often', 'The thing that was not used for the longest time', 'The newest thing'], 2, 'Least recently used.');
  ask(20, 'What does this print?', ['28', '11', '39', '48'], 0, 'Boxes 6 (110) and 4 (100): 11 + 17.', py`
box = [0, 5, 8, 8, 17, 9, 11, 7, 39]
i, total = 6, 0
while i:
    total += box[i]
    i -= i & -i
print(total)
`);
  ask(20, 'A Bloom filter says that a name was never added. How sure is that?', ['It is always right', 'It is right in 99 of 100 cases', 'It is a guess', 'It depends on the number of names'], 0, 'Only a "yes" can be wrong.');
  ask(20, 'Numbers change often, and you ask for sums of parts. How long does each step take with a segment tree?', ['O(1)', 'O(n)', 'O(n log n)', 'O(log n)'], 3, 'Only one way through the tree is touched.');

  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();
