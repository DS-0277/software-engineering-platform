window.LESSONS.push({
  id: 'r-tables',
  title: 'Tables in R',
  summary: 'Data frames, filters, groups and joins.',
  sections: [
    {
      heading: 'The data frame comes from here',
      html: `
<p>pandas copied its most important idea from R: the <code>data.frame</code>. A few names are different, the thinking is the same.</p>
<div class="ds-slot" data-i="0"></div>
<p><code>o$status</code> is a column. In square brackets: <code>o[rows, columns]</code>. An empty place means "all". Don't forget the comma!</p>
`,
      examples: [
        { caption: 'A first look', kind: 'cell', lang: 'r', code: `o <- read.csv("data/orders.csv")
dim(o)
str(o[, 1:5])
head(o[o$status == "cancelled", c("order_id", "shop_id", "discount")], 3)`, out: [{"k":"text","v":"[1] 16699     7\n'data.frame':\t16699 obs. of  5 variables:\n $ order_id   : int  10001 10002 10003 10004 10005 10006 10007 10008 10009 10010 ...\n $ order_date : chr  \"2024-01-01\" \"2024-01-02\" \"2024-01-02\" \"2024-01-02\" ...\n $ shop_id    : int  4 1 1 1 2 2 3 4 1 1 ...\n $ customer_id: int  204 20 6 241 242 243 NA 198 9 NA ...\n $ status     : chr  \"complete\" \"complete\" \"complete\" \"complete\" ...\n    order_id shop_id discount\n60     10060       4        0\n213    10213       4        0\n230    10230       4        0"}] }
      ]
    },
    {
      heading: 'The dictionary for tables',
      html: `
<div class="tbl"><table><tr><th>pandas</th><th>base R</th></tr><tr><td><code>df["price"]</code></td><td><code>df$price</code> or <code>df[["price"]]</code></td></tr><tr><td><code>df[df["price"] &gt; 5]</code></td><td><code>df[df$price &gt; 5, ]</code> or <code>subset(df, price &gt; 5)</code></td></tr><tr><td><code>df.assign(margin=...)</code></td><td><code>df$margin &lt;- df$price - df$cost</code></td></tr><tr><td><code>df.sort_values("price")</code></td><td><code>df[order(df$price), ]</code></td></tr><tr><td><code>df["shop"].value_counts()</code></td><td><code>table(df$shop)</code></td></tr><tr><td><code>df.groupby("shop")["x"].mean()</code></td><td><code>tapply(df$x, df$shop, mean)</code> or <code>aggregate(x ~ shop, df, mean)</code></td></tr><tr><td><code>df.merge(other, on="id")</code></td><td><code>merge(df, other, by = "id")</code></td></tr><tr><td><code>df.isna().sum()</code></td><td><code>colSums(is.na(df))</code></td></tr><tr><td><code>df.describe()</code></td><td><code>summary(df)</code></td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>The <code>~</code> (tilde) is the heart of R: <code>margin ~ category</code> means "margin, explained by category". You will see it again in every model.</p>
`,
      examples: [
        { caption: 'Group and join', kind: 'cell', lang: 'r', code: `p <- read.csv("data/products.csv")
p$margin <- p$price - p$cost
aggregate(margin ~ category, data = p, FUN = mean)
l <- merge(read.csv("data/order_lines.csv"), p, by = "product_id")
round(sort(tapply(l$quantity * l$unit_price, l$category, sum), decreasing = TRUE))`, out: [{"k":"text","v":"       category margin\n1          Care   4.80\n2 Garden plants   8.00\n3   Houseplants   9.96\n4          Pots   9.26\n5 Seeds & bulbs   2.45\n6         Tools   7.15\n  Houseplants Garden plants          Pots Seeds & bulbs          Care \n       163460         99693         77238         44998         36998 \n        Tools \n        34622 "}] }
      ]
    },
    {
      heading: 'Careful: factors and filters with NA',
      html: `
<p>A column with groups is often a <b>factor</b>: a list of fixed levels with numbers behind it. <code>as.numeric()</code> on a factor gives the <b>number of the level</b>, not the value! First <code>as.character()</code>.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Two classics', kind: 'cell', lang: 'r', code: `f <- factor(c("10", "20", "10"))
as.numeric(f)
as.numeric(as.character(f))
d <- data.frame(a = 1:3, b = c(5, NA, 1))
d[d$b > 2, ]                   # an empty row appears
subset(d, b > 2)               # clean`, out: [{"k":"text","v":"[1] 1 2 1\n[1] 10 20 10\n    a  b\n1   1  5\nNA NA NA\n  a b\n1 1 5"}] }
      ],
      tip: '<code>subset()</code> and <code>which()</code> leave out the rows in which the condition is NA. This is almost always what you want.'
    }
  ],
  exercises: [
    {
      id: 'r-tables-1',
      title: 'The shops in R',
      instructions: `<ol><li><code>o</code>: <code>orders.csv</code>, only the rows with <code>status</code> "complete". (Check with <code>table()</code> which values exist.)</li><li><code>per_shop</code>: the number of these orders per <code>shop_id</code> (<code>table</code>).</li><li><code>d</code>: <code>o</code> joined with <code>shops.csv</code> (<code>merge</code>, key <code>shop_id</code>).</li><li><code>disc</code>: a data frame: the mean <code>discount</code> per shop (<code>aggregate</code>, columns <code>shop_id</code>, <code>discount</code>), sorted with the highest first.</li><li><code>o$month</code>: the first 7 characters of <code>order_date</code> (<code>substr</code>). <code>busy</code>: the name of the month with the most orders (<code>names(which.max(table(...)))</code>).</li></ol>`,
      kind: 'nb',
      lang: 'r',
      data: ['orders', 'shops'],
      cells: [`o <- read.csv("data/orders.csv")
table(o$status)`, ``],
      goals: [
      { t: 'Only completed', py: `need(all(o$status == "complete") && nrow(o) > 1000, "o <- o[o$status == \\"complete\\", ]")` },
      { t: 'Per shop', py: `need(sum(per_shop) == nrow(o) && length(per_shop) == length(unique(o$shop_id)), "table(o$shop_id)")` },
      { t: 'Joined', py: `need(nrow(d) == nrow(o) && ncol(d) > ncol(read.csv("data/orders.csv")), "merge(o, read.csv(\\"data/shops.csv\\"), by = \\"shop_id\\")")` },
      { t: 'Sorted', py: `need(identical(names(disc), c("shop_id", "discount")) && !is.unsorted(rev(disc$discount)) && near(max(disc$discount), max(tapply(o$discount, o$shop_id, mean))), "disc[order(-disc$discount), ]")` },
      { t: 'The busiest month', py: `need(busy == names(which.max(table(substr(o$order_date, 1, 7)))), "substr(o$order_date, 1, 7)")` }
    ],
      hint: '<code>aggregate(discount ~ shop_id, data = o, FUN = mean)</code>',
      solution: `# %%
o <- read.csv("data/orders.csv")
table(o$status)
# %%
o <- o[o$status == "complete", ]
per_shop <- table(o$shop_id)
d <- merge(o, read.csv("data/shops.csv"), by = "shop_id")
disc <- aggregate(discount ~ shop_id, data = o, FUN = mean)
disc <- disc[order(-disc$discount), ]
o$month <- substr(o$order_date, 1, 7)
busy <- names(which.max(table(o$month)))
print(per_shop)
print(busy)
disc`
    },
    {
      id: 'r-tables-2',
      title: 'The missing comma',
      instructions: `<p><code>p[p$price &gt; 20]</code> gives an error: R complains about columns. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'price doesn\'t exist', why: 'Then <code>p$price</code> would be NULL.' },
      { text: 'The comma is missing: without it, R selects columns, not rows', why: 'Yes. <code>p[p$price &gt; 20, ]</code>.' },
      { text: '20 has to be in quotes', why: 'Numbers have no quotes.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does <code>df[df$x &gt; 3, ]</code> mean?', options: ['Columns greater than 3', 'All columns, and the rows in which x is greater than 3', 'The first three rows', 'The third column'], answer: 1, explain: 'Before the comma: rows. After it: columns.' },
    { q: 'You turn a factor with the levels "10" and "20" directly into numbers. What do you get?', options: ['10 and 20', '1 and 2, the numbers of the levels', 'An error', 'NA'], answer: 1, explain: 'First <code>as.character()</code>.' },
    { q: 'What does <code>sales ~ shop</code> mean?', options: ['Sales minus shop', 'Sales explained by shop: a formula', 'Sales are about equal to the shop', 'A comment'], answer: 1, explain: 'The same form for <code>aggregate</code>, <code>boxplot</code>, <code>lm</code> and many others.' }
  ],
  project:
  {
    id: 'r-tables-p',
    title: 'A small report in R',
    instructions: `<p>Answer Tess's question in R only: which products bring the most margin, and in which shop?</p>
<ol><li><code>lines</code>: <code>order_lines.csv</code> joined with <code>orders.csv</code> (<code>order_id</code>) and <code>products.csv</code> (<code>product_id</code>), without rows with <code>returned</code> equal to 1.</li><li><code>lines$margin</code>: quantity · (unit_price − cost).</li><li><code>top</code>: a data frame with the columns <code>product</code>, <code>margin</code>: the 5 products with the largest sum, largest first.</li><li><code>cross</code>: a table: categories in the rows, shops (<code>shop_id</code>) in the columns, sum of the margin (<code>xtabs(margin ~ category + shop_id, lines)</code>).</li><li><code>share</code>: <code>cross</code> in percent of each shop (<code>prop.table(cross, 2) * 100</code>), rounded to 1 place. Draw <code>cross</code> as a <code>barplot</code>.</li><li><code>answer</code>: one sentence for Tess with <code>paste()</code> or <code>sprintf()</code>, containing the name of the best product.</li></ol>`,
    kind: 'nb',
    lang: 'r',
    data: ['order_lines', 'orders', 'products'],
    cells: [`l <- read.csv("data/order_lines.csv")
str(l)`, ``],
    goals: [
    { t: 'Joined and cleaned', py: `need(!any(lines$returned == 1) && all(c("category", "shop_id", "cost") %in% names(lines)), "merge(merge(l, orders, by = \\"order_id\\"), products, by = \\"product_id\\")")` },
    { t: 'The margin', py: `need(near(lines$margin[7], lines$quantity[7] * (lines$unit_price[7] - lines$cost[7])), "lines$quantity * (lines$unit_price - lines$cost)")` },
    { t: 'The best five', py: `need(nrow(top) == 5 && near(top$margin[1], max(tapply(lines$margin, lines$product, sum)), 0.01) && !is.unsorted(rev(top$margin)), "aggregate(margin ~ product, lines, sum)")` },
    { t: 'Category by shop', py: `need(near(sum(cross), sum(lines$margin), 0.01) && all(abs(colSums(share) - 100) < 0.5), "prop.table(cross, 2): 2 means per column")` },
    { t: 'For Tess', py: `need(is.character(answer) && grepl(top$product[1], answer, fixed = TRUE), "sprintf(\\"%s brings the most\\", top$product[1])")` }
  ],
    hint: '<code>top &lt;- head(a[order(-a$margin), ], 5)</code>',
    solution: `# %%
l <- read.csv("data/order_lines.csv")
str(l)
# %%
lines <- merge(merge(l, read.csv("data/orders.csv"), by = "order_id"), read.csv("data/products.csv"), by = "product_id")
lines <- lines[lines$returned != 1, ]
lines$margin <- lines$quantity * (lines$unit_price - lines$cost)
a <- aggregate(margin ~ product, data = lines, FUN = sum)
top <- head(a[order(-a$margin), ], 5)
cross <- xtabs(margin ~ category + shop_id, data = lines)
share <- round(prop.table(cross, 2) * 100, 1)
barplot(cross, col = c("#7fa98a", "#d98c5f", "#e2b65a", "#8fb3c7", "#b98aa5", "#a8a06a"), main = "Margin per shop and category")
answer <- sprintf("%s brings the most margin: $%.0f in two and a half years.", top$product[1], top$margin[1])
print(share)
answer`
  }
});
