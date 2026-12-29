/* Python version of lessons/ch02-llms/01-tokens.js: the code, and the words that differ. */
window.PY_LESSON('tokens', {
  examples: [
    py`
from collections import Counter

# count how often each neighbouring pair appears in a list of tokens
def pair_counts(tokens):
    return Counter(zip(tokens, tokens[1:]))

# replace every a, b neighbour pair with the single token ab
def merge(tokens, a, b):
    out, i = [], 0
    while i < len(tokens):
        if tokens[i:i + 2] == [a, b]:
            out.append(a + b)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

tokens = list("the cat sat on the mat")
for step in range(1, 6):
    (a, b), count = pair_counts(tokens).most_common(1)[0]
    tokens = merge(tokens, a, b)
    print(f'merge {step}: "{a}" + "{b}" →', "".join(f"[{t}]" for t in tokens))
`
  ],
  tasks: {
    'tok-merge': {
      instructions: `<p>Write the two building blocks of byte-pair encoding:</p>
          <ul>
            <li><code>most_frequent_pair(tokens)</code> returns the most frequent neighbouring pair as a tuple <code>(a, b)</code>. If two pairs are equally frequent, return the one that appears <b>first</b> in the text. Return <code>None</code> if there are fewer than two tokens.</li>
            <li><code>merge(tokens, a, b)</code> returns a new list where every neighbouring <code>a</code>, <code>b</code> is replaced by <code>a + b</code> (scan left to right, so <code>a a a</code> with pair <code>a,a</code> gives <code>aa a</code>).</li>
          </ul>`,
      hint: "Counter(zip(tokens, tokens[1:])) counts the pairs, and most_common(1) gives the best one; when two are equally frequent, the one counted first wins.",
      starter: py`
def most_frequent_pair(tokens):
    pass

def merge(tokens, a, b):
    pass
`,
      solution: py`
from collections import Counter

def most_frequent_pair(tokens):
    counts = Counter(zip(tokens, tokens[1:]))
    if not counts:
        return None
    return counts.most_common(1)[0][0]      # ties: the pair counted first wins

def merge(tokens, a, b):
    out, i = [], 0
    while i < len(tokens):
        if tokens[i:i + 2] == [a, b]:
            out.append(a + b)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out
`,
      demo: py`
t = list("banana")
pair = most_frequent_pair(t)
print(pair)
if pair:
    print(merge(t, *pair))
`,
      tests: py`
def pair_of(tokens): p = most_frequent_pair(tokens); return p and tuple(p)
@test('banana: "a","n" is most frequent')
def _(): assert_equal(pair_of(list("banana")), ("a", "n"))
@test("ties go to the first pair seen")
def _(): assert_equal(pair_of(["x", "y", "z", "w"]), ("x", "y"))
@test("too short")
def _(): assert_true(most_frequent_pair(["a"]) is None and pair_of(["a", "b"]), "expected None for one token, and a pair for two")
@test("merge banana")
def _(): assert_equal(merge(list("banana"), "a", "n"), ["b", "an", "an", "a"])
@test("merge scans left to right")
def _(): assert_equal(merge(["a", "a", "a"], "a", "a"), ["aa", "a"])
@test("merge works on multi-letter tokens")
def _(): assert_equal(merge([" ", "th", "e", " ", "th", "e"], "th", "e"), [" ", "the", " ", "the"])
`
    },
    'tok-project': {
      instructions: `<p>Put the pieces together. <code>pair_counts</code> and <code>merge</code> are written for you (<code>pair_counts</code> returns a <code>Counter</code> with keys like <code>("t", "h")</code>). Write:</p>
        <ul>
          <li><code>train(text, num_merges)</code>: split <code>text</code> into characters, then repeat <code>num_merges</code> times: find the most frequent pair (ties: the first one seen, which is what <code>most_common(1)</code> gives), stop early if the best pair occurs only once, merge it, and record <code>(a, b)</code>. Return the list of merges.</li>
          <li><code>encode(text, merges)</code>: split new text into characters and apply every merge, in order. Return the tokens.</li>
        </ul>`,
      hint: "train is a loop around pair_counts and merge. encode just replays the merges.",
      starter: py`
from collections import Counter

# count how often each neighbouring pair appears in a list of tokens
def pair_counts(tokens):
    return Counter(zip(tokens, tokens[1:]))

# replace every a, b neighbour pair with the single token ab
def merge(tokens, a, b):
    out, i = [], 0
    while i < len(tokens):
        if tokens[i:i + 2] == [a, b]:
            out.append(a + b)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

def train(text, num_merges):
    pass

def encode(text, merges):
    pass
`,
      solution: py`
from collections import Counter

# count how often each neighbouring pair appears in a list of tokens
def pair_counts(tokens):
    return Counter(zip(tokens, tokens[1:]))

# replace every a, b neighbour pair with the single token ab
def merge(tokens, a, b):
    out, i = [], 0
    while i < len(tokens):
        if tokens[i:i + 2] == [a, b]:
            out.append(a + b)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

def train(text, num_merges):
    tokens, merges = list(text), []
    for _ in range(num_merges):
        counts = pair_counts(tokens)
        if not counts:
            break
        (a, b), count = counts.most_common(1)[0]
        if count < 2:
            break
        tokens = merge(tokens, a, b)
        merges.append((a, b))
    return merges

def encode(text, merges):
    tokens = list(text)
    for a, b in merges:
        tokens = merge(tokens, a, b)
    return tokens
`,
      demo: py`
merges = train("the cat and the hat and the bat", 6)
print(merges)
if merges:
    print(encode("the rat and the cat", merges))
`,
      tests: py`
@test("first merges on the example")
def _(): m = train("the cat and the hat and the bat", 6); assert_equal([tuple(p) for p in m[:2]], [("t", "h"), ("th", "e")])
@test("stops when no pair repeats")
def _(): assert_equal(train("abc", 10), [])
@test("encode applies merges in order")
def _(): assert_equal(encode("the", [("t", "h"), ("th", "e")]), ["the"])
@test("encode leaves unknown text as characters")
def _(): assert_equal(encode("xyz", [("t", "h")]), ["x", "y", "z"])
@test("fewer tokens after training")
def _(): m = train("the cat and the hat and the bat", 8); assert_true(len(encode("the cat", m)) < 7, "expected the text to compress")
`
    }
  }
});
