/* Python version of lessons/ch02-llms/04-training-llms.js: the code, and the words that differ. */
window.PY_LESSON('training-llms', {
  examples: [
    py`
# The idea of pretraining, at toy scale: count which word follows which.
from collections import Counter, defaultdict

text = "the cat sat on the mat . the cat ate the fish . the dog sat on the log ."
words = text.split()
following = defaultdict(Counter)
for word, next_word in zip(words, words[1:]):
    following[word][next_word] += 1

# what usually follows "the"? and "sat"?
print('after "the":', dict(following["the"]))
print('after "sat":', dict(following["sat"]))
`
  ],
  tasks: {
    'tr-project': {
      instructions: `<p>Build a word-level <b>bigram</b> model: the simplest possible "pretraining". It learns, from text, how often each word follows each other word, and then generates text by always choosing the most likely next word.</p>
        <ul>
          <li><code>train(text)</code>: split on spaces and return a dict that maps each word to its next-word counts (a dict, or a <code>Counter</code>), e.g. <code>{"the": {"cat": 2, "mat": 1}, …}</code>.</li>
          <li><code>predict(model, word)</code>: the most frequent next word (ties: the one counted first), or <code>None</code> if the word was never followed by anything.</li>
          <li><code>generate(model, start, n)</code>: starting from <code>start</code>, add up to <code>n</code> predicted words (stop early at <code>None</code>). Return the words joined by spaces.</li>
        </ul>`,
      hint: "A defaultdict(Counter) does the counting, and most_common(1) picks the most frequent word; ties go to the one counted first.",
      starter: py`
TEXT = "the cat sat on the mat . the cat ate the fish . the dog sat on the log ."

def train(text):
    pass

def predict(model, word):
    pass

def generate(model, start, n):
    pass
`,
      solution: py`
TEXT = "the cat sat on the mat . the cat ate the fish . the dog sat on the log ."

from collections import Counter, defaultdict

def train(text):
    words = text.split()
    model = defaultdict(Counter)
    for word, next_word in zip(words, words[1:]):
        model[word][next_word] += 1
    return model

def predict(model, word):
    if word not in model:
        return None
    return model[word].most_common(1)[0][0]

def generate(model, start, n):
    out = [start]
    for _ in range(n):
        next_word = predict(model, out[-1])
        if next_word is None:
            break
        out.append(next_word)
    return " ".join(out)
`,
      demo: py`
model = train(TEXT)
print(predict(model, "the"))
print(generate(model, "the", 6))
`,
      tests: py`
m = train(TEXT)
@test('counts what follows "the"')
def _(): assert_equal(dict(m["the"]), {"cat": 2, "mat": 1, "fish": 1, "dog": 1, "log": 1})
@test('counts what follows "sat"')
def _(): assert_equal(dict(m["sat"]), {"on": 2})
@test("predicts the most likely word")
def _(): assert_equal(predict(m, "the"), "cat")
@test("ties go to the first counted")
def _(): assert_equal(predict(m, "cat"), "sat")
@test("unknown word")
def _(): assert_equal(predict(m, "the"), "cat"); assert_equal(predict(m, "zebra"), None)
@test("generates greedily")
def _(): assert_equal(generate(m, "the", 4), "the cat sat on the")
@test("stops when it runs out")
def _(): assert_equal(generate(train("a b"), "a", 5), "a b")
`
    }
  }
});
