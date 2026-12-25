window.LESSONS.push({
  id: 'try-every-choice',
  title: 'Trying Every Choice',
  summary: 'A hedge maze, a decision at every corner, and always a way back.',
  sections: [
    {
      heading: 'Choose, explore, take back',
      html: `
        <p>You stand in a hedge maze. At each corner you choose a way. If it is a dead end, you go back to the last corner and choose another one. That is <b>backtracking</b>.</p>
        <p>It is depth-first search. But the graph is not drawn anywhere. You build it while you walk: each node is a <b>situation</b>, and each edge is a <b>choice</b>.</p>`
    },
    {
      heading: 'The pattern',
      html: `
        <p>Nearly every backtracking program has this form:</p>
        <ol><li><b>Finished?</b> Store or report the solution.</li><li>For each possible <b>choice</b>:</li><li>make the choice,</li><li>go on with the rest (recursion),</li><li><b>take the choice back</b>.</li></ol>
        <p>Step 5 is the one that is often forgotten.</p>
        <p>Here a used field stays used, also after going back. For "is there a way?" that is right: a dead end stays a dead end. If you want <b>all</b> ways, you must also free the field again.</p>`,
      examples: [
        { code: py`
def find_way(maze, start, goal):
    way, used = [start], {start}
    def walk(r, c):
        if (r, c) == goal:
            return True                                   # finished
        for y, x in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
            if 0 <= y < len(maze) and 0 <= x < len(maze[0]) and maze[y][x] == "." and (y, x) not in used:
                way.append((y, x))                        # choose
                used.add((y, x))
                if walk(y, x):                            # explore
                    return True
                way.pop()                                 # take back
        return False
    return way if walk(*start) else None

maze = ["....",
        ".##.",
        "...#",
        "#..."]
print(find_way(maze, (0, 0), (3, 3)))
` }
      ]
    },
    {
      heading: 'What does it cost?',
      html: `
        <p>With <code>b</code> choices at each step and <code>d</code> steps there are up to <code>b</code> to the power of <code>d</code> leaves. Ten yes-or-no questions give 1024 possibilities, thirty give a billion. Backtracking is only useful for small inputs, or when you can cut off large parts early. That is the topic of Lesson 3.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Up to <code>O(b^d) for b choices and d steps</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(d) for the way</p></div><div style="--cc:#48691f"><b>Use it when</b><p>puzzles, "find all", small inputs</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>a table or a greedy choice can do it</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'try-every-choice-1',
      title: 'Count the ways',
      instructions: `<p>A robot walks from top left to bottom right. It may visit every free field <b>at most once</b> and move in all four directions. Write <code>count_ways(maze)</code>: the number of different ways.</p>`,
      starter: py`
def count_ways(maze):
    pass

print(count_ways(["...", "...", "..."]))
`,
      hint: 'Now you must take back the used field too: add before the call, remove after it.',
      solution: py`
def count_ways(maze):
    rows, cols, used = len(maze), len(maze[0]), set()
    def walk(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or maze[r][c] == "#" or (r, c) in used:
            return 0
        if (r, c) == (rows - 1, cols - 1):
            return 1
        used.add((r, c))
        total = walk(r + 1, c) + walk(r - 1, c) + walk(r, c + 1) + walk(r, c - 1)
        used.remove((r, c))
        return total
    return walk(0, 0)

print(count_ways(["...", "...", "..."]))
`,
      tests: py`
test('count_ways(["...", "...", "..."]) gives 12', lambda: assert_equal(count_ways(["...", "...", "..."]), 12))
test('count_ways(["..", ".."]) gives 2', lambda: assert_equal(count_ways(["..", ".."]), 2))
test('count_ways([".#", "#."]) gives 0', lambda: assert_equal(count_ways([".#", "#."]), 0))
test('count_ways(["."]) gives 1', lambda: assert_equal(count_ways(["."]), 1))
test('count_ways(["....", "....", "....", "...."]) gives 184', lambda: assert_equal(count_ways(["....", "....", "....", "...."]), 184))
`
    },
    {
      id: 'try-every-choice-2',
      title: 'All texts with brackets',
      instructions: `<p>Write <code>brackets(n)</code>: all correct texts with <code>n</code> pairs of round brackets, in alphabetical order (<code>"("</code> comes before <code>")"</code>).</p>`,
      starter: py`
def brackets(n):
    pass

print(brackets(3))
`,
      hint: 'Build the text letter by letter. "(" is allowed while fewer than n are open. ")" is allowed while more were opened than closed.',
      solution: py`
def brackets(n):
    out = []
    def build(text, opened, closed):
        if len(text) == 2 * n:
            out.append(text)
            return
        if opened < n:
            build(text + "(", opened + 1, closed)
        if closed < opened:
            build(text + ")", opened, closed + 1)
    build("", 0, 0)
    return out

print(brackets(3))
`,
      tests: py`
test('brackets(3) gives ["((()))", "(()())", "(())()", "()(())", "()()()"]', lambda: assert_equal(brackets(3), ["((()))", "(()())", "(())()", "()(())", "()()()"]))
test('brackets(1) gives ["()"]', lambda: assert_equal(brackets(1), ["()"]))
test('brackets(0) gives [""]', lambda: assert_equal(brackets(0), [""]))
test('len(brackets(8)) gives 1430', lambda: assert_equal(len(brackets(8)), 1430))
`
    }
  ],
  quiz: [
    { q: 'What is the step that beginners forget most often?', options: ['To make a choice', 'To take the choice back', 'To print the solution'], answer: 1, explain: 'Without it, the next choice starts with the leftovers of the last one.' },
    { q: 'In <code>brackets</code> the text is <b>not</b> taken back. Why is that right?', options: ['text + "(" makes a new text, so the old one is unchanged', 'Brackets cannot be removed', 'It is a mistake that does not matter'], answer: 0, explain: 'With a list and append you would need pop.' },
    { q: '20 steps with 3 choices each. How many leaves at most?', options: ['60', '8000', 'About 3.5 billion'], answer: 2, explain: '3 to the power of 20.' }
  ],
  project: {
    id: 'try-every-choice-p',
    title: 'The number lock',
    instructions: `<p>A lock has letters on its keys, like an old phone: 2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz. Write <code>words_for(digits, words)</code>: all words from the list that you can type with these digits, sorted. The word must use <b>all</b> digits. The digits can be long and the list big. So do not build all letter texts: stop as soon as no word begins like this.</p>`,
    starter: py`
KEYS = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}

def words_for(digits, words):
    pass

print(words_for("228", ["cat", "bat", "act", "dog", "cats"]))
`,
    hint: 'Put all beginnings of all words into a set. Build letter by letter, and go on only if the text so far is in the set.',
    solution: py`
KEYS = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}

def words_for(digits, words):
    words = set(words)
    starts = {w[:i] for w in words for i in range(len(w) + 1)}
    out = []
    def build(text):
        if text not in starts:
            return
        if len(text) == len(digits):
            if text in words:
                out.append(text)
            return
        for letter in KEYS[digits[len(text)]]:
            build(text + letter)
    build("")
    return sorted(out)

print(words_for("228", ["cat", "bat", "act", "dog", "cats"]))
`,
    tests: py`
test('words_for("228", ["cat", "bat", "act", "dog", "cats"]) gives ["act", "bat", "cat"]', lambda: assert_equal(words_for("228", ["cat", "bat", "act", "dog", "cats"]), ["act", "bat", "cat"]))
test('words_for("364", ["dog", "fog", "cat"]) gives ["dog", "fog"]', lambda: assert_equal(words_for("364", ["dog", "fog", "cat"]), ["dog", "fog"]))
test('words_for("2", []) gives []', lambda: assert_equal(words_for("2", []), []))
test('words_for("7" * 20, ["p" * 20, "sq" * 10]) gives ["p" * 20, "sq" * 10]', lambda: assert_equal(words_for("7" * 20, ["p" * 20, "sq" * 10]), ["p" * 20, "sq" * 10]))
`
  }
});
