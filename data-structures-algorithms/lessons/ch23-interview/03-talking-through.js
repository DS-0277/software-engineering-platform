window.LESSONS.push({
  id: 'talking-through',
  title: 'Talking Through a Problem',
  summary: 'The interviewer cannot see your thoughts. Say them.',
  sections: [
    {
      heading: 'What they want to know',
      html: `
        <p>Nobody hires you because you know a trick by heart. An interview shows how you <b>work</b>: do you ask, do you compare ideas, do you test, can one work with you? A clean simple solution with good talk beats a brilliant one that nobody understood.</p>`
    },
    {
      heading: 'The six steps',
      html: `
        <ol><li><b>Understand</b> (5 minutes). Say the task in your own words. Ask: Can the list be empty? Are there equal numbers? Negative ones? How big is n?</li><li><b>Example</b> (3 minutes). Do one small, but not too simple, example by hand.</li><li><b>Ideas</b> (10 minutes). Say the simple slow one first, <b>with its cost</b>. Then: "Where is the double work?"</li><li><b>Agree</b>. "I would use a sliding window, O(n) time and O(k) memory. Shall I write it?" Then you do not write 20 minutes in the wrong direction.</li><li><b>Code</b> (15 minutes). Speak in whole thoughts, not letters. Good names. Small helper functions.</li><li><b>Test</b> (7 minutes). Walk through the code with your example, line by line. Then the edges: empty, one, all equal.</li></ol>`
    },
    {
      heading: 'When you are stuck',
      html: `
        <p>That is normal, and it is planned. Do <b>not</b> fall silent. Say what you are thinking: "I try to avoid looking at all pairs. If it were sorted, I could…" So the interviewer can give you a hint. Taking a hint well is a good sign, not a bad one.</p>
        <p>These questions help: Would it be easier if the data were sorted? What if I had the answer for n − 1? What do I compute twice? Which structure would answer this in one step?</p>`
    },
    {
      heading: 'Say the cost correctly',
      html: `
        <p>"It is O(n)" is not enough. Say <b>what n is</b>, and do not forget the memory: "n letters, k different ones: O(n) time, O(k) memory. Sorting would be O(n log n), but without extra memory."</p>`,
      tip: 'Never say "this is easy" and never pretend that you do not know a problem that you know. Say: "I have seen something similar." Honest people are easier to work with.'
    }
  ],
  exercises: [
    {
      id: 'talking-through-1',
      title: 'Find the edge cases',
      instructions: `<p>A colleague wrote <code>average(a)</code> and <code>second_biggest(a)</code>. Both fail for some inputs. Write them right: for an empty list <code>average</code> returns <code>0</code>. <code>second_biggest</code> returns the second biggest <b>different</b> number, or <code>None</code> if there is none.</p>`,
      starter: py`
def average(a):
    return sum(a) / len(a)

def second_biggest(a):
    return sorted(a)[-2]
`,
      hint: 'Empty, only one number, all equal, the biggest one twice.',
      solution: py`
def average(a):
    return sum(a) / len(a) if a else 0

def second_biggest(a):
    different = sorted(set(a))
    return different[-2] if len(different) > 1 else None
`,
      tests: py`
test('average([]) gives 0', lambda: assert_equal(average([]), 0))
test('average([1, 2]) gives 1.5', lambda: assert_equal(average([1, 2]), 1.5))
test('second_biggest([5, 5, 3]) gives 3', lambda: assert_equal(second_biggest([5, 5, 3]), 3))
test('second_biggest([5, 5]) gives None', lambda: assert_equal(second_biggest([5, 5]), None))
test('second_biggest([]) gives None', lambda: assert_equal(second_biggest([]), None))
test('second_biggest([1, 2]) gives 1', lambda: assert_equal(second_biggest([1, 2]), 1))
`
    },
    {
      id: 'talking-through-2',
      title: 'From slow to quick',
      instructions: `<p>The simple solution is a good start. It is <code>O(n²)</code>. Write <code>best_day(prices)</code> in <code>O(n)</code> with the same answer: the biggest profit if you buy once and sell once later, or 0.</p>`,
      starter: py`
def simple(prices):
    return max((prices[j] - prices[i] for i in range(len(prices)) for j in range(i + 1, len(prices))), default=0)

def best_day(prices):
    pass
`,
      hint: 'Where is the double work? For each day you look for the smallest price before it, again and again. Remember it.',
      solution: py`
def best_day(prices):
    best, lowest = 0, float("inf")
    for p in prices:
        best = max(best, p - lowest)
        lowest = min(lowest, p)
    return best
`,
      tests: py`
test('best_day([7, 1, 5, 3, 6, 4]) gives 5', lambda: assert_equal(best_day([7, 1, 5, 3, 6, 4]), 5))
test('best_day([5, 4, 3]) gives 0', lambda: assert_equal(best_day([5, 4, 3]), 0))
test('best_day([]) gives 0', lambda: assert_equal(best_day([]), 0))
test('best_day([3]) gives 0', lambda: assert_equal(best_day([3]), 0))
test('best_day(list(range(100000))) gives 99999', lambda: assert_equal(best_day(list(range(100000))), 99999))
`
    }
  ],
  quiz: [
    { q: 'What do you do first in an interview?', options: ['Write code at once, time is short', 'Say the task in your own words and ask questions', 'Name the complexity'], answer: 1, explain: 'Five minutes of questions save twenty minutes in the wrong direction.' },
    { q: 'You have only a slow idea. What do you do?', options: ['Say it, with its cost, and then look for the double work', 'Keep quiet until you have a better one', 'Say that the task is impossible'], answer: 0, explain: 'A slow solution that works is a solid ground.' },
    { q: 'The interviewer gives you a hint. What is the best reaction?', options: ['"I knew that already."', 'Ignore it', 'Think aloud about it and use it'], answer: 2, explain: 'They want to see how you work with others.' }
  ],
  project: {
    id: 'talking-through-p',
    title: 'Your own checklist as a program',
    instructions: `<p>Write <code>edge_cases(sample)</code>: gets a normal list of numbers and returns a list of test inputs for any function that takes a list of numbers: an empty list, the first number alone, the list sorted, the list sorted backwards, all numbers equal to the first one (same length), the list with all numbers negative (<code>-abs(x)</code>), and the list itself. In this order, but no input twice. An empty sample gives only <code>[[]]</code>.</p>
      <p>Then write <code>differ(f, g, sample)</code>: the first of these inputs for which <code>f</code> and <code>g</code> give different answers or one of them crashes, or <code>None</code>. Give each function its <b>own copy</b> of the list. This is how you compare your quick solution with a simple one.</p>`,
    starter: py`
def edge_cases(sample):
    pass

def differ(f, g, sample):
    pass
`,
    hint: 'Collect the lists and add only new ones ("if x not in out"). For a crash: try … except Exception, and compare a pair (worked, result). If both crash, that counts as equal.',
    solution: py`
def edge_cases(sample):
    if not sample:
        return [[]]
    out = []
    for case in ([], sample[:1], sorted(sample), sorted(sample, reverse=True), sample[:1] * len(sample),
                 [-abs(x) for x in sample], list(sample)):
        if case not in out:
            out.append(case)
    return out

def differ(f, g, sample):
    def answer(fn, case):
        try:
            return True, fn(list(case))
        except Exception:
            return False, None
    for case in edge_cases(sample):
        if answer(f, case) != answer(g, case):
            return case
    return None
`,
    tests: py`
test('edge_cases([3, 1, 2]) gives [[], [3], [1, 2, 3], [3, 2, 1], [3, 3, 3], [-3, -1, -2], [3, 1, 2]]', lambda: assert_equal(edge_cases([3, 1, 2]), [[], [3], [1, 2, 3], [3, 2, 1], [3, 3, 3], [-3, -1, -2], [3, 1, 2]]))
test('edge_cases([]) gives [[]]', lambda: assert_equal(edge_cases([]), [[]]))
test('edge_cases([5]) gives [[], [5], [-5]]', lambda: assert_equal(edge_cases([5]), [[], [5], [-5]]))
test('differ(max, lambda a: sorted(a)[-1], [3, 1, 2]) gives None', lambda: assert_equal(differ(max, lambda a: sorted(a)[-1], [3, 1, 2]), None))
test('differ(max, lambda a: max(a, default=0), [3, 1, 2]) gives []', lambda: assert_equal(differ(max, lambda a: max(a, default=0), [3, 1, 2]), []))
test('differ(sum, lambda a: sum(map(abs, a)), [3, 1, 2]) gives [-3, -1, -2]', lambda: assert_equal(differ(sum, lambda a: sum(map(abs, a)), [3, 1, 2]), [-3, -1, -2]))
test('differ(lambda a: a.sort() or a, sorted, [2, 1]) gives None', lambda: assert_equal(differ(lambda a: a.sort() or a, sorted, [2, 1]), None))
`
  }
});
