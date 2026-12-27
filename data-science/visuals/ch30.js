/* Chapter 30: Interview prep and final exam. */
(function () {
  'use strict';
  function card(topic, q, points, say) { return { topic: topic, q: q, points: points, say: say }; }

  BENCH.deck('ds-answer-deck', { cards: [
    card('Statistics', 'What is a p-value?', ['Assumes that there is no effect', 'How often would chance give at least this difference?', 'Says nothing about the size of the effect'], 'It says how often chance alone would give a difference at least as large as ours, if there were no effect. It is not the probability that there is no effect. So I always give the difference and its interval as well.'),
    card('Statistics', 'What does a 95% confidence interval say?', ['The method catches the true value in 95 of 100 studies', 'A narrow one means a precise estimate', 'It only covers chance'], 'If I repeated the study many times, about 95 of 100 such intervals would contain the true value. In practice it shows which effects fit my data. A biased sample stays biased, however narrow the interval is.'),
    card('Statistics', 'What is the central limit theorem good for?', ['Means of many values are nearly normal', 'Even if the single values are skewed', 'With heavy tails and few cases, not yet'], 'Order values are very skewed, but the mean of 2,000 orders varies in a bell shape. This is why simple intervals work. With 20 orders and one huge one I don\'t rely on it, and use a bootstrap or simulate.'),
    card('Statistics', 'Type I error, type II error and power?', ['I: a false alarm', 'II: a real effect missed', 'Power: the chance of finding a real effect'], 'A type I error is a fire alarm without a fire, type II a fire without an alarm. Power is the chance that the alarm rings if it really burns, usually 80%. More data raise the power without more false alarms.'),
    card('Statistics', 'You test 20 metrics and one has p = 0.04. What do you say?', ['With 20 tests, one false alarm is normal', 'Which metric was named beforehand?', 'Correct for it, or test again'], 'With 20 metrics without any effect, I expect one below 0.05. If it wasn\'t the metric named beforehand, it is an idea for the next test and no result. Otherwise I would correct, for example with Holm.'),
    card('Statistics', 'Bayesian or classical: how do you explain the difference?', ['Classical: how surprising are the data without an effect?', 'Bayesian: what do we believe after the data?', 'The price: a prior that you must justify'], 'Classical asks how unusual the data would be if nothing were going on. Bayesian answers what people really ask: how likely is B better? For that I must say what I believed before. With a lot of data, both say nearly the same.'),
    card('Probability', 'A test finds 95% of the ill, with 5% false alarms. 1% are ill. You test positive. How worried are you?', ['Calculate with 1,000 people', 'About 10 real, about 50 false alarms', 'So roughly 16%'], 'Of 1,000 people, 10 are ill and nearly all of them test positive. Of the 990 healthy ones, about 50 do too. So about 10 of 60 positives are ill, roughly 16%. A second, independent test would help a lot.'),
    card('Probability', 'What is the difference between "independent" and "can\'t happen together"?', ['Independent: one says nothing about the other', 'Excluding each other: one says everything', 'So they are nearly opposites'], 'Two throws of a die are independent: the first tells me nothing about the second. A two and a five in the same throw exclude each other: if I know it is a two, I know it isn\'t a five. That is strong dependence.'),
    card('Experiments', 'How long do you run an A/B test?', ['From the smallest effect that matters', 'Whole weeks', 'Fixed beforehand, no stopping at the first p < 0.05'], 'I ask which effect would be worth it, calculate the number of visitors and divide by the traffic. Then I round up to whole weeks, because weekends differ. And I don\'t stop early just because it looks good.'),
    card('Experiments', 'The split should be 50 to 50, but is 50.8 to 49.2 with a million visitors. Is this bad?', ['Yes: far more than chance would give', 'Something loses visitors on one side', 'Find the cause before reading the result'], 'With a million visitors, chance moves the split by about 0.1 points. So this is a fault: perhaps the new page loads slowly and people leave before they are counted. I don\'t read the result before I know why.'),
    card('Causes', 'You can\'t draw lots. How do you still find out whether something works?', ['Look for something that comes close to a lottery', 'Before and after with a comparison group, a border, matching', 'Say which assumption carries it'], 'I look for a comparison that nobody chose: a shop that got it later, a border at 50 dollars. Then I say which assumption the result stands on, such as "both shops would have moved in the same way", and check it on the time before.'),
    card('Causes', 'Should one put as many control variables as possible into a regression?', ['No: common causes yes', 'Steps on the way from cause to effect: no', 'Common effects: no'], 'I draw what influences what. What drives both the cause and the result goes in. What lies on the way between them stays out, or I remove the effect I\'m looking for. And a common effect can even create a connection.'),
    card('Models', 'What is overfitting, and how do you notice it?', ['The model learns chance by heart', 'Good in training, poor on new data', 'Cross-validation, a simpler model, more data'], 'The model knows the training data by heart, including the noise: 99% there, 70% on new data. I compare both numbers with cross-validation. Against it I use a simpler model, a leash such as ridge, or more data.'),
    card('Models', 'What is leakage? Give an example.', ['Information that won\'t exist when predicting', 'Typical: a column filled in afterwards', 'Sign: too good to be true'], 'I predict cancellations and use the column "reason for leaving". It is only filled in when somebody has left. The model looks brilliant and is useless in practice. So I ask for every column: do I know this on the day of the prediction?'),
    card('Models', 'Precision or recall: what matters more?', ['Precision: how many alarms are right?', 'Recall: how many cases are found?', 'The costs of the two mistakes decide'], 'It depends on which mistake costs more. If I search for poisonous plants in a delivery, I want recall. If an alarm blocks a customer\'s account, I want precision. I put prices on both, and the threshold follows from them.'),
    card('Models', 'Only 1% of the orders are fraud. What do you watch out for?', ['Accuracy is useless: "never" gets 99%', 'Precision and recall, compared with 1%', 'Weights shift the percentages'], '"Never fraud" is right in 99% of cases. So I look at precision and recall for the number of orders we can check. If I weight the rare cases, I calibrate afterwards, because the probabilities are too high then.'),
    card('Models', 'Ridge or lasso?', ['Both keep coefficients small', 'Lasso sets some to exactly zero', 'Scale first, choose the strength with CV'], 'Both put the coefficients on a leash. Ridge makes them all smaller, which is good with many related columns. Lasso throws some out, which is good if I want a short list. With related columns, its choice is a bit random.'),
    card('Models', 'Random forest and boosting: what is the difference?', ['Forest: many trees side by side, then the mean', 'Boosting: each tree corrects the ones before', 'Boosting is often better, but needs care'], 'A forest asks many independent trees and takes the mean. That calms them down. Boosting builds small trees one after another, each on the errors so far. It is often more accurate, but it can overfit if I don\'t stop in time.'),
    card('Work', 'Explain a model to somebody who doesn\'t like maths.', ['What it is used for', 'What it looks at, with an example', 'How often it is wrong'], '"The list shows which customers may leave soon. It looks at late deliveries and calls to us. Of ten people on the list, about four really leave. So call them, but don\'t treat anyone as if they had already left."'),
    card('Work', 'Tell me about a mistake of yours.', ['A real one, with consequences', 'How you noticed it', 'What you do differently since'], 'Name a real one, for example: "I joined two tables and doubled part of the revenue. A colleague in accounting noticed. Since then I check the number of rows after each join, and compare the total with a known one."')
  ] });

  BENCH.talk('ds-interview-room', { cases: [
    { title: 'The flat test', who: 'The interviewer', intro: 'A travel site tested a new search page for two weeks. The team worked on it for three months.', turns: [
      { say: 'The test is flat: p = 0.36. The team is disappointed. What now?', best: 'First ask whether the test is sound at all.', options: [
        ['It doesn\'t work. We throw it away.', 'After three months of work, because of one p-value?', 0], ['First: is the test sound? How many visitors were in each group, and did they really see the new page?', '50.0 to 50.0, and the logs are fine. Good that you ask.', 2], ['We let it run on until it is significant.', 'Then you will find something at some point. Even if there is nothing.', 0]] },
      { say: 'What do you look at next?', best: 'The interval: does it exclude effects that would matter?', options: [
        ['The interval of the difference. And from which effect on would it be worth it?', 'From −0.4 to +1.1 points. It is worth it from +0.5 on.', 2], ['The other 30 metrics.', 'One of them will be below 0.05. And then?', 0], ['The opinion of the users.', 'Useful later. But what do the numbers say?', 1]] },
      { say: 'And what does this interval tell you?', best: 'An effect that is worth it, and none at all, both fit the data.', options: [
        ['There is no effect.', 'But +1.1 is also in the interval.', 0], ['It probably works a little: the middle is positive.', 'Would you bet your bonus on it?', 1], ['We don\'t know enough: "worth it" and "nothing at all" both fit. The test was too small for this question.', 'That is exactly the point.', 2]] },
      { say: 'What do you recommend to the team?', best: 'A concrete next step, with a size and an end fixed beforehand.', options: [
        ['A second test with four times as many visitors, or a more sensitive measurement with the values from before. With a fixed end. Or stop, if this traffic is needed for something better.', 'Two ways and a price tag. Good.', 2], ['Introduce it anyway, since it does no harm.', '−0.4 points would be harm.', 1], ['More tests in general.', 'Which ones?', 0]] }
    ], end: '"Not significant" is where the thinking begins: sound? how wide? what would have mattered? what next?' },
    { title: 'Friends in the app', who: 'The interviewer', intro: 'A chat app wants to introduce voice messages.', turns: [
      { say: 'Design a test for voice messages.', best: 'Clarify what it is for before you design anything.', options: [
        ['Half of the users get them, the other half don\'t.', 'And who will they send them to?', 1], ['What are they meant to achieve: more messages, or that people stay longer?', 'That people are still active after 30 days.', 2], ['I\'d ask the users first.', 'They say yes to everything.', 0]] },
      { say: 'Good. Is it enough to draw lots for each user?', best: 'Users influence each other, so the groups aren\'t separate.', options: [
        ['Yes, lots are always fair.', 'Kim has voice messages, Kim\'s friend doesn\'t. What does the friend see?', 0], ['No: whoever gets a voice message is affected, even in the other group. The groups mix.', 'Exactly. And then?', 2], ['It depends on the number.', 'More people don\'t solve it.', 1]] },
      { say: 'How do you solve it?', best: 'Assign whole groups that have little to do with each other.', options: [
        ['Draw lots for whole circles of friends or for whole cities, and calculate with the circles as units.', 'What does it cost you?', 2], ['Leave out those who have friends.', 'In a chat app?', 0], ['Compare this month with last month.', 'Exams, holidays, a competitor\'s update …', 0]] },
      { say: 'So what does it cost you?', best: 'Fewer units, so wider intervals.', options: [
        ['Nothing, the number of users is the same.', 'But they aren\'t independent of each other.', 0], ['Precision: 400 circles count for less than 400,000 single users. So longer, or more circles.', 'Yes. And you\'d find that in the plan, not after the test.', 2], ['More work for the programmers.', 'That as well.', 1]] }
    ], end: 'As soon as people influence each other, "each user by lot" is no longer enough. This case is asked everywhere there are friends, drivers or markets.' },
    { title: 'One goes up, one goes down', who: 'The interviewer', intro: 'A shop shows more recommendations on the product page.', turns: [
      { say: 'Revenue per visitor +1.2%, clearly. But returns went from 6 to 7%. Introduce it?', best: 'Bring both to one scale: what is left in the end?', options: [
        ['Yes, revenue was the main metric.', 'And who pays for the returns?', 1], ['What does a return cost, and what is left per visitor after returns?', 'About $9 each. Do the sum.', 2], ['No, a guardrail got worse.', 'Always? No matter by how much?', 1]] },
      { say: '1,000 visitors: 80 orders of $40, margin 50%. Returned orders bring nothing. What is left?', best: 'A sum in whole numbers, aloud.', options: [
        ['The old way: 80 · $20 = $1,600, less 5 returns. The new way brings about 1.2% more, that is $19. One point more returns: 0.8 orders, lost margin $16 plus $7 of costs. So a small loss.', 'A sum that one can follow. I like that.', 2], ['I\'d need a computer for that.', 'You have paper.', 0], ['1.2% is more than 1 point, so a plus.', 'Percent of what, and points of what?', 0]] },
      { say: 'So don\'t introduce it?', best: 'Ask where the returns come from, and test a better version.', options: [
        ['No. Finished.', 'And the good part of the idea?', 1], ['Not like this. I\'d look at which recommendations are returned. If it is one kind, such as clothes in a second size, leave it out and test this version.', 'We did just that. It was the second size.', 2], ['Introduce it, and look at it again in a year.', 'A year of small losses?', 0]] },
      { say: 'What should have been done before the test?', best: 'Agree beforehand what happens if two metrics disagree.', options: [
        ['Measure more metrics.', 'Then more of them would disagree.', 0], ['Agree beforehand: from which loss on do returns stop it? Or take the margin after returns as the main metric at once.', 'Yes. Then there would have been nothing to argue about.', 2], ['Take fewer visitors.', 'Why?', 0]] }
    ], end: 'If two metrics disagree, bring them to one scale, mostly money after all costs. And agree on it before the test.' }
  ] });

  function work(rows) { return '<ul style="margin:0;padding-left:1.1em">' + rows.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>'; }
  BENCH.judge('be-the-interviewer', { word: 'Case', items: [
    { q: 'The task was: "Which of our members will cancel their gym contract next month?" This is what candidate A handed in. What do you think of it?', html: work(['Accuracy 97%, "an excellent result"', 'The columns include "date of the last letter"', '14 models compared, all on the test data', '38 charts']),
      options: [['Strong: 97% and a lot of work', 'Look at the columns. When does a gym write its last letter?'], ['Weak: the 97% come from a column that is only filled in after the cancellation, and nobody was surprised', 'Leakage, and the test data were used for choosing. Effort can\'t replace that.'], ['Weak, because there are too many charts', 'True, but that is the smallest problem.']], answer: 1 },
    { q: 'Candidate B, the same task:', html: work(['At the top: "Call the 150 members with the highest risk: about 4 of 10 would leave"', 'Rule "not here for 30 days" finds 31% of them, the regression 44%', 'Tested on the last two months', '"I left out: prices of the competition. I stopped after 4 hours."']),
      options: [['Too simple: only a regression', 'It beats the rule, and it was tested honestly. What more would you want in four hours?'], ['Good, but it should have been a neural net', 'With 3,000 members and 12 columns?'], ['Strong: an answer, a baseline, an honest test in time, and a list of what is missing', 'Yes. You could work with this person tomorrow.']], answer: 2 },
    { q: 'Candidate C, the same task:', html: work(['Beautiful code with tests and documentation', 'The notebook ends with "AUC = 0.76"', 'No sentence about what the gym should do']),
      options: [['Invite, and ask: "What should the gym do with it?"', 'The craft is there. The conversation shows whether the rest is too.'], ['Reject: no recommendation', 'A bit hard. This can be learned, clean work takes longer.'], ['Invite, everything is perfect', 'What does the manager of the gym do with 0.76?']], answer: 0 },
    { q: 'In the conversation, A is asked: "Were you surprised by the 97%?" Which answer would change your mind?', options: [['"No, I tuned it for a long time."', 'Then the lesson hasn\'t been learned.'], ['"Now that you ask: the date of the letter. It is only there when somebody has left. Without it I\'d expect 75%, and I would start again like this …"', 'Whoever finds their own mistake within a minute has learned something in front of your eyes.'], ['"The data came from you."', 'Oh dear.']], answer: 1 },
    { q: 'B is asked: "Why not a random forest?" Which answer is the best?', options: [['"I don\'t know that one."', 'Honest, but there is a better one.'], ['"Forests are bad."', 'That isn\'t true.'], ['"I tried it with the same folds: 42 instead of 44%. And the regression can be explained to the people who make the calls."', 'Compared, with a number, and with the people in mind.']], answer: 2 },
    { q: 'You may invite two. Which ones?', options: [['A and C', 'A didn\'t get suspicious at 97%.'], ['B and C', 'B decides well, C works cleanly.'], ['A and B', 'A has shown the most effort, but not the most judgement.']], answer: 1 }
  ], end: 'Now you know what the other side looks for: judgement, honesty and an answer. In this order.' });

  KTINFO.sheet('good-project', { title: 'One good project', sub: 'What a reader looks for, in the order in which it is read', c: 'moss', blocks: [
    { n: 3, cards: [
      { op: '5 s', title: 'The title is a question', text: '"When is my bus late?" makes people curious. "Data Science Project 3" doesn\'t.', c: 'persimmon' },
      { op: '10 s', title: 'The answer, with a number', text: '"On rainy Mondays, 6 minutes. On the other days, 3."', c: 'teal' },
      { op: '15 s', title: 'One picture', text: 'One chart that shows the answer, with a title that says it.', c: 'mustard' },
      { op: '1 min', title: 'What it can\'t say', text: 'One stop, only mornings. Whoever writes this has understood it.', c: 'rose' },
      { op: '3 min', title: 'The way there', text: 'Where the data come from, what was thrown out, what the simple rule achieves.', c: 'lake' },
      { op: '10 min', title: 'The code', text: 'Runs with one command. Short functions, two or three tests, no leftovers.', c: 'plum' }
    ] },
    { cols: [
      { title: 'This makes it strong', c: 'moss', head: ['Sign', 'Shows'], table: [['Data you collected yourself', 'You know how dirty reality is'], ['A mistake you found', 'You check yourself'], ['A baseline', 'You don\'t fall in love with models'], ['Finished and small', 'You can stop']] },
      { title: 'This makes it weak', c: 'persimmon', head: ['Sign', 'Reader thinks'], table: [['A list of 15 tools', 'What was the question?'], ['A data set everybody knows', 'Copied?'], ['99% without a comment', 'A leak, and not noticed'], ['"To be continued"', 'Not finished']] }
    ] },
    { note: 'Three such projects are enough. The best question about each: "What would you do differently today?" Have an answer ready.' }
  ] });

  BENCH.gaps('ds-gap-finder', { intro: 'Say for each sentence whether it is true for you. In the end you get your personal list.', items: [
    [1, 'I can say when a simple count is enough and no model is needed.', 'no-model-needed'],
    [2, 'I can write a notebook that gives the same result tomorrow.', 'seeds-repeat'],
    [3, 'I can calculate with whole arrays along the right axis.', 'along-axis'],
    [4, 'I can group a table and write a group\'s value beside each row.', 'groups-in-depth'],
    [5, 'I can join two tables and check that no row was lost or doubled.', 'merging'],
    [6, 'I can make a slow notebook faster in the right place.', 'where-time-goes'],
    [7, 'I can say when a gap may be filled, and when it bends the result.', 'why-missing'],
    [8, 'I can draw uncertainty in a way that others understand.', 'showing-doubt'],
    [9, 'I can calculate why most alarms are false for rare events.', 'bayes'],
    [10, 'I can choose a suitable distribution, and check whether it fits.', 'does-it-fit'],
    [11, 'I can get an interval for any number with the bootstrap.', 'bootstrap'],
    [12, 'I can explain a p-value without saying something wrong.', 'p-value'],
    [13, 'I can update a belief with data, and justify the prior.', 'beta-prior'],
    [14, 'I can calculate how many participants a test needs.', 'sample-size'],
    [15, 'I can explain why one mustn\'t stop at the first good p-value.', 'peeking'],
    [16, 'I can read coefficients "with the others held constant".', 'several-causes'],
    [17, 'I can turn log-odds into probabilities.', 'odds'],
    [18, 'I can decide with a diagram what to adjust for.', 'what-to-adjust'],
    [19, 'I can recognise leakage and prevent it.', 'leakage'],
    [20, 'I can build features that would be known on the day.', 'dates-history'],
    [21, 'I can compare models fairly, including the spread.', 'contest'],
    [22, 'I can work out a threshold from the costs.', 'cost-threshold'],
    [23, 'I can find out for whom a model works badly.', 'where-it-fails'],
    [24, 'I can check whether clusters are real or invented.', 'real-groups'],
    [25, 'I can test a forecast as it would really have been made.', 'rolling-tests'],
    [26, 'I can check labels from a machine against people.', 'model-labels'],
    [27, 'I can read a page of R and say what it does.', 'r-reading'],
    [28, 'I can turn a vague request into a question with a decision.', 'request-to-project'],
    [29, 'I can lead a project from the question to the letter on my own.', 'capstone-churn']
  ] });
})();
