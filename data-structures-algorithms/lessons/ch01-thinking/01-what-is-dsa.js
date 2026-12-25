window.LESSONS.push({
  id: 'what-is-dsa',
  title: 'What Data Structures and Algorithms Are',
  summary: 'A data structure is a way to store things. An algorithm is a way to do something with them. Choose them together.',
  sections: [
    {
      heading: 'Two words, one idea',
      html: `
        <p>A <b>data structure</b> is a way to keep information so that you can use it again. A list, a dictionary and a family tree are data structures.</p>
        <p>An <b>algorithm</b> is a list of clear steps that turns an input into an answer. A recipe is an algorithm. So is the way you look up a name in a phone book.</p>
        <p>They belong together. How you store the parcels decides how fast you can find one.</p>`
    },
    {
      heading: 'The same question, two answers',
      html: `
        <p>Here is a parcel office with 1,000 parcels. Both functions find the right one. The first looks at every parcel in turn. The second keeps the parcels in a dictionary, so it can go straight to the right one.</p>
        <p>Nothing was wrong with the first one. For ten parcels you would never notice. For ten million, one answers at once and the other makes people wait.</p>`,
      examples: [
        { code: py`
def find_in_list(parcels, number):
    steps = 0
    for parcel in parcels:
        steps += 1
        if parcel[0] == number:
            return parcel[1], steps
    return None, steps

parcels = [(number, f"street {number % 50}") for number in range(1000)]
print("list:", find_in_list(parcels, 900))

shelf = dict(parcels)          # the same parcels, stored another way
print("dictionary:", shelf[900], "in about 1 step")
` }
      ]
    },
    {
      heading: 'What this course gives you',
      html: `
        <ul><li>You learn the structures that almost every program is built from: arrays, linked lists, stacks, queues, hash tables, trees, heaps and graphs.</li><li>You build each of them yourself once, so nothing is magic afterwards.</li><li>You learn about 17 ways of thinking that solve most problems, such as two pointers, binary search and dynamic programming.</li><li>You learn to say how much an answer costs <b>before</b> you write it.</li></ul>`,
      tip: 'You do not need mathematics beyond plus, times and "how often can I halve this?". Everything else is explained when it is needed.'
    }
  ],
  exercises: [
    {
      id: 'what-is-dsa-1',
      title: 'Find the parcel',
      instructions: `<p>Write <code>find(parcels, number)</code>. <code>parcels</code> is a list of pairs <code>(number, street)</code>. Return the street of the parcel with that number, or <code>None</code> if it is not there.</p>`,
      starter: py`
def find(parcels, number):
    pass

print(find([(7, "Mill Road"), (9, "High Street")], 9))
`,
      hint: 'Go through the pairs with for n, street in parcels. Return as soon as n is the number you want. Return None only after the loop.',
      solution: py`
def find(parcels, number):
    for n, street in parcels:
        if n == number:
            return street
    return None

print(find([(7, "Mill Road"), (9, "High Street")], 9))
`,
      tests: py`
test('find([(7, "Mill Road"), (9, "High Street")], 9) gives "High Street"', lambda: assert_equal(find([(7, "Mill Road"), (9, "High Street")], 9), "High Street"))
test('find([(7, "Mill Road"), (9, "High Street")], 7) gives "Mill Road"', lambda: assert_equal(find([(7, "Mill Road"), (9, "High Street")], 7), "Mill Road"))
test('find([(7, "Mill Road")], 8) gives None', lambda: assert_equal(find([(7, "Mill Road")], 8), None))
test('find([], 1) gives None', lambda: assert_equal(find([], 1), None))
`
    },
    {
      id: 'what-is-dsa-2',
      title: 'Store it another way',
      instructions: `<p>Write <code>make_shelf(parcels)</code>. It gets the same list of pairs and returns a dictionary, so that <code>shelf[number]</code> gives the street.</p>`,
      starter: py`
def make_shelf(parcels):
    pass

shelf = make_shelf([(7, "Mill Road"), (9, "High Street")])
print(shelf)
`,
      hint: 'Start with an empty dictionary and put each street in under its number. Or give the whole list to dict().',
      solution: py`
def make_shelf(parcels):
    shelf = {}
    for number, street in parcels:
        shelf[number] = street
    return shelf

shelf = make_shelf([(7, "Mill Road"), (9, "High Street")])
print(shelf)
`,
      tests: py`
test('make_shelf([(7, "Mill Road"), (9, "High Street")]) gives {7: "Mill Road", 9: "High Street"}', lambda: assert_equal(make_shelf([(7, "Mill Road"), (9, "High Street")]), {7: "Mill Road", 9: "High Street"}))
test('make_shelf([]) gives {}', lambda: assert_equal(make_shelf([]), {}))
`
    }
  ],
  quiz: [
    { q: 'What is an algorithm?', options: ['A program written in Python', 'A list of clear steps that turns an input into an answer', 'A place where data is kept'], answer: 1, explain: 'The steps are the algorithm. You can write them in Python, in JavaScript or on paper.' },
    { q: 'Why does the dictionary find parcel 900 faster than the list?', options: ['Dictionaries hold fewer items', 'Python runs dictionaries on another computer', 'It can go straight to the right place, and the list has to be searched from the start'], answer: 2, explain: 'Both hold the same 1,000 parcels. The way they are stored makes the difference.' },
    { q: 'When is the slow way good enough?', options: ['When there are only a few items', 'Never', 'When the items are numbers'], answer: 0, explain: 'For ten items nobody can feel the difference, and simple code is easier to trust.' }
  ],
  project: {
    id: 'what-is-dsa-p',
    title: 'A tiny parcel office',
    instructions: `<p>Write a class <code>Office</code> with three methods. <code>add(number, street)</code> stores a parcel. <code>where(number)</code> returns its street, or <code>"unknown"</code>. <code>count()</code> returns how many parcels there are. Adding the same number again replaces the street.</p>`,
    starter: py`
class Office:
    def __init__(self):
        pass

    def add(self, number, street):
        pass

    def where(self, number):
        pass

    def count(self):
        pass
`,
    hint: 'Keep a dictionary in self.shelf. Its get method takes a second value that is returned when the key is missing.',
    solution: py`
class Office:
    def __init__(self):
        self.shelf = {}

    def add(self, number, street):
        self.shelf[number] = street

    def where(self, number):
        return self.shelf.get(number, "unknown")

    def count(self):
        return len(self.shelf)
`,
    tests: py`
@test("It finds a parcel that was added")
def _():
    o = Office(); o.add(7, "Mill Road")
    assert_equal(o.where(7), "Mill Road")
@test("A missing parcel is unknown")
def _():
    assert_equal(Office().where(1), "unknown")
@test("Adding a number twice replaces the street")
def _():
    o = Office(); o.add(7, "Mill Road"); o.add(7, "High Street")
    assert_equal([o.where(7), o.count()], ["High Street", 1])
@test("Two offices do not share parcels")
def _():
    a, b = Office(), Office(); a.add(1, "x")
    assert_equal(b.count(), 0)
`
  }
});
