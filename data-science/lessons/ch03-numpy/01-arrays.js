window.LESSONS.push({
  id: 'arrays',
  title: 'Arrays',
  summary: 'Shape, type, and why they are faster than lists.',
  sections: [
    {
      heading: 'A tray, not a bag',
      html: `
<p>A Python list is a bag: anything can go in, and Python has to look at every piece before it can use it. A NumPy <b>array</b> is a seed tray: a fixed number of places, all of the same kind, side by side.</p>
<p>Because the computer knows what is in every place, it can work through the whole tray in one go.</p>
<div class="ds-slot" data-i="0"></div>
<p>Three questions to ask every array:</p>
<ul><li><b><code>shape</code></b>: how many places in each direction? <code>(3, 4)</code> is 3 rows with 4 columns.</li><li><b><code>ndim</code></b>: how many directions? A line has 1, a table 2, a stack of tables 3.</li><li><b><code>dtype</code></b>: what kind of number? <code>float64</code> is a decimal number, <code>int64</code> a whole one, <code>bool</code> is true or false.</li></ul>
`,
      examples: [
        { caption: 'Make an array and ask about it', kind: 'cell', lang: 'python', code: `import numpy as np
heights = np.array([[21.5, 23.0, 19.8, 22.4],
                    [24.1, 22.2, 25.0, 23.3],
                    [20.2, 21.1, 18.9, 20.6]])
print(heights.shape, heights.ndim, heights.size, heights.dtype)`, out: [{"k":"text","v":"(3, 4) 2 12 float64\n"}] }
      ]
    },
    {
      heading: 'How much faster?',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>The exact times differ from run to run. The array is usually 10 to 100 times faster. It also needs less memory: 8 bytes for each number, instead of about 32.</p>
`,
      examples: [
        { caption: 'A million numbers, two ways', kind: 'cell', lang: 'python', code: `import time
numbers = list(range(1_000_000))
array = np.arange(1_000_000.0)

def fastest(work):
    """The best of five tries, in milliseconds."""
    times = []
    for _ in range(5):
        start = time.perf_counter(); work(); times.append(time.perf_counter() - start)
    return min(times) * 1000

loop = fastest(lambda: [n * 1.2 for n in numbers])
whole = fastest(lambda: array * 1.2)
print(f"loop: {loop:.0f} ms, whole array: {whole:.1f} ms")`, out: [{"k":"text","v":"loop: 58 ms, whole array: 1.1 ms\n"}], varies: true }
      ]
    },
    {
      heading: 'One kind for all',
      html: `
<p>Everything in an array has the same type. If you mix, NumPy silently chooses one that fits everything. (Python in the browser counts whole numbers in <code>int32</code>, your computer in <code>int64</code>.)</p>
<div class="ds-slot" data-i="0"></div>
<p>Small types save memory and have borders. An <code>int8</code> only holds numbers from −128 to 127. What happens beyond?</p>
<div class="ds-slot" data-i="1"></div>
<p>No error, just nonsense: 120 + 20 became −116. Leave the types alone unless you have a good reason.</p>
`,
      examples: [
        { caption: 'What happens to a mixed list?', kind: 'cell', lang: 'python', code: `print(np.array([1, 2, 3]).dtype)          # on your own computer: int64
print(np.array([1, 2.5, 3]).dtype)
print(np.array([1, "2", 3]), "all of them are text now")`, out: [{"k":"text","v":"int32\nfloat64\n['1' '2' '3'] all of them are text now\n"}] },
        { caption: 'The counter that turns over', kind: 'cell', lang: 'python', code: `small = np.array([100, 120], dtype="int8")
print(small + np.array([20, 20], dtype="int8"))`, out: [{"k":"text","v":"[ 120 -116]\n"}] }
      ],
      tip: 'Ready-made arrays: <code>np.zeros((3, 4))</code>, <code>np.ones(5)</code>, <code>np.arange(0, 10, 2)</code> for steps, <code>np.linspace(0, 1, 11)</code> for a number of evenly spaced points.'
    }
  ],
  exercises: [
    {
      id: 'arrays-1',
      title: 'Build three trays',
      instructions: `<ol><li><code>counts</code>: an array from the list <code>sprouted</code>.</li><li><code>tray</code>: the same 12 numbers as 3 rows with 4 columns. Use <code>reshape</code>.</li><li><code>shares</code>: <code>tray</code> divided by 50, because 50 seeds were sown each time.</li><li><code>kind</code>: the <code>dtype</code> of <code>shares</code>.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
sprouted = [41, 38, 44, 40, 36, 39, 42, 37, 45, 43, 40, 38]`, ``],
      goals: [
      { t: 'An array of 12 counts', py: `assert isinstance(counts, np.ndarray) and counts.shape == (12,), "<code>np.array(sprouted)</code>"` },
      { t: 'A tray with 3 rows and 4 columns', py: `assert tray.shape == (3, 4) and tray[0, 0] == 41 and tray[2, 3] == 38, "<code>counts.reshape(3, 4)</code> fills row by row."` },
      { t: 'The shares', py: `assert near(shares, np.array(sprouted).reshape(3, 4) / 50), "Divide the whole array at once."` },
      { t: 'Their type', py: `assert str(kind) == "float64", "<code>shares.dtype</code>"` }
    ],
      hint: '<code>reshape(3, -1)</code> works too: NumPy works out the −1 by itself.',
      solution: `# %%
import numpy as np
sprouted = [41, 38, 44, 40, 36, 39, 42, 37, 45, 43, 40, 38]
# %%
counts = np.array(sprouted)
tray = counts.reshape(3, 4)
shares = tray / 50
kind = shares.dtype
shares, kind`
    },
    {
      id: 'arrays-2',
      title: 'One letter too many',
      instructions: `<p>An array of 10,000 temperatures has the <code>dtype</code> <code>&lt;U5</code>. What happened?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The numbers are especially exact.', why: '<code>U</code> stands for Unicode, which means text.' },
      { text: 'Somewhere in the list was a text, so all of them became text.', why: 'Yes. Find it before you calculate.' },
      { text: 'The array is too large.', why: 'The size doesn\'t change the type.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'An array has the shape (12, 4). What does this mean?', options: ['4 rows and 12 columns', '12 rows and 4 columns', '16 numbers', '12 arrays of any length'], answer: 1, explain: 'Rows first, then columns. Together 48 numbers.' },
    { q: 'Why is an array faster than a list?', options: ['It has fewer numbers', 'It is stored on the disk', 'All values have the same type and lie side by side', 'It skips every second value'], answer: 2, explain: 'So the computer can work through them in one go, without looking at each piece.' },
    { q: 'What happens with <code>np.array([1, "2", 3])</code>?', options: ['An error', 'The text is left out', 'Only the middle one is text', 'Everything becomes text'], answer: 3, explain: 'One type for all. Such arrays then fail much later, when you calculate.' }
  ],
  project:
  {
    id: 'arrays-p',
    title: 'The greenhouse as one array',
    instructions: `<p>The greenhouse has 5 tables. On each stand 6 rows with 8 pots. Someone wrote all 240 water levels into one long list, table by table and row by row.</p>
<ol><li><code>levels</code>: <code>raw</code> as an array with the shape (5, 6, 8).</li><li><code>third</code>: only the third table, with the shape (6, 8).</li><li><code>last_pots</code>: the last pot of every row on every table, with the shape (5, 6).</li><li><code>megabytes</code>: how much memory would a million such numbers need? <code>levels.itemsize</code> gives the bytes for one.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n
raw = _n.random.default_rng(3).integers(10, 90, 240).tolist()`,
    cells: [`import numpy as np
len(raw)`, ``],
    goals: [
    { t: 'Five tables, six rows, eight pots', py: `assert levels.shape == (5, 6, 8) and levels[4, 5, 7] == raw[-1], "<code>np.array(raw).reshape(5, 6, 8)</code>"` },
    { t: 'The third table', py: `assert near(third, np.array(raw)[96:144].reshape(6, 8)), "Counting starts at 0."` },
    { t: 'The last pot of every row', py: `assert last_pots.shape == (5, 6) and near(last_pots, np.array(raw)[7::8].reshape(5, 6)), "<code>levels[:, :, -1]</code>: everything, everything, the last."` },
    { t: 'A million numbers in megabytes', py: `assert near(megabytes, levels.itemsize, 0.1), "The bytes for one number, times 1,000,000, divided by 1,000,000."` }
  ],
    hint: 'The list <code>raw</code> is already there. The order of the shape follows the order in which it was written down: table, row, pot.',
    solution: `# %%
import numpy as np
levels = np.array(raw).reshape(5, 6, 8)
# %%
third = levels[2]
last_pots = levels[:, :, -1]
megabytes = levels.itemsize * 1_000_000 / 1_000_000
third.shape, last_pots.shape, megabytes`
  }
});
