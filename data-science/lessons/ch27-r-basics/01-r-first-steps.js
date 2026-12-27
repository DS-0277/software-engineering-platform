window.LESSONS.push({
  id: 'r-first-steps',
  title: 'R in half an hour',
  summary: 'Values, vectors, functions and the traps for Python people.',
  sections: [
    {
      heading: 'Why look at R at all?',
      html: `
<p>R was made by statisticians for statistics. In medicine, biology, official statistics and at universities, you will meet it everywhere. You don't need to become an expert here. The goal of this chapter: you can <b>read</b> a simple R script, change it, and carry out a test or a regression. R runs directly in this page, as Python did.</p>
<div class="ds-slot" data-i="0"></div>
<p>Like NumPy, R calculates with whole columns. Even a single number is a vector of length 1. That is why each output begins with <code>[1]</code>: it is the number of the first value in the line.</p>
`,
      examples: [
        { caption: 'Everything is a vector', kind: 'cell', lang: 'r', code: `x <- c(12, 15, 9, 20)          # c() combines, <- stores
x * 2
mean(x)
x[1]                           # counting starts at 1!
x[x > 10]`, out: [{"k":"text","v":"[1] 24 30 18 40\n[1] 14\n[1] 12\n[1] 12 15 20"}] }
      ]
    },
    {
      heading: 'The dictionary',
      html: `
<div class="tbl"><table><tr><th>Python</th><th>R</th></tr><tr><td><code>x = 5</code></td><td><code>x &lt;- 5</code> (<code>=</code> works too)</td></tr><tr><td><code>[1, 2, 3]</code></td><td><code>c(1, 2, 3)</code></td></tr><tr><td><code>x[0]</code>, <code>x[-1]</code></td><td><code>x[1]</code>, <code>x[length(x)]</code></td></tr><tr><td><code>range(1, 6)</code></td><td><code>1:5</code> (5 is included!)</td></tr><tr><td><code>len(x)</code></td><td><code>length(x)</code></td></tr><tr><td><code>True</code>, <code>None</code> / <code>nan</code></td><td><code>TRUE</code>, <code>NULL</code> / <code>NA</code></td></tr><tr><td><code>and</code>, <code>or</code>, <code>not</code></td><td><code>&amp;&amp;</code>, \`</td><td></td><td><code>, </code>!<code> (for columns </code>&<code>, </code></td><td>\`)</td></tr><tr><td><code>x ** 2</code>, <code>7 % 3</code>, <code>7 // 3</code></td><td><code>x^2</code>, <code>7 %% 3</code>, <code>7 %/% 3</code></td></tr><tr><td><code>{"a": 1}</code></td><td><code>list(a = 1)</code>, then <code>l$a</code></td></tr><tr><td><code>f"{x} plants"</code></td><td><code>paste(x, "plants")</code></td></tr><tr><td><code># comment</code></td><td><code># comment</code></td></tr></table></div>
`
    },
    {
      heading: 'Four traps',
      html: `
<div class="ds-slot" data-i="0"></div>
<ol><li>Counting from <b>1</b>.</li><li>A minus in brackets <b>leaves out</b>.</li><li><code>NA</code> spreads, until you say <code>na.rm = TRUE</code>. (pandas skips gaps on its own.)</li><li>Vectors of different length are <b>repeated</b>. If it works out evenly, without a warning.</li></ol>
`,
      examples: [
        { caption: 'Surprises for Python people', kind: 'cell', lang: 'r', code: `x <- c(12, 15, 9, 20)
x[-1]                          # not the last one: everything EXCEPT the first
mean(c(4, NA, 6))              # a gap spreads
mean(c(4, NA, 6), na.rm = TRUE)
1:3 + 1:6                      # the short one is repeated, silently`, out: [{"k":"text","v":"[1] 15  9 20\n[1] NA\n[1] 5\n[1] 2 4 6 5 7 9"}] }
      ]
    },
    {
      heading: 'Functions and conditions',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Curly brackets instead of indentation, and usually no <code>return</code>. <code>sapply</code> applies a function to each value, like a list comprehension.</p>
`,
      examples: [
        { caption: 'A function', kind: 'cell', lang: 'r', code: `price_with_tax <- function(price, rate = 0.08) {
  if (rate < 0) stop("the rate is negative")
  price * (1 + rate)           # the last value is returned
}
price_with_tax(c(10, 25))
sapply(c(0, 0.08, 0.19), function(r) price_with_tax(100, r))`, out: [{"k":"text","v":"[1] 10.8 27.0\n[1] 100 108 119"}] }
      ],
      tip: 'Help is built in: <code>?mean</code> in RStudio opens the page for <code>mean</code>, with examples at the end.'
    }
  ],
  exercises: [
    {
      id: 'r-first-steps-1',
      title: 'Translate to R',
      instructions: `<p>Translate small pieces of Python. The data: <code>days</code> are the days that 8 parcels took (one is missing).</p>
<ol><li><code>n</code>: how many values are in <code>days</code>? <code>gaps</code>: how many are missing? (<code>is.na()</code>)</li><li><code>m</code>: the mean without the gap.</li><li><code>first3</code>: the first three values. <code>rest</code>: everything except the first one.</li><li><code>late</code>: a logical vector: more than 4 days? The gap counts as <code>FALSE</code>. (<code>!is.na(days) &amp; days &gt; 4</code>)</li><li><code>label(d)</code>: a function: returns <code>"late"</code> for d > 4, otherwise <code>"in time"</code>. It has to work for a whole vector: <code>ifelse()</code>.</li><li><code>odd</code>: the sum of all odd numbers from 1 to 99. (<code>seq(1, 99, by = 2)</code>)</li></ol>`,
      kind: 'nb',
      lang: 'r',
      setup: `days <- c(2, 5, 3, NA, 7, 4, 1, 6)`,
      cells: [`days`, ``],
      goals: [
      { t: 'Counting', py: `need(n == 8 && gaps == 1, "length(days) and sum(is.na(days))")` },
      { t: 'Mean and parts', py: `need(near(m, 4) && identical(first3, c(2, 5, 3)) && length(rest) == 7 && rest[1] == 5, "mean(days, na.rm = TRUE), days[1:3], days[-1]")` },
      { t: 'Late', py: `need(identical(late, c(FALSE, TRUE, FALSE, FALSE, TRUE, FALSE, FALSE, TRUE)), "No NA may be left")` },
      { t: 'A function for vectors', py: `need(identical(label(c(1, 9)), c("in time", "late")), "ifelse(d > 4, \\"late\\", \\"in time\\")")` },
      { t: 'Odd numbers', py: `need(odd == 2500, "sum(seq(1, 99, by = 2))")` }
    ],
      hint: 'In R, <code>TRUE</code> counts as 1, so you can use <code>sum()</code> on logical vectors.',
      solution: `# %%
days
# %%
n <- length(days)
gaps <- sum(is.na(days))
m <- mean(days, na.rm = TRUE)
first3 <- days[1:3]
rest <- days[-1]
late <- !is.na(days) & days > 4
label <- function(d) ifelse(d > 4, "late", "in time")
odd <- sum(seq(1, 99, by = 2))
print(c(n, gaps, m, odd))
label(days)`
    },
    {
      id: 'r-first-steps-2',
      title: 'What does x[-1] give in R?',
      instructions: `<p><code>x &lt;- c(5, 7, 9)</code></p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'An error', why: 'A minus is allowed and means "leave out".' },
      { text: '9, the last one', why: 'That would be Python.' },
      { text: '7 9, everything except the first', why: 'Yes. For the last one: <code>x[length(x)]</code> or <code>tail(x, 1)</code>.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is the first value of a vector <code>x</code> in R?', options: ['<code>x[0]</code>', '<code>x[1]</code>', '<code>x[-1]</code>', '<code>x.first</code>'], answer: 1, explain: 'R counts from 1. <code>x[0]</code> gives an empty vector, without an error.' },
    { q: '<code>mean(c(2, NA, 4))</code> gives ...', options: ['3', '2', 'NA', 'an error'], answer: 2, explain: 'Only <code>na.rm = TRUE</code> leaves gaps out.' },
    { q: 'What does <code>1:5</code> contain?', options: ['1, 2, 3, 4', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4', 'only 1 and 5'], answer: 1, explain: 'In R, the end is included.' }
  ],
  project:
  {
    id: 'r-first-steps-p',
    title: 'A coin and a loop',
    instructions: `<p>Simulate in R, as in Lesson 9.6: how often do you see at least 60 heads in 100 throws of a fair coin?</p>
<ol><li><code>set.seed(1)</code>. <code>heads(n)</code>: a function: throw n times (<code>sample(0:1, n, replace = TRUE)</code>), return the sum.</li><li><code>many</code>: 10,000 repetitions with <code>replicate(10000, heads(100))</code>.</li><li><code>share</code>: the share with at least 60.</li><li><code>exact</code>: the exact probability with <code>pbinom</code>: P(X ≥ 60) = 1 − P(X ≤ 59).</li><li><code>quick</code>: the same as <code>many</code>, but in one call: <code>rbinom(10000, 100, 0.5)</code>. Draw a <code>hist()</code> of it.</li><li><code>middle</code>: the 2.5% and 97.5% quantiles of <code>many</code> (<code>quantile</code>).</li></ol>`,
    kind: 'nb',
    lang: 'r',
    cells: [``],
    goals: [
    { t: 'The function', py: `need(is.function(heads) && heads(50) >= 0 && heads(50) <= 50, "sum(sample(0:1, n, replace = TRUE))")` },
    { t: 'Many repetitions', py: `need(length(many) == 10000 && abs(mean(many) - 50) < 0.5 && near(share, mean(many >= 60)), "mean(many >= 60)")` },
    { t: 'Exact', py: `need(near(exact, 1 - pbinom(59, 100, 0.5), 1e-9), "1 - pbinom(59, 100, 0.5)")` },
    { t: 'Quick, and the middle', py: `need(length(quick) == 10000 && length(middle) == 2 && middle[1] < 42 && middle[2] > 58, "quantile(many, c(0.025, 0.975))")` }
  ],
    hint: '<code>heads &lt;- function(n) sum(...)</code>',
    solution: `# %%
set.seed(1)
heads <- function(n) sum(sample(0:1, n, replace = TRUE))
many <- replicate(10000, heads(100))
share <- mean(many >= 60)
exact <- 1 - pbinom(59, 100, 0.5)
quick <- rbinom(10000, 100, 0.5)
middle <- quantile(many, c(0.025, 0.975))
hist(quick, col = "#7fa98a", main = "Heads in 100 throws", xlab = "heads")
c(share = share, exact = exact)`
  }
});
