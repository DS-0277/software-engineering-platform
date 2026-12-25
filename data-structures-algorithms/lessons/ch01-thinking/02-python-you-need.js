window.LESSONS.push({
  id: 'python-you-need',
  title: 'The Python You Need',
  summary: 'Everything the course uses from Python, on one page and with a short check of each part.',
  sections: [
    {
      heading: 'What you should already know',
      html: `
        <p>This course uses a small part of Python: variables, <code>if</code>, loops, functions, lists, dictionaries, sets and simple classes. If one of these is new to you, visit the <a href="../python/index.html">Python course</a> first. You need its first three chapters and the start of the chapter on classes.</p>`
    },
    {
      heading: 'Lists and slices',
      html: `
        <p>Nearly every algorithm here works on a list. You read by position with <code>items[i]</code>, count from the end with <code>items[-1]</code>, and take a piece with <code>items[a:b]</code>. The piece starts at <code>a</code> and stops <b>before</b> <code>b</code>.</p>`,
      examples: [
        { code: py`
items = [40, 10, 30, 20]
print(items[0], items[-1], items[1:3], len(items))

for i, value in enumerate(items):
    print(i, value)

items[1], items[2] = items[2], items[1]      # swap two places
print(items)
print([value // 10 for value in items if value > 15])
` }
      ],
      tip: 'A slice makes a copy. That is handy, but copying a million items takes time, so the course often passes two positions instead of a slice.'
    },
    {
      heading: 'Classes, just enough',
      html: `
        <p>We use a class when a structure needs more than one value to describe it. <code>__init__</code> runs when you make one. <code>self</code> is the one you are working on.</p>`,
      examples: [
        { code: py`
class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

b = Node("b")
a = Node("a", b)
print(a.value, a.next.value, a.next.next)
` }
      ]
    },
    {
      heading: 'Tools from the standard library',
      html: `
        <p>Python brings good tools: <code>collections</code> (deque, Counter, defaultdict), <code>heapq</code>, <code>bisect</code> and <code>functools.cache</code>. We first build each idea by hand, then use the ready tool.</p>`,
      examples: [
        { code: py`
from collections import Counter, defaultdict, deque

print(Counter("banana"))
groups = defaultdict(list)
for word in ["cat", "car", "dog"]:
    groups[word[0]].append(word)
print(dict(groups))
line = deque([1, 2, 3]); line.appendleft(0); line.pop()
print(line)
` }
      ]
    }
  ],
  exercises: [
    {
      id: 'python-you-need-1',
      title: 'Biggest and where',
      instructions: `<p>Write <code>biggest(items)</code>. Return a pair: the biggest value and its position. If the biggest value appears twice, return the first position. The list is never empty. Do not use <code>max</code>.</p>`,
      starter: py`
def biggest(items):
    pass

print(biggest([3, 9, 4, 9]))
`,
      hint: 'Remember the best position so far, starting with 0. Move it only when a value is strictly bigger.',
      solution: py`
def biggest(items):
    best = 0
    for i, value in enumerate(items):
        if value > items[best]:
            best = i
    return items[best], best

print(biggest([3, 9, 4, 9]))
`,
      tests: py`
test('biggest([3, 9, 4, 9]) gives (9, 1)', lambda: assert_equal(biggest([3, 9, 4, 9]), (9, 1)))
test('biggest([5]) gives (5, 0)', lambda: assert_equal(biggest([5]), (5, 0)))
test('biggest([-3, -1, -2]) gives (-1, 1)', lambda: assert_equal(biggest([-3, -1, -2]), (-1, 1)))
test("It does not use max", lambda: assert_true(not calls("max"), "Find it with your own loop."))
`
    },
    {
      id: 'python-you-need-2',
      title: 'Group the words',
      instructions: `<p>Write <code>by_length(words)</code>. Return a dictionary from each length to the list of words with that length, in the order they came.</p>`,
      starter: py`
def by_length(words):
    pass

print(by_length(["to", "sea", "we", "go"]))
`,
      hint: 'Use a defaultdict(list) and append each word under len(word). Turn it into a normal dict at the end.',
      solution: py`
from collections import defaultdict

def by_length(words):
    groups = defaultdict(list)
    for word in words:
        groups[len(word)].append(word)
    return dict(groups)

print(by_length(["to", "sea", "we", "go"]))
`,
      tests: py`
test('by_length(["to", "sea", "we", "go"]) gives {2: ["to", "we", "go"], 3: ["sea"]}', lambda: assert_equal(by_length(["to", "sea", "we", "go"]), {2: ["to", "we", "go"], 3: ["sea"]}))
test('by_length([]) gives {}', lambda: assert_equal(by_length([]), {}))
`
    }
  ],
  quiz: [
    { q: 'What is <code>[5, 6, 7, 8][1:3]</code>?', options: ['<code>[5, 6, 7]</code>', '<code>[6, 7]</code>', '<code>[6, 7, 8]</code>'], answer: 1, explain: 'It starts at position 1 and stops before position 3.' },
    { q: 'What does <code>items[-1]</code> give?', options: ['The last item', 'An error', 'The first item'], answer: 0, explain: 'Negative positions count from the end.' },
    { q: 'What does <code>a, b = b, a</code> do?', options: ['It copies a into b', 'It swaps the two values', 'It compares them'], answer: 1, explain: 'Python works out the right side first, then hands out both values.' }
  ],
  project: {
    id: 'python-you-need-p',
    title: 'A playlist',
    instructions: `<p>Write a class <code>Playlist</code>. <code>add(title)</code> puts a song at the end. <code>move_up(i)</code> swaps song <code>i</code> with the one before it, and does nothing for <code>i = 0</code>. <code>titles()</code> returns the list of titles.</p>`,
    starter: py`
class Playlist:
    pass
`,
    hint: 'Keep self.songs as a list. In move_up, check i > 0 and swap positions i and i - 1.',
    solution: py`
class Playlist:
    def __init__(self):
        self.songs = []

    def add(self, title):
        self.songs.append(title)

    def move_up(self, i):
        if i > 0:
            self.songs[i], self.songs[i - 1] = self.songs[i - 1], self.songs[i]

    def titles(self):
        return self.songs
`,
    tests: py`
def make(*titles):
    p = Playlist()
    for t in titles: p.add(t)
    return p
@test("Songs keep their order")
def _(): assert_equal(make("a", "b").titles(), ["a", "b"])
@test("move_up swaps with the one before")
def _():
    p = make("a", "b", "c"); p.move_up(2)
    assert_equal(p.titles(), ["a", "c", "b"])
@test("The first song stays where it is")
def _():
    p = make("a", "b"); p.move_up(0)
    assert_equal(p.titles(), ["a", "b"])
`
  }
});
