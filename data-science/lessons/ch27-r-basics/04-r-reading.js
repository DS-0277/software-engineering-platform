window.LESSONS.push({
  id: 'r-reading',
  title: 'Reading other people\'s R',
  summary: 'The tidyverse, ggplot2, and moving between both worlds.',
  sections: [
    {
      heading: 'A dialect',
      html: `
<p>Modern R code often looks different from what you have just seen. It uses the <b>tidyverse</b>: a family of packages (<code>dplyr</code> for tables, <code>ggplot2</code> for pictures, <code>readr</code> for files). The packages aren't loaded in this page, so you read here, and try it later in RStudio or at posit.cloud.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>|&gt;</code> (or the older <code>%&gt;%</code>) is the <b>pipe</b>: it hands the result from the left on as the first argument. It reads like a recipe: take the lines, filter, calculate, group, summarise, sort. In pandas you write the same as a chain with dots (Lesson 5.7).</p>
<div class="tbl"><table><tr><th>dplyr</th><th>pandas</th><th>SQL</th></tr><tr><td><code>filter()</code></td><td><code>.query()</code></td><td><code>WHERE</code></td></tr><tr><td><code>select()</code></td><td><code>df[[...]]</code></td><td><code>SELECT</code></td></tr><tr><td><code>mutate()</code></td><td><code>.assign()</code></td><td><code>SELECT ..., x AS y</code></td></tr><tr><td><code>group_by() + summarise()</code></td><td><code>.groupby().agg()</code></td><td><code>GROUP BY</code></td></tr><tr><td><code>arrange(desc(x))</code></td><td><code>.sort_values(ascending=False)</code></td><td><code>ORDER BY x DESC</code></td></tr><tr><td><code>left_join(a, b)</code></td><td><code>.merge(how="left")</code></td><td><code>LEFT JOIN</code></td></tr></table></div>
`,
      examples: [
        { caption: 'dplyr: a table through a pipe (not run here)', kind: 'cell', lang: 'r', code: `library(dplyr)

lines |>
  filter(returned == 0) |>
  mutate(margin = quantity * (unit_price - cost)) |>
  group_by(category) |>
  summarise(total = sum(margin), n = n()) |>
  arrange(desc(total))` }
      ]
    },
    {
      heading: 'The pipe works without a package',
      html: `
<p>Since version 4.1, <code>|&gt;</code> belongs to R itself, and so does the short form <code>\\(x)</code> for <code>function(x)</code>:</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The pipe in base R', kind: 'cell', lang: 'r', code: `p <- read.csv("data/products.csv")
p |>
  subset(price > 15) |>
  transform(margin = price - cost) |>
  aggregate(margin ~ category, FUN = mean)
sapply(1:4, \\(x) x^2)`, out: [{"k":"text","v":"       category margin\n1 Garden plants 16.000\n2   Houseplants 12.467\n3          Pots 14.300\n4         Tools  9.700\n[1]  1  4  9 16"}] }
      ]
    },
    {
      heading: 'ggplot2: pictures out of layers',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Data, then <code>aes()</code>: which column goes where, then layer after layer with <code>+</code>. seaborn has copied much of this: <code>hue</code>, <code>col</code>, <code>regplot</code>.</p>
`,
      examples: [
        { caption: 'A picture with ggplot2 (not run here)', kind: 'cell', lang: 'r', code: `library(ggplot2)

ggplot(tomatoes, aes(x = sun_hours, y = yield_kg, colour = variety)) +
  geom_point(alpha = 0.5) +
  geom_smooth(method = "lm") +
  facet_wrap(~ variety) +
  labs(x = "hours of sun", y = "yield in kg", title = "More sun, more tomatoes")` }
      ]
    },
    {
      heading: 'Moving back and forth',
      html: `
<ul><li>Exchange <b>files</b>, not code: CSV, or better Parquet, which keeps the types (<code>arrow::read_parquet</code>).</li><li><b>Quarto</b> documents can contain R and Python cells side by side.</li><li><code>rpy2</code> calls R from Python, <code>reticulate</code> calls Python from R. Useful if you need exactly <b>one</b> R package.</li></ul>
`
    },
    {
      heading: 'When R, when Python?',
      html: `
<div class="tbl"><table><tr><th>rather R</th><th>rather Python</th></tr><tr><td>mixed models, survival times, surveys, clinical studies</td><td>machine learning, large pipelines, apps</td></tr><tr><td>a method published last month by statisticians</td><td>texts, images, everything with neural nets</td></tr><tr><td>the team or the journal uses R</td><td>the team writes software</td></tr></table></div>
<p>For everything in this course, both work. Take the language in which your team can check your work.</p>
`,
      tip: 'Later there will be a course of its own about R in this library, on the Programming Languages shelf. For reading and small tasks, this chapter is enough.'
    }
  ],
  exercises: [
    {
      id: 'r-reading-1',
      title: 'From dplyr to base R',
      instructions: `<p>A colleague has sent you this code. Rebuild the result with base R, since the packages aren't available here.</p>
<p><code>orders |&gt; filter(discount &gt; 0) |&gt; group_by(shop_id) |&gt; summarise(n = n(), avg = mean(discount)) |&gt; arrange(desc(avg))</code></p>
<ol><li><code>res</code>: a data frame with the columns <code>shop_id</code>, <code>n</code>, <code>avg</code>, sorted by <code>avg</code>, highest first.</li><li><code>pipe</code>: the same mean values once more in one pipe with <code>|&gt;</code>: <code>subset</code>, then <code>aggregate(discount ~ shop_id, FUN = mean)</code>.</li><li><code>third</code>: which number stands in <code>res</code> in the column <code>n</code> of the shop with the largest <code>avg</code>?</li></ol>`,
      kind: 'nb',
      lang: 'r',
      data: ['orders'],
      cells: [`orders <- read.csv("data/orders.csv")`, ``],
      goals: [
      { t: 'The table', py: `need(identical(names(res), c("shop_id", "n", "avg")) && sum(res$n) == sum(orders$discount > 0) && !is.unsorted(rev(res$avg)), "aggregate twice: once with length, once with mean, then merge")` },
      { t: 'The pipe', py: `need(used("|>") && near(sort(pipe$discount), sort(res$avg)), "orders |> subset(discount > 0) |> aggregate(discount ~ shop_id, FUN = mean)")` },
      { t: 'One number', py: `need(third == res$n[1], "res$n[1]")` }
    ],
      hint: '<code>x &lt;- orders[orders$discount &gt; 0, ]</code>, then <code>tapply(x$discount, x$shop_id, length)</code>',
      solution: `# %%
orders <- read.csv("data/orders.csv")
# %%
x <- orders[orders$discount > 0, ]
n <- tapply(x$discount, x$shop_id, length)
avg <- tapply(x$discount, x$shop_id, mean)
res <- data.frame(shop_id = as.integer(names(n)), n = as.vector(n), avg = as.vector(avg))
res <- res[order(-res$avg), ]
pipe <- orders |> subset(discount > 0) |> aggregate(discount ~ shop_id, FUN = mean)
third <- res$n[1]
res`
    },
    {
      id: 'r-reading-2',
      title: 'Which language?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Rather R', 'Rather Python', 'Doesn\'t matter'],
      items: [
      { text: 'A journal asks for a mixed model with exactly the package lme4', bucket: 'Rather R', why: 'The original.' },
      { text: 'Your colleagues in the clinic have written and checked everything in R', bucket: 'Rather R', why: 'They have to be able to check your work.' },
      { text: 'A model has to run inside the web shop, which is written in Python', bucket: 'Rather Python', why: 'No second language in production.' },
      { text: '50,000 photos of leaves are to be sorted', bucket: 'Rather Python', why: 'Neural nets live there.' },
      { text: 'A t-test for 80 plants', bucket: 'Doesn\'t matter', why: 'Both give the same result.' },
      { text: 'Reading a CSV and drawing a bar chart', bucket: 'Doesn\'t matter', why: 'Take what you know.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does <code>x |&gt; f(y)</code> mean?', options: ['x or f(y)', 'f(x, y): x is handed on as the first argument', 'x is greater than f(y)', 'f is applied to y only'], answer: 1, explain: 'The pipe hands on the result from the left.' },
    { q: 'Which dplyr function corresponds to <code>.assign()</code> in pandas?', options: ['<code>filter()</code>', '<code>select()</code>', '<code>mutate()</code>', '<code>arrange()</code>'], answer: 2, explain: 'It creates or changes columns.' },
    { q: 'How do you best exchange a table between R and Python?', options: ['As a screenshot', 'As a file, for example Parquet, which keeps the types', 'By typing it in again', 'As a pickle file'], answer: 1, explain: 'Pickle can only be read by Python.' }
  ],
  project:
  {
    id: 'r-reading-p',
    title: 'Read a script',
    instructions: `<p>A colleague from a university sends you this script. Explain it line by line to Juno, who only knows Python a little.</p>
<p><code>d &lt;- read.csv("greenhouse.csv") |&gt; subset(!is.na(height))</code> <code>d$log_h &lt;- log(d$height)</code> <code>m &lt;- lm(log_h ~ light * variety, data = d)</code> <code>round(exp(confint(m)), 2)</code></p>`,
    kind: 'decision',
    prompts: [{ label: 'What happens in the first line?', placeholder: 'Read, pipe, gaps', rows: 4 }, { label: 'Why a logarithm?', placeholder: 'Lesson 16.4', rows: 4 }, { label: 'What does the star mean, and which question does it answer? |', placeholder: '', rows: 4 }, { label: 'How do you read the last line?', placeholder: 'From logarithms back to factors', rows: 4 }],
    checklist: ['Each of the four lines is explained in plain words', 'The interaction is explained with an example', 'The exp at the end is explained'],
    model: `<p><b>Line 1:</b> Reads the file and hands the table on to <code>subset</code>, which only keeps the plants with a measured height.</p>
<p><b>Line 2:</b> Adds a column with the logarithm of the height. With it, effects are measured as factors ("12% taller") instead of centimetres, which often suits growth better.</p>
<p><b>Line 3:</b> A regression. <code>light * variety</code> means: an effect of light, an effect of the variety, and the interaction. The question: does more light help one variety more than the other? For example Basil 10% per hour, but thyme only 3%.</p>
<p><b>Line 4:</b> The 95% intervals of all coefficients. <code>exp()</code> turns the logarithms back into factors: 1.10 to 1.15 for light means 10 to 15% taller per unit of light. If the interval contains 1, no effect has been shown.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
