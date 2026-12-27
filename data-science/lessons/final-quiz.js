/*
 * The final exam. ask(chapter, question, options, index of the right one, explanation)
 */
(function () {
  var all = [];
  function ask(chapter, q, options, answer, explain) { all.push({ q: q, options: options, answer: answer, explain: explain, chapter: chapter }); }
  ask(1, 'A model predicts well which customers will leave. What does this tell you about stopping them?', ['What to change, namely the strongest predictor', 'Nothing yet, because a good sign need not be a cause', 'That they can\'t be stopped', 'That the hotline should be closed'], 1, 'Prediction and cause need different proof.');
  ask(1, 'Which request is about a cause?', ['"How many orders came in on Monday?"', '"Which subscribers will leave next month?"', '"Would free delivery make people order more?"', '"Which shop had the most visitors?"'], 2, 'It asks what a change would do.');
  ask(1, 'When should you prefer a simple rule to a model?', ['When the data is large', 'When the rule is good enough for the decision', 'When the boss prefers it', 'Never'], 1, 'A rule is cheaper to build, to explain and to look after.');
  ask(2, 'You delete the cell that made a variable. When does the variable disappear?', ['At once', 'When you save', 'When the memory is restarted', 'Never'], 2, 'Page and memory are separate.');
  ask(2, 'What is the main reason for a fixed seed?', ['Better results', 'Others can repeat your result exactly', 'Faster code', 'Truly random numbers'], 1, 'It makes a result repeatable, not right.');
  ask(2, 'Which file makes a Python setup repeatable down to the last version?', ['<code>README.md</code>', '<code>.gitignore</code>', '<code>requirements.txt</code> with only names in it', '<code>uv.lock</code>'], 3, 'A list of names without versions installs whatever is newest today.');
  ask(3, 'A table has the shape (365, 24): days and hours. What does <code>mean(axis=0)</code> give?', ['365 daily means', '24 hourly means', 'One number', 'An error'], 1, 'The days are folded up, the hours remain.');
  ask(3, '<code>a</code> has the shape (50,), <code>b</code> the shape (50, 1). What is the danger in <code>a - b</code>?', ['An error stops the notebook', 'The result is rounded', 'It silently becomes a table of 50 by 50', 'b is changed'], 2, 'Broadcasting combines every value with every value.');
  ask(3, 'You change <code>part = a[:10]</code> with <code>part[0] = 0</code>. What about <code>a</code>?', ['Its first value is 0 as well', 'It stays the same', 'It becomes shorter', 'It becomes a list'], 0, 'A slice is a window into the same array.');
  ask(3, 'Which operator multiplies place by place and adds up?', ['<code>*</code>', '<code>+</code>', '<code>@</code>', '<code>**</code>'], 2, 'It is the dot product, and the prediction of every linear model.');
  ask(4, 'Two Series are added, and some results are <code>NaN</code>. What is the reason?', ['They have different names', 'One of them is too long', 'Some labels appear in only one of them', 'They weren\'t sorted'], 2, 'pandas matches by label, not by place.');
  ask(4, 'Which line really changes the price?', ['<code>df[df.kind == "pot"]["price"] = 5</code>', '<code>df.loc[df.kind == "pot", "price"] = 5</code>', '<code>df.query("kind == \'pot\'")["price"] = 5</code>', '<code>df.copy()["price"] = 5</code>'], 1, 'All the others write into a copy.');
  ask(4, 'Each order should get the average of its shop as a new column. What do you use?', ['<code>agg("mean")</code>', '<code>filter</code>', '<code>transform("mean")</code>', '<code>value_counts</code>'], 2, 'The result has as many rows as the table.');
  ask(4, 'What does <code>errors="coerce"</code> do in <code>pd.to_numeric</code>?', ['It stops at the first problem', 'It turns everything unreadable into a gap', 'It deletes unreadable rows', 'It guesses the number'], 1, 'Count the new gaps afterwards.');
  ask(5, 'After <code>a.merge(b, on="id", how="left")</code> the result has more rows than <code>a</code>. What is certain?', ['<code>a</code> contains doubles', 'Some <code>id</code> stands more than once in <code>b</code>', 'Some <code>id</code> is missing in <code>b</code>', 'The types don\'t match'], 1, 'Missing partners give gaps, not more rows.');
  ask(5, 'You need the last known price before each sale. Which tool?', ['<code>concat</code>', '<code>merge</code> with <code>how="outer"</code>', '<code>merge_asof</code>', '<code>melt</code>'], 2, 'It takes the last row before the given time.');
  ask(5, 'Which shape does <code>groupby</code> like best?', ['Long: one row per observation', 'Wide: one column per month', 'It makes no difference', 'Square'], 0, 'The months should be values in a column, not names of columns.');
  ask(5, 'Which window leaves out the weekly rhythm of daily figures?', ['5 days', '7 days', '10 days', '30 days'], 1, 'Each window contains every weekday equally often. 14 and 28 work as well.');
  ask(6, 'What helps most often when a pandas notebook is slow?', ['A new computer', 'Replacing the one slow line, usually a loop or an <code>apply</code>, by whole-column maths', 'Fewer comments', 'More cells'], 1, 'Measure first, then you know which line it is.');
  ask(6, 'You read a file in portions. Which result can you <b>not</b> put together from the portions so easily?', ['The sum', 'The maximum', 'The median', 'The number of rows'], 2, 'For the median, you need all values at once, or an estimate.');
  ask(6, 'What should the database do before pandas takes over?', ['Draw the charts', 'Filter, join and add up, so that few rows travel', 'Round the numbers', 'Nothing'], 1, 'Bring the question to the data, not the data to the question.');
  ask(7, 'What does MNAR mean?', ['The gaps are pure chance', 'The gaps depend on a known column', 'The gaps depend on the missing value itself', 'There are no gaps'], 2, 'The most difficult kind, because the data alone doesn\'t show it.');
  ask(7, 'The hours of sun were measured badly. What happens to the slope of yield on sun?', ['It comes out too flat', 'It comes out too steep', 'It stays right', 'It becomes negative'], 0, 'Noise in the cause weakens every relation.');
  ask(7, 'Which measure is hardly moved by one value of 40 kg among 100 tomatoes?', ['The mean', 'The standard deviation', 'The median', 'The maximum'], 2, 'It is robust.');
  ask(7, 'You fill gaps with the mean of the column. What gets smaller?', ['The mean', 'The spread', 'The number of rows', 'The largest value'], 1, 'And with it relations and p-values get wrong as well.');
  ask(8, 'What does <code>fig, ax = plt.subplots()</code> give you?', ['Two charts', 'The sheet and one picture on it', 'Two axes, x and y', 'A table'], 1, 'From then on you draw with <code>ax</code>.');
  ask(8, 'Which picture can\'t show that a distribution has two humps?', ['Histogram', 'Strip plot', 'Box plot', 'ECDF'], 2, 'It only shows quarters and the median.');
  ask(8, 'The line on a point is labelled "95% CI". What gets shorter with more data?', ['This line', 'The standard deviation of the single values', 'Both', 'Nothing'], 0, 'The average is known better, the single values stay as different as before.');
  ask(8, 'Which chart needs a scale that starts at zero?', ['Scatter plot', 'Line', 'Bars', 'ECDF'], 2, 'Their length is the message.');
  ask(9, 'P(late) = 0.1 and P(broken) = 0.05. Both happen together in 3% of cases. What does this mean?', ['They are independent', 'They occur together far more often than by chance, so there is probably a shared cause', 'One of the numbers is wrong', 'They exclude each other'], 1, 'If they were independent, it would be 0.5%.');
  ask(9, 'A test finds 95% of cases and gives a false alarm in 5%. One in 1,000 has the disease. A positive result means a probability of about …', ['95%', '50%', '2%', '5%'], 2, 'About 1 real case against about 50 false alarms.');
  ask(9, 'The sd of one value is 8. What is the sd of the average of 64 independent values?', ['8', '64', '1', '0.125'], 2, '8 divided by √64.');
  ask(10, 'Which distribution describes "how many of 40 customers buy", if each decides for themselves?', ['Poisson', 'Binomial', 'Exponential', 'Normal'], 1, 'A fixed number of tries, yes or no, independent, the same p.');
  ask(10, 'You count 25 calls per hour on average. Which scatter from hour to hour is completely ordinary, even at a constant rate?', ['±1', '±5', '±25', 'None'], 1, '√25 = 5.');
  ask(10, 'Many influences are multiplied instead of added. Which distribution do you get?', ['Normal', 'Log-normal', 'Binomial', 'Uniform'], 1, 'The logarithm turns multiplying into adding, and then the bell comes back.');
  ask(10, 'A Q-Q plot against the normal distribution is curved like a bowl. What do you try first?', ['Delete the largest values', 'The logarithm of the data', 'A smaller sample', 'A pie chart'], 1, 'A bowl points to a tail on the right.');
  ask(11, 'Your sample is four times as large. The standard error is …', ['a quarter', 'half', 'the same', 'double'], 1, 'It shrinks with √n.');
  ask(11, 'You want an interval for the ratio of two sums, and know no formula. What do you do?', ['Leave out the interval', 'Bootstrap whole rows', 'Use the sd of the ratio column', 'Take ±5%'], 1, 'It works for almost any number that you can calculate from a sample.');
  ask(11, 'Which of these can more data of the same kind <b>not</b> repair?', ['A wide interval', 'A bias through the selection', 'A large standard error', 'A flat likelihood'], 1, 'It makes the wrong value more precise.');
  ask(12, 'What is the p-value?', ['The probability that the null hypothesis is true', 'The probability of data at least this extreme, if the null hypothesis is true', 'The size of the effect', 'The share of correct results'], 1, 'It starts from the assumption that nothing is going on.');
  ask(12, 'Each of 30 beds was divided, one half with feed A, the other with B. Which test?', ['Chi-square', 'Welch\'s t-test', 'The paired t-test', 'ANOVA'], 2, 'Compare within each bed.');
  ask(12, 'You test 50 products and want a list with few false hits for the next round. Which method suits best?', ['p < 0.05 for each', 'Benjamini-Hochberg (FDR)', 'No tests', 'Only the smallest p'], 1, 'It limits the share of false hits among those found.');
  ask(12, 'Halving the effect you want to find means …', ['half as many plants', 'twice as many plants', 'four times as many plants', 'the same number'], 2, 'n grows with 1 / effect².');
  ask(13, 'Which sentence belongs to the Bayesian way?', ['"p < 0.05"', '"With a probability of 92%, B is better than A"', '"95% of all such intervals contain the truth"', '"The null hypothesis is rejected"'], 1, 'It speaks of the probability of the truth, given the data and the prior.');
  ask(13, 'Prior Beta(4, 16), data 6 successes in 20 tries. Posterior mean?', ['20%', '30%', '25%', '50%'], 2, '(4 + 6) / (20 + 20).');
  ask(13, 'You rank 200 products by their return rate. What do you do about those with 5 sales?', ['Leave them at the top', 'Pull them towards the common average', 'Give them 0%', 'Double their numbers'], 1, 'Shrinkage, strongest for the small ones.');
  ask(14, 'You give feed A to three trays and feed B to three trays, with 40 plants each. How many independent units are there per feed?', ['120', '40', '3', '6'], 2, 'The feed was assigned to trays.');
  ask(14, 'The effect you want to find is a third as large as planned. How does n change?', ['× 3', '× 6', '× 9', 'It stays the same'], 2, 'n grows with 1 / effect².');
  ask(14, 'What do blocks do?', ['They make randomising unnecessary', 'They take a known difference out of the noise, by drawing lots within similar units', 'They double the sample', 'They hide the group from the customer'], 1, 'And the analysis has to know about them.');
  ask(14, 'In a 2 × 2 trial, water brings +2 in the shade and +8 in the sun. What is that?', ['A mistake in measurement', 'Two main effects without an interaction', 'An interaction of 6', 'A block effect'], 2, 'The effect of the water depends on the light: 8 − 2.');
  ask(15, 'Planned was 50:50. There are 10,400 in the new group and 9,600 in the old one. What now?', ['Good, the new one is more popular', 'Stop and look for the cause: such a split isn\'t chance', 'Delete 800 from the new group', 'Calculate with weights'], 1, 'With 20,000 visitors, ±140 is normal, but not ±400.');
  ask(15, 'You look at p every day for 20 days and stop at the first p < 0.05. How many false alarms do you get, roughly?', ['5%', '1%', '25%', '100%'], 2, 'Each look is another chance to be fooled.');
  ask(15, 'CUPED uses the spend from before the test. The correlation is 0.7. By how much does the number of visitors needed fall?', ['By about 7%', 'By about 30%', 'By about 50%', 'By about 70%'], 2, '1 − 0.7² = 0.51 is left.');
  ask(15, 'Four headlines for a campaign that lasts two days. What fits best?', ['An A/B test over eight weeks', 'A bandit such as Thompson sampling', 'Difference in differences', 'A holdout for half a year'], 1, 'Afterwards nobody needs exact knowledge about the losers any more.');
  ask(16, '<code>hours ~ km + rain</code> gives a coefficient of 1.6 for rain. How do you read it?', ['It rains 1.6 hours', 'Among deliveries of the same distance, those in the rain took 1.6 hours longer on average', 'Rain costs 1.6% more time', 'Every delivery in the rain takes 1.6 hours'], 1, 'Compare cases that are alike in the other columns.');
  ask(16, '<code>log(orders) ~ offer</code> gives 0.30 for offer. How many more orders on offer days?', ['0.30 more', '30 more', 'About 35% more', '3% more'], 2, 'e^0.30 = 1.35');
  ask(16, 'The residuals over the prediction form a bowl. What do you do?', ['Use robust standard errors', 'Add a square or a logarithm', 'Delete the outermost points', 'Nothing'], 1, 'The relation is curved.');
  ask(17, 'A logistic regression gives an odds ratio of 2 for a column, and the starting chance is 50%. What is the new chance?', ['100%', '75%', '67%', '52%'], 2, 'Odds 1 become odds 2: two out of three.');
  ask(17, 'Six gardens get a new method, six don\'t. 400 plants are measured. Why isn\'t a t-test with 400 plants right?', ['400 is too few', 'Plants of the same garden belong together, there are only about 12 independent cases', 'Plants aren\'t normally distributed', 'A t-test only works with two plants'], 1, 'Use garden means or a mixed model.');
  ask(17, 'How do you deal with subscribers who are still here?', ['Leave them out', 'Pretend that they left today', 'Count them as "at risk" for as long as they are observed', 'Give them the mean'], 2, 'This is what the Kaplan-Meier curve and Cox regression do.');
  ask(17, 'Milo wants to promise a time that they keep in 90% of cases. What do you use?', ['The mean plus 10%', 'Poisson regression', 'Quantile regression for 0.9', 'Logistic regression'], 2, 'With distance and rain as columns, the promise fits each trip.');
  ask(18, 'What does a simple comparison of treated and untreated measure without a draw?', ['The ATE', 'The ATT', 'The effect plus the difference that would have existed anyway', 'Nothing'], 2, 'The second part is the selection bias.');
  ask(18, 'You want the effect of a net on the harvest. The net keeps snails away. Do you adjust for the number of snails?', ['Yes, to be on the safe side', 'No, this is exactly how the net works', 'Only with few data', 'Only if the correlation is strong'], 1, 'Snails are a mediator.');
  ask(18, 'Card shops +3%, comparison shops −2% in the same weeks. What do you need so that 5 points are the effect?', ['Shops of the same size', 'The two would have developed in parallel without the card', 'A p-value under 0.05', 'A year of data'], 1, 'You can look at the time before as a check.');
  ask(18, 'From 500 points delivery is free. Whom do you compare to find the effect?', ['Customers with 100 and 900 points', 'Customers with just under and just over 500 points', 'All with free delivery against all without', 'The same customers in different years'], 1, 'Regression discontinuity.');
  ask(19, 'You compare 40 models on the test set and report the best score. What is wrong?', ['40 is too few', 'The best one was partly lucky, the score is too optimistic', 'The test set was too large', 'Nothing'], 1, 'Compare in cross-validation, then test once.');
  ask(19, 'What do you compare a forecast of daily orders with first?', ['With 0', 'With "the same weekday last week"', 'With the best model in the literature', 'With the training error'], 1, 'The simple guess is the benchmark.');
  ask(19, 'A column has an AUC of 0.99 on its own. What is the most likely explanation?', ['You found a wonderful column', 'It is filled in after the event that you want to predict', 'The model is too simple', 'There are too many rows'], 1, 'Leakage.');
  ask(19, 'Ten rows per customer, and the model will be used for new customers. How do you cross-validate?', ['With all rows of a customer in the same fold', 'With rows divided by lot', 'Not at all', 'With one fold'], 0, 'GroupKFold.');
  ask(20, 'What is the safe way to use a town with 5 different values in a linear model?', ['Number them from 1 to 5', 'One 0/1 column for each town', 'Leave it out', 'Use the length of the name'], 1, 'One-hot encoding.');
  ask(20, 'For training data as of 1 March you need "orders in the last 30 days". Which orders count?', ['All from 1 February up to today', 'All in March', 'Those before 1 March, up to 30 days back', 'Those on 1 March'], 2, 'Only what was known that day.');
  ask(20, 'A product code occurs once. Its naive target encoding is ...', ['exactly the outcome of this one row', 'the overall mean', 'zero', 'the median'], 0, 'That is why you shrink and use other rows.');
  ask(21, 'You have 40 columns and suspect that 5 matter. Which model chooses them by itself?', ['Ridge', 'Lasso', 'kNN', 'The mean'], 1, 'It sets coefficients to zero.');
  ask(21, 'What reduces the variance of single trees in a random forest?', ['Pruning', 'Averaging many trees that were made different on purpose', 'Scaling', 'A learning rate'], 1, 'Different rows and columns for each tree.');
  ask(21, 'With boosting, the training error falls and the validation error rises. What do you do?', ['Continue, it will fall again', 'Go back to the number of trees with the smallest validation error', 'Increase the learning rate', 'Use the training error'], 1, 'Early stopping.');
  ask(21, 'Two models are equally good within the scatter of the folds. What decides?', ['The third decimal place', 'The more modern one', 'Clarity, speed, stability and upkeep', 'The larger one'], 2, 'Take the simpler one.');
  ask(22, 'A model reports 200 parcels, 30 of them are really damaged. 40 are damaged in total. What is the recall?', ['15%', '20%', '75%', '85%'], 2, '30 of 40.');
  ask(22, 'Two models have the same AUC. Can one of them be clearly better for "the 50 most urgent cases"?', ['No, the AUC decides', 'Yes, the AUC averages over all thresholds, and only the top counts here', 'Only with balanced classes', 'Only if both are calibrated'], 1, 'Compare precision at 50.');
  ask(22, 'A calibrated model, an action for $3, a benefit of $60 per hit. From which chance do you act?', ['3%', '5%', '20%', '50%'], 1, '3 / 60.');
  ask(22, 'What is the usual result of balancing rare classes?', ['Higher AUC and better percentages', 'About the same order, but percentages that are far too high', 'No false alarms any more', 'A calibrated model'], 1, 'Better: leave them as they are, and choose the threshold by costs.');

  // Before the app starts, the options of every question are rotated, always in the same way,
  // so that the right one lands in a spread-out position.
  function place(q) {
    if (q.placed) return;
    var n = q.options.length, h = 7, out = new Array(n);
    for (var i = 0; i < q.q.length; i++) h = (h * 31 + q.q.charCodeAt(i)) >>> 0;
    var want = (h >>> 5) % n;
    q.options.forEach(function (o, k) { out[(k + want - q.answer + n) % n] = o; });
    q.options = out; q.answer = want; q.placed = true;
  }
  all.forEach(place);
  (window.LESSONS || []).forEach(function (l) { (l.quiz || []).forEach(place); });

  window.FINAL_QUIZ = { title: 'Final Exam', summary: all.length + ' questions about the whole course. Pass with 70% or more.', questions: all };
})();
