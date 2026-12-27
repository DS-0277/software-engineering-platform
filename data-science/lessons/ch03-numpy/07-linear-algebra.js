window.LESSONS.push({
  id: 'linear-algebra',
  title: 'A little linear algebra',
  summary: 'Vectors, dot products and matrices, as far as later chapters need them.',
  sections: [
    {
      heading: 'Arrows',
      html: `
<p>A <b>vector</b> is a row of numbers. You can also see it as an arrow: <code>(3, 2)</code> means 3 steps to the right and 2 up. A plant with height 22, weight 260 and 9 leaves is an arrow as well, in a space with three directions.</p>
<p>Two things about arrows matter later: how <b>long</b> they are, and whether two of them point <b>the same way</b>.</p>
`
    },
    {
      heading: 'The dot product',
      html: `
<p>Multiply place by place and add up. In NumPy this is <code>@</code>.</p>
<div class="ds-slot" data-i="0"></div>
<p>The same number tells you about directions. If two arrows point the same way, it is large. If they stand at a right angle, it is <b>zero</b>. If they point apart, it is negative.</p>
<div class="ds-slot" data-i="1"></div>
<p>A regression does exactly this: <i>yield = 1.1 + 0.42 × sun + 0.035 × feed</i> is the dot product of the numbers of a plant with the weights of the model.</p>
`,
      examples: [
        { caption: 'A bill is a dot product', kind: 'cell', lang: 'python', code: `import numpy as np
prices = np.array([4.5, 12.0, 24.0])
basket = np.array([10, 2, 1])
print(prices @ basket, "=", (prices * basket).sum())`, out: [{"k":"text","v":"93.0 = 93.0\n"}] },
        { caption: 'Length and direction', kind: 'cell', lang: 'python', code: `a, b = np.array([3.0, 4.0]), np.array([4.0, -3.0])
print("length of a:", np.linalg.norm(a), "  dot product:", a @ b)`, out: [{"k":"text","v":"length of a: 5.0   dot product: 0.0\n"}] }
      ]
    },
    {
      heading: 'A table times a vector',
      html: `
<p>Put many plants below each other and you get a matrix. Matrix times vector does the dot product for every row at once:</p>
<div class="ds-slot" data-i="0"></div>
<p>The shapes tell you whether it works: <code>(3, 3) @ (3,)</code> gives <code>(3,)</code>. The inner numbers have to match, and the outer ones remain. In general, (n, k) times (k, m) gives (n, m).</p>
`,
      examples: [
        { caption: 'Predict three plants in one go', kind: 'cell', lang: 'python', code: `X = np.array([[1, 6.0, 20],        # 1, sun hours, grams of feed
              [1, 8.5, 0],
              [1, 4.0, 30]])
w = np.array([1.1, 0.42, 0.035])
print(X @ w)`, out: [{"k":"text","v":"[4.32 4.67 3.83]\n"}] }
      ]
    },
    {
      heading: 'Turning, and solving',
      html: `
<p><code>X.T</code> turns a table on its side: rows become columns. And <code>np.linalg.solve</code> finds the unknown numbers of a set of equations.</p>
<div class="ds-slot" data-i="0"></div>
<p>With more equations than unknowns there is usually no exact answer, only a best one. This is what least squares does, in Chapter 16. The tool for it is <code>np.linalg.lstsq</code>.</p>
`,
      examples: [
        { caption: 'Two baskets, two unknown prices', kind: 'cell', lang: 'python', code: `# 2 ferns + 1 pot = 31,   1 fern + 3 pots = 33
A = np.array([[2, 1], [1, 3]])
total = np.array([31, 33])
print(np.linalg.solve(A, total), "for a fern and a pot")`, out: [{"k":"text","v":"[12.  7.] for a fern and a pot\n"}] }
      ],
      tip: '<code>*</code> works place by place, <code>@</code> multiplies and adds up. Mixing them up is the most common mistake in this lesson, and often gives no error.'
    }
  ],
  exercises: [
    {
      id: 'linear-algebra-1',
      title: 'Arrows and tables',
      instructions: `<ol><li><code>bill</code>: the total of the order, as one dot product.</li><li><code>length</code>: the length of the arrow <code>(6, 8)</code>.</li><li><code>predicted</code>: the predicted yield of all plants in <code>X</code> with the weights <code>w</code>.</li><li><code>prices</code>: solve this: 3 roses and 2 tulips cost 44, 1 rose and 4 tulips cost 28. First the rose, then the tulip.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
unit = np.array([3.5, 14.0, 7.25, 22.0])
number = np.array([4, 1, 2, 3])
X = np.array([[1, 5, 10], [1, 7, 20], [1, 9, 0], [1, 6, 30]])
w = np.array([1.0, 0.4, 0.05])`, ``],
      goals: [
      { t: 'The bill', py: `assert near(bill, 108.5), "<code>unit @ number</code>"` },
      { t: 'The length of an arrow', py: `assert near(length, 10), "<code>np.linalg.norm([6, 8])</code>"` },
      { t: 'A prediction for each plant', py: `assert near(predicted, [3.5, 4.8, 4.6, 4.9]), "<code>X @ w</code>: one dot product for each row."` },
      { t: 'The two prices', py: `assert near(prices, [12, 4]), "A table with the numbers of flowers, and the two totals: <code>np.linalg.solve</code>."` }
    ],
      hint: '<code>np.linalg.solve([[3, 2], [1, 4]], [44, 28])</code>',
      solution: `# %%
import numpy as np
unit = np.array([3.5, 14.0, 7.25, 22.0])
number = np.array([4, 1, 2, 3])
X = np.array([[1, 5, 10], [1, 7, 20], [1, 9, 0], [1, 6, 30]])
w = np.array([1.0, 0.4, 0.05])
# %%
bill = unit @ number
length = np.linalg.norm([6, 8])
predicted = X @ w
prices = np.linalg.solve([[3, 2], [1, 4]], [44, 28])
bill, length, predicted, prices`
    },
    {
      id: 'linear-algebra-2',
      title: 'Which shapes work?',
      instructions: `<p><code>X</code> holds 180 plants with 4 columns, so its shape is (180, 4). Which <code>w</code> fits into <code>X @ w</code>, and what comes out?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '4 weights, 180 results: one prediction for each plant.', why: 'Yes. The inner numbers match, the outer ones remain.' },
      { text: 'One weight, 180 results.', why: 'Then all columns would have to be the same.' },
      { text: '180 weights, 4 results.', why: 'That would be <code>X.T @ w</code>.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What is <code>[1, 2, 3] @ [4, 0, 1]</code> for two arrays?', options: ['[4, 0, 3]', '7', '6', 'An error'], answer: 1, explain: '1×4 + 2×0 + 3×1 = 7. With <code>*</code> you would get [4, 0, 3].' },
    { q: 'The dot product of two arrows is 0. What does this say?', options: ['Both are equal', 'One is twice as long', 'They stand at a right angle to each other', 'They point in opposite directions'], answer: 2, explain: 'They have nothing in common in their direction.' },
    { q: 'Which shape has <code>A @ B</code> for A with (50, 3) and B with (3, 2)?', options: ['(50, 2)', '(3, 3)', '(50, 3)', 'It doesn\'t work'], answer: 0, explain: 'The inner threes match and disappear.' }
  ],
  project:
  {
    id: 'linear-algebra-p',
    title: 'Who is similar to whom?',
    instructions: `<p>Five customers, and how often they bought in each of the four product groups. Two customers are similar if their arrows point <b>the same way</b>, no matter how long they are. This is called the cosine similarity: the dot product, divided by both lengths.</p>
<ol><li><code>lengths</code>: the length of every customer's arrow, shape (5,).</li><li><code>unit</code>: every row divided by its length.</li><li><code>similar</code>: the table of all pairs, <code>unit @ unit.T</code>, shape (5, 5).</li><li><code>twin</code>: which customer (0 to 4) is most similar to customer 0? Not themselves, of course.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
#             house  garden  pots  tools
B = np.array([[8,     1,      4,    0],
              [1,     9,      2,    6],
              [16,    1,      9,    1],
              [0,     5,      1,    3],
              [3,     3,      3,    3]])`, ``],
    goals: [
    { t: 'The lengths', py: `assert near(lengths, np.sqrt((B ** 2).sum(axis=1))), "<code>np.linalg.norm(B, axis=1)</code>"` },
    { t: 'Arrows of length 1', py: `assert near((unit ** 2).sum(axis=1), np.ones(5)), "Each row divided by its length. The lengths need the shape (5, 1)."` },
    { t: 'All pairs', py: `assert similar.shape == (5, 5) and near(np.diag(similar), np.ones(5)), "<code>unit @ unit.T</code>: everybody is perfectly similar to themselves."` },
    { t: 'The twin of customer 0', py: `assert twin == 2, "Leave out customer 0, then take the place of the largest value."` }
  ],
    done: 'Customer 2 buys twice as much as customer 0, but the same mix. The same idea finds similar texts in Chapter 26.',
    hint: 'Set <code>similar[0, 0]</code> aside first: <code>np.argmax(similar[0, 1:]) + 1</code>.',
    solution: `# %%
import numpy as np
B = np.array([[8, 1, 4, 0], [1, 9, 2, 6], [16, 1, 9, 1], [0, 5, 1, 3], [3, 3, 3, 3]])
lengths = np.linalg.norm(B, axis=1)
unit = B / lengths[:, None]
similar = unit @ unit.T
twin = np.argmax(similar[0, 1:]) + 1
print(twin)
similar.round(2)`
  }
});
