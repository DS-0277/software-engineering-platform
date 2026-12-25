window.LESSONS.push({
  id: 'counting-sorts',
  title: 'Counting, Bucket and Radix Sort',
  summary: 'Sort without comparing two items even once.',
  sections: [
    {
      heading: 'Letter bins',
      html: `
        <p>You sort a million letters by house number 1 to 100. You do not compare letters. You put each one <b>into the bin with its number</b>, and then empty the bins in order. That is <b>counting sort</b>.</p>
        <p>The cost is <code>O(n + k)</code>, and <code>k</code> is the number of possible values. For ages it is wonderful. For 19-digit numbers it is impossible.</p>`,
      examples: [
        { code: py`
def counting_sort(a, biggest):
    counts = [0] * (biggest + 1)
    for x in a:
        counts[x] += 1
    result = []
    for value, how_many in enumerate(counts):
        result += [value] * how_many
    return result

print(counting_sort([3, 1, 0, 3, 2, 1, 3], 3))
` }
      ]
    },
    {
      heading: 'Radix sort: digit by digit',
      html: `
        <p>Big numbers have only ten different <b>digits</b>. So sort by the last digit first, then by the one before it, and so on. Each round must keep the order of equal digits. Then the earlier rounds are not destroyed.</p>`,
      examples: [
        { code: py`
def radix_sort(a):
    place = 1
    while a and max(a) // place > 0:
        bins = [[] for _ in range(10)]
        for x in a:
            bins[x // place % 10].append(x)
        a = [x for b in bins for x in b]      # collect in order
        print(f"after the {place}s:", a)
        place *= 10
    return a

radix_sort([170, 45, 75, 90, 802, 24, 2, 66])
` }
      ]
    },
    {
      heading: 'Bucket sort',
      html: `
        <p>Are the numbers spread evenly, for example decimals between 0 and 1? Make <code>n</code> buckets, throw each number into bucket <code>int(x * n)</code>, sort the small buckets with insertion sort and join them. On average that is <code>O(n)</code>. If all numbers land in one bucket, it is as slow as insertion sort.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Counting <code>O(n + k)</code></li><li>Radix <code>O(d × (n + 10)) for d digits</code></li><li>Bucket <code>O(n) on average</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n + k)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>whole numbers in a small range, or with few digits</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>any other data: use a normal sort</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'counting-sorts-1',
      title: 'Sort the grades',
      instructions: `<p>Write <code>sort_grades(grades)</code>: a text of the letters A to F, sorted, in <code>O(n)</code> and without <code>sorted</code>.</p>`,
      starter: py`
def sort_grades(grades):
    pass

print(sort_grades("CABFAA"))
`,
      hint: 'Go through "ABCDEF" and repeat each letter as often as it occurs.',
      solution: py`
def sort_grades(grades):
    return "".join(letter * grades.count(letter) for letter in "ABCDEF")

print(sort_grades("CABFAA"))
`,
      tests: py`
test('sort_grades("CABFAA") gives "AAABCF"', lambda: assert_equal(sort_grades("CABFAA"), "AAABCF"))
test('sort_grades("") gives ""', lambda: assert_equal(sort_grades(""), ""))
test('sort_grades("FEDCBA") gives "ABCDEF"', lambda: assert_equal(sort_grades("FEDCBA"), "ABCDEF"))
test("No comparison sort", lambda: assert_true(not calls("sorted") and ".sort(" not in source))
`
    },
    {
      id: 'counting-sorts-2',
      title: 'Sort people by age',
      instructions: `<p><code>people</code> is a list of pairs <code>(name, age)</code>, ages 0 to 120. Write <code>by_age(people)</code>: sorted by age, and people of the same age <b>keep their order</b>. <code>O(n)</code>.</p>`,
      starter: py`
def by_age(people):
    pass
`,
      hint: 'One bin for each age. Append the whole pair. Then collect the bins in order.',
      solution: py`
def by_age(people):
    bins = [[] for _ in range(121)]
    for person in people:
        bins[person[1]].append(person)
    return [p for b in bins for p in b]
`,
      tests: py`
test('by_age([("Ann", 30), ("Ben", 20), ("Cleo", 30), ("Dora", 5)]) gives [("Dora", 5), ("Ben", 20), ("Ann", 30),...', lambda: assert_equal(by_age([("Ann", 30), ("Ben", 20), ("Cleo", 30), ("Dora", 5)]), [("Dora", 5), ("Ben", 20), ("Ann", 30), ("Cleo", 30)]))
test('by_age([]) gives []', lambda: assert_equal(by_age([]), []))
test("No comparison sort", lambda: assert_true(not calls("sorted") and ".sort(" not in source))
`
    }
  ],
  quiz: [
    { q: 'When is counting sort a bad idea?', options: ['When many values are equal', 'When the values can be anything up to billions', 'When there are many items'], answer: 1, explain: 'It needs one counter for each possible value.' },
    { q: 'Radix sort starts with which digit?', options: ['The last one', 'The first one', 'Any'], answer: 0, explain: 'Later rounds are more important, and they keep the order of the earlier ones.' },
    { q: 'Why can these sorts be faster than n log n?', options: ['They use a faster computer', 'They skip items', 'They use the value itself as an address, and do not compare pairs'], answer: 2, explain: 'The limit n log n holds only for sorts that compare.' }
  ],
  project: {
    id: 'counting-sorts-p',
    title: 'Radix sort for words and negative numbers',
    instructions: `<p>Write <code>radix_sort(a)</code> for whole numbers, also negative ones, in rounds by digit. Tip: sort the negative ones as positive numbers, then reverse them. Then write <code>radix_words(words)</code>: words of lower-case letters with the <b>same length</b>, sorted letter by letter from the back. No <code>sorted</code> and no <code>sort</code>.</p>`,
    starter: py`
def radix_sort(a):
    pass

def radix_words(words):
    pass
`,
    hint: 'For the words use 26 bins and ord(w[i]) - 97, with i from the last letter to the first.',
    solution: py`
def radix_sort(a):
    def positive(a):
        place = 1
        while a and max(a) // place > 0:
            bins = [[] for _ in range(10)]
            for x in a:
                bins[x // place % 10].append(x)
            a = [x for b in bins for x in b]
            place *= 10
        return a

    below = positive([-x for x in a if x < 0])
    return [-x for x in reversed(below)] + positive([x for x in a if x >= 0])

def radix_words(words):
    for i in range(len(words[0]) - 1 if words else -1, -1, -1):
        bins = [[] for _ in range(26)]
        for w in words:
            bins[ord(w[i]) - 97].append(w)
        words = [w for b in bins for w in b]
    return words
`,
    tests: py`
test('radix_sort([170, -45, 75, 0, -802, 24]) gives [-802, -45, 0, 24, 75, 170]', lambda: assert_equal(radix_sort([170, -45, 75, 0, -802, 24]), [-802, -45, 0, 24, 75, 170]))
test('radix_sort([]) gives []', lambda: assert_equal(radix_sort([]), []))
test('radix_sort([5, 5, -5]) gives [-5, 5, 5]', lambda: assert_equal(radix_sort([5, 5, -5]), [-5, 5, 5]))
test('radix_words(["pen", "map", "cup", "mat"]) gives ["cup", "map", "mat", "pen"]', lambda: assert_equal(radix_words(["pen", "map", "cup", "mat"]), ["cup", "map", "mat", "pen"]))
test('radix_words([]) gives []', lambda: assert_equal(radix_words([]), []))
test("No comparison sort", lambda: assert_true(not calls("sorted") and ".sort(" not in source))
`
  }
});
