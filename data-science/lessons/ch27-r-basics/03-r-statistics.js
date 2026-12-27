window.LESSONS.push({
  id: 'r-statistics',
  title: 'Tests and models in R',
  summary: 't.test, lm and glm in one line each.',
  sections: [
    {
      heading: 'What R is loved for',
      html: `
<p>What needs three imports in Python is built into R. You write the formula, R answers with a complete report.</p>
<div class="ds-slot" data-i="0"></div>
<p>The output contains everything you know: t, degrees of freedom, p-value, confidence interval of the difference, both means. R uses the <b>Welch</b> test on its own (unequal spreads). In scipy you have to ask for it with <code>equal_var=False</code>.</p>
`,
      examples: [
        { caption: 'A test in one line', kind: 'cell', lang: 'r', code: `b <- read.csv("data/light_trial.csv")
str(b)
t.test(height_cm ~ light, data = b)`, out: [{"k":"text","v":"'data.frame':\t48 obs. of  5 variables:\n $ plant    : int  1 2 3 4 5 6 7 8 9 10 ...\n $ bed      : chr  \"A\" \"B\" \"C\" \"D\" ...\n $ light    : chr  \"white\" \"white\" \"white\" \"white\" ...\n $ start_cm : num  8 9.5 9.3 7.4 7.7 7.4 8.6 7.9 8.8 6 ...\n $ height_cm: num  22.3 20.8 25.5 21.1 22.1 21.3 23.8 16.7 23.2 20.4 ...\n\n\tWelch Two Sample t-test\n\ndata:  height_cm by light\nt = 2.75, df = 38.9, p-value = 0.009\nalternative hypothesis: true difference in means between group red-blue and group white is not equal to 0\n95 percent confidence interval:\n 0.55271 3.63062\nsample estimates:\nmean in group red-blue    mean in group white \n                23.250                 21.158 \n"}] }
      ]
    },
    {
      heading: 'Regression',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>Compare with the output of statsmodels (Lesson 16.6): the same table, slightly different names. <code>Residual standard error</code> is the usual error of a forecast, the stars mark small p-values.</p>
<div class="ds-slot" data-i="1"></div>
<ul><li><code>*</code> in a formula: both variables <b>and</b> their interaction. <code>:</code> only the interaction.</li><li><code>poly(x, 2)</code> or <code>I(x^2)</code>: a curve.</li><li><code>anova(m, m2)</code>: is the larger model better?</li><li><code>plot(m)</code>: draws the residual pictures from Lesson 16.7 directly.</li></ul>
`,
      examples: [
        { caption: 'lm: linear model', kind: 'cell', lang: 'r', code: `t <- read.csv("data/tomatoes.csv")
m <- lm(yield_kg ~ sun_hours + feed_g + variety, data = t)
summary(m)`, out: [{"k":"text","v":"\nCall:\nlm(formula = yield_kg ~ sun_hours + feed_g + variety, data = t)\n\nResiduals:\n    Min      1Q  Median      3Q     Max \n-1.6152 -0.4316  0.0311  0.3845  1.2709 \n\nCoefficients:\n               Estimate Std. Error t value Pr(>|t|)    \n(Intercept)     0.22154    0.18556    1.19  0.23415    \nsun_hours       0.52668    0.02237   23.54  < 2e-16 ***\nfeed_g          0.01796    0.00413    4.35  2.3e-05 ***\nvarietyRoma     0.40459    0.11077    3.65  0.00034 ***\nvarietySungold  0.04488    0.11654    0.39  0.70064    \n---\nSignif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1\n\nResidual standard error: 0.615 on 175 degrees of freedom\nMultiple R-squared:  0.762,\tAdjusted R-squared:  0.757 \nF-statistic:  140 on 4 and 175 DF,  p-value: <2e-16\n"}] },
        { caption: 'Working with the model', kind: 'cell', lang: 'r', code: `round(confint(m), 3)
predict(m, data.frame(sun_hours = 7, feed_g = 20, variety = "Roma"), interval = "prediction")
m2 <- lm(yield_kg ~ sun_hours * feed_g + variety, data = t)
anova(m, m2)[2, "Pr(>F)"]`, out: [{"k":"text","v":"                2.5 % 97.5 %\n(Intercept)    -0.145  0.588\nsun_hours       0.483  0.571\nfeed_g          0.010  0.026\nvarietyRoma     0.186  0.623\nvarietySungold -0.185  0.275\n     fit    lwr    upr\n1 4.6722 3.4481 5.8963\n[1] 0.0018274"}] }
      ]
    },
    {
      heading: 'The most important names',
      html: `
<div class="tbl"><table><tr><th>question</th><th>R</th><th>Python</th></tr><tr><td>two means</td><td><code>t.test(y ~ g)</code></td><td><code>ttest_ind(..., equal_var=False)</code></td></tr><tr><td>table of counts</td><td><code>chisq.test(table(a, b))</code></td><td><code>chi2_contingency</code></td></tr><tr><td>shares</td><td><code>prop.test(c(40, 60), c(500, 500))</code></td><td><code>proportions_ztest</code></td></tr><tr><td>ranks</td><td><code>wilcox.test(y ~ g)</code></td><td><code>mannwhitneyu</code></td></tr><tr><td>yes or no</td><td><code>glm(y ~ x, family = binomial)</code></td><td><code>smf.logit</code></td></tr><tr><td>counts</td><td><code>glm(y ~ x, family = poisson)</code></td><td><code>smf.poisson</code></td></tr><tr><td>groups with chance</td><td>\`lme4::lmer(y ~ x + (1</td><td>g))\`</td><td><code>smf.mixedlm</code></td></tr></table></div>
<p><code>lme4::</code> means: from the package lme4. Packages come with <code>install.packages("lme4")</code>, and are loaded with <code>library(lme4)</code>.</p>
`,
      tip: 'Compare R and Python on the same data once. If the numbers differ, it is almost always a different default: Welch or not, n or n − 1, with or without a correction.'
    }
  ],
  exercises: [
    {
      id: 'r-statistics-1',
      title: 'A regression in R',
      instructions: `<p>The tomatoes from Chapter 16 (<code>tomatoes.csv</code>): columns <code>sun_hours</code>, <code>feed_g</code>, <code>water_l</code>, <code>variety</code>, <code>yield_kg</code>.</p>
<ol><li><code>m</code>: <code>lm</code> of <code>yield_kg</code> on <code>sun_hours</code>, <code>feed_g</code> and <code>variety</code>.</li><li><code>b_sun</code>: the coefficient of <code>sun_hours</code> (<code>coef(m)["sun_hours"]</code>), <code>ci_sun</code>: its 95% interval (<code>confint</code>).</li><li><code>r2</code>: R² (<code>summary(m)$r.squared</code>).</li><li><code>m2</code>: with <code>water_l</code> and <code>I(water_l^2)</code> in addition. <code>better</code>: the p-value of <code>anova(m, m2)</code>.</li><li><code>best_water</code>: the amount of water with the largest yield according to <code>m2</code>: −b1 / (2 · b2).</li><li><code>new</code>: the forecast with <code>m2</code> for 8 hours of sun, 30 g feed, variety "Roma" and the best amount of water, with a <b>prediction</b> interval.</li></ol>`,
      kind: 'nb',
      lang: 'r',
      data: ['tomatoes'],
      cells: [`t <- read.csv("data/tomatoes.csv")
head(t, 3)`, ``],
      goals: [
      { t: 'The first model', py: `need(inherits(m, "lm") && near(b_sun, coef(lm(yield_kg ~ sun_hours + feed_g + variety, t))["sun_hours"]) && near(ci_sun, confint(m)["sun_hours", ]), "confint(m)[\\"sun_hours\\", ]")` },
      { t: 'How much is explained?', py: `need(near(r2, summary(m)$r.squared), "summary(m)$r.squared")` },
      { t: 'A curve for the water', py: `need(near(better, anova(m, m2)[2, "Pr(>F)"], 1e-9) && near(best_water, -coef(m2)["water_l"] / (2 * coef(m2)["I(water_l^2)"]), 1e-4), "-b[\\"water_l\\"] / (2 * b[\\"I(water_l^2)\\"])")` },
      { t: 'A forecast', py: `need(length(new) == 3 && near(new, predict(m2, data.frame(sun_hours = 8, feed_g = 30, variety = "Roma", water_l = best_water), interval = "prediction"), 1e-4), "predict(m2, data.frame(...), interval = \\"prediction\\")")` }
    ],
      hint: '<code>update(m, . ~ . + water_l + I(water_l^2))</code> extends a model.',
      solution: `# %%
t <- read.csv("data/tomatoes.csv")
head(t, 3)
# %%
m <- lm(yield_kg ~ sun_hours + feed_g + variety, data = t)
b_sun <- coef(m)["sun_hours"]
ci_sun <- confint(m)["sun_hours", ]
r2 <- summary(m)$r.squared
m2 <- lm(yield_kg ~ sun_hours + feed_g + variety + water_l + I(water_l^2), data = t)
better <- anova(m, m2)[2, "Pr(>F)"]
b <- coef(m2)
best_water <- -b["water_l"] / (2 * b["I(water_l^2)"])
new <- predict(m2, data.frame(sun_hours = 8, feed_g = 30, variety = "Roma", water_l = best_water), interval = "prediction")
print(round(c(b_sun, ci_sun, r2 = r2), 3))
print(c(p = unname(better), water = unname(best_water)))
new`
    },
    {
      id: 'r-statistics-2',
      title: 'Two programs, two p-values',
      instructions: `<p>R reports p = 0.048 for a t-test, your Python code 0.043. The data are the same. What is probably the reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Different defaults: R uses Welch, ttest_ind assumes equal spreads unless you say otherwise', why: 'Yes. Both answer slightly different questions.' },
      { text: 'R rounds more roughly', why: 'Rounding isn\'t enough for this.' },
      { text: 'One of the programs is faulty', why: 'Both have been tested millions of times.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does <code>lm(y ~ a * b)</code> fit?', options: ['Only the product', 'a, b and their interaction', 'a or b', 'a to the power of b'], answer: 1, explain: '<code>a:b</code> would be the interaction alone.' },
    { q: 'Which t-test does R calculate if you ask for nothing else?', options: ['The one with equal spreads', 'Welch, for unequal spreads', 'The paired one', 'The rank test'], answer: 1, explain: '<code>var.equal = TRUE</code> switches to the other one.' },
    { q: 'How do you load an installed package in R?', options: ['<code>import lme4</code>', '<code>library(lme4)</code>', '<code>use lme4</code>', '<code>pip install lme4</code>'], answer: 1, explain: 'And with <code>install.packages("lme4")</code> you install it once.' }
  ],
  project:
  {
    id: 'r-statistics-p',
    title: 'The checkout test in R',
    instructions: `<p>Evaluate a small experiment that you create yourself, so you know the truth.</p>
<ol><li><code>set.seed(7)</code>. <code>d</code>: a data frame with 4,000 rows: <code>group</code> = "A" for the first 2,000, "B" for the others, <code>mobile</code> = <code>rbinom(4000, 1, 0.6)</code>, <code>bought</code> = <code>rbinom(4000, 1, plogis(-2.2 - 0.5 * mobile + 0.35 * (group == "B")))</code>.</li><li><code>rates</code>: the share of buyers per group (<code>tapply</code>).</li><li><code>test</code>: <code>prop.test</code> for B against A: number of buyers <code>c(B, A)</code> out of <code>c(2000, 2000)</code>. <code>ci</code>: its interval.</li><li><code>g</code>: logistic regression <code>bought ~ group + mobile</code> with <code>glm(..., family = binomial)</code>. <code>or</code>: the odds ratio of B (<code>exp(coef(g)["groupB"])</code>).</li><li><code>truth_in</code>: is the true value exp(0.35) inside <code>exp(confint.default(g)["groupB", ])</code>? (TRUE or FALSE)</li><li><code>power</code>: repeat the whole experiment 300 times (<code>replicate</code>, without a seed) and give the share with p < 0.05 from <code>prop.test</code>.</li></ol>`,
    kind: 'nb',
    lang: 'r',
    cells: [``],
    goals: [
    { t: 'The data', py: `need(nrow(d) == 4000 && sum(d$group == "B") == 2000 && all(d$bought %in% 0:1), "data.frame(group = rep(c(\\"A\\", \\"B\\"), each = 2000), ...)")` },
    { t: 'The test', py: `need(near(rates["B"], mean(d$bought[d$group == "B"])) && near(ci, prop.test(c(sum(d$bought[d$group == "B"]), sum(d$bought[d$group == "A"])), c(2000, 2000))$conf.int, 1e-6), "test$conf.int")` },
    { t: 'The model', py: `need(near(or, exp(coef(glm(bought ~ group + mobile, data = d, family = binomial))["groupB"]), 1e-4) && identical(as.logical(truth_in), unname(exp(0.35) >= exp(confint.default(g)["groupB", 1]) & exp(0.35) <= exp(confint.default(g)["groupB", 2]))), "exp(coef(g)[\\"groupB\\"])")` },
    { t: 'The power', py: `need(power > 0.5 && power < 1 && used("replicate"), "mean(replicate(300, one_p()) < 0.05)")` }
  ],
    hint: 'Write <code>make &lt;- function() {...}</code>, which returns a new data frame, and use it for both parts.',
    solution: `# %%
make <- function() {
  d <- data.frame(group = rep(c("A", "B"), each = 2000), mobile = rbinom(4000, 1, 0.6))
  d$bought <- rbinom(4000, 1, plogis(-2.2 - 0.5 * d$mobile + 0.35 * (d$group == "B")))
  d
}
compare <- function(d) {
  k <- tapply(d$bought, d$group, sum)
  prop.test(c(k["B"], k["A"]), c(2000, 2000))
}
set.seed(7)
d <- make()
rates <- tapply(d$bought, d$group, mean)
test <- compare(d)
ci <- test$conf.int
g <- glm(bought ~ group + mobile, data = d, family = binomial)
or <- exp(coef(g)["groupB"])
limits <- exp(confint.default(g)["groupB", ])
truth_in <- unname(limits[1] <= exp(0.35) & exp(0.35) <= limits[2])
power <- mean(replicate(300, compare(make())$p.value) < 0.05)
print(rates)
print(c(or, limits))
c(truth_in = truth_in, power = power)`
  }
});
