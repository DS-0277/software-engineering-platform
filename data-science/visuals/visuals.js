/*
 * Which visual appears where in the course.
 *   v(lesson id, start of a section heading, visual name, title, one line of introduction)
 */
(function () {
  function v(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }
  // Chapter 1
  v('four-kinds', 'Four questions, four kinds of proof', 'four-benches-3d', 'Four benches in the trial garden', 'Take the same seedlings to each bench, then see what happens when one bench is asked another bench\'s question.');
  v('project-loop', 'A project is a loop', 'project-loop', 'The project loop', 'Seven stations, what you hold in your hand at each, and the way back.');
  v('no-model-needed', 'The cheapest thing that works', 'model-rule-talk', 'Model, rule or talk?', 'Eight requests from Fern & Field. Take the cheapest step that would do.');
  v('trial-garden', 'The notebook in this page', 'tour-notebook', 'A short tour', 'Run the three cells from top to bottom. Then change something: another number, another column. You can\'t break anything.');
  // Chapter 2
  v('cells-memory', 'The page is not the memory', 'cells-3d', 'Cells on the potting table', 'The table is the page, the shelf behind it is the memory. Run the cells in order, then out of order.');
  v('long-errors', 'Read from the bottom', 'error-clinic', 'Error clinic', 'Six real error messages. Find out what each of them wants to tell you.');
  v('seeds-repeat', 'Random on demand', 'same-garden', 'Same seed, same garden', 'Run it twice: the same bed. Then change the seed, and another garden grows.');
  v('packages-versions', 'Why "it works on my computer" happens', 'what-goes-where', 'What goes where', 'Your computer, the environments, and the files that belong into the project folder.');
  // Chapter 3
  v('arrays', 'A tray, not a bag', 'tray-3d', 'The seed tray grid', 'From a bag of numbers to a tray with rows and columns.');
  v('picking-values', 'Three ways to pick', 'light-cells', 'Light up the cells', 'Choose an expression and guess which cells it picks, before you look.');
  v('whole-array', 'Infinity, and tiny errors', 'convert-sensors', 'Convert the sensors', 'The light sensor gives volts. Change the numbers in the formula and watch the whole day change.');
  v('along-axis', 'Which direction disappears?', 'fold-3d', 'Folding the tray', 'Fold the tray in both directions and see what is left.');
  v('broadcasting', 'The rule, from the right', 'shapes-fit', 'Will these shapes fit?', 'Choose two shapes. See how they line up, and what comes out.');
  v('random-numbers', 'Playing a question through', 'thousand-scoops', 'A thousand scoops', 'Change the size of the scoop and the share of red seeds. When do the bars get narrow?');
  v('linear-algebra', 'Arrows', 'arrows-3d', 'Arrows on the lawn', 'Add two arrows, measure one, and see what the dot product tells you.');
  // Chapter 4
  v('dataframes', 'A table made of labelled columns', 'shelves-3d', 'The labelled shelves', 'See how pandas matches two columns: not by their order, but by their labels.');
  v('selecting', 'Conditions', 'which-rows', 'Which rows come back?', 'Choose a condition, tick the rows you expect, then check.');
  v('changing-columns', 'if and else for a whole column', 'price-per-litre', 'Price per litre', 'Change the discount for large packs and watch which one becomes the best buy.');
  v('groups', 'Sort onto tables, count each table, put it together', 'tables-3d', 'Sorting onto tables', 'Watch a table being split, summed up and put together again. Then see where the missing ones go.');
  v('groups-in-depth', 'Your own function', 'own-group', 'Compared with its own group', 'Yields of six beds. Subtract the mean of each bed and see what remains.');
  v('missing-types', 'A gap is not zero', 'adds-up', 'What does this add up to?', 'A column with a gap. Guess the result of each line before you run it in your head.');
  // Chapter 5
  v('merging', 'Side by side, by a key', 'two-shelves-3d', 'Two shelves become one', 'Join by a key, and see where rows get lost or doubled.');
  v('stacking-nearest', 'When the times don\'t quite match', 'readings-waterings', 'Match readings to waterings', 'Bed A in one week. Each point is a watering with the last temperature before it. Change the tolerance.');
  v('wide-long', 'The same numbers, two shapes', 'folding-table-3d', 'The folding table', 'Fold a wide table into a long one and back again.');
  v('dates-times', 'resample: a groupby for time', 'hourly-weekly', 'Hourly to weekly', '2,160 hours of temperature. Change the rule and see how much detail is left.');
  v('windows', 'Looking back a few rows', 'slide-window', 'Slide the window', 'Move the window along the days and see how each value comes about.');
  v('text-columns', 'Dictionaries and categories', 'latin-names', 'Plant names in Latin', 'Change the pattern and see what it takes out of each name.');
  v('readable-pandas', 'A test with three rows', 'rewrite-mess', 'Rewrite the mess', 'Twelve lines from an old notebook. Below them the same thing as a chain. Change one step in the chain.');
  // Chapter 6
  v('where-time-goes', 'Measure before you repair', 'slow-line', 'Find the slow line', 'Five notebooks with their times. Click the line that is worth repairing.');
  v('load-less', 'Sacks and drawers', 'drawers-3d', 'Drawers instead of sacks', 'Ask for one column, from the sack and from the chest.');
  v('polars-duckdb', 'One question, three languages', 'three-tools', 'One task, three tools', 'The same question side by side, and what each tool is good at.');
  // Chapter 7
  v('why-missing', 'The empty pot tells you something', 'empty-pots-3d', 'The empty pots, again', 'The same bed with gaps for three different reasons. Watch the average.');
  v('filling-gaps', 'Four ways to deal with a gap', 'compare-fills', 'Compare the fills', 'Choose how to fill, and see what happens to the mean, the spread and the relation.');
  v('extreme-values', 'Four ways to live with real extremes', 'forty-kilo', 'The 40 kg tomato', 'Change the way of treating the wild values and see what happens to the line.');
  v('measurement-error', 'Noise makes a relation look weaker', 'noise-slope', 'Turn up the noise', 'Add errors to the hours of sun and to the harvest, and watch the line.');
  // Chapter 8
  v('figures-axes', 'A frame and a picture', 'picture-frame-3d', 'The picture frame', 'Hang the parts of a chart into the frame, one after the other.');
  v('everyday-charts', 'Time on the x axis', 'six-charts', 'Six charts', 'Choose a kind of chart and see how well it answers the question.');
  v('seeing-distributions', 'The mean hides the shape', 'five-pictures', 'Same data, five pictures', 'Choose a shape and compare what each kind of chart shows, and what it hides.');
  v('many-small-charts', 'Shared scales, or not?', 'panel-per-bed', 'One panel per bed', 'Humidity against temperature. Change which column gets the panels and which the colour.');
  v('showing-doubt', 'The same little line, three meanings', 'bar-meaning', 'What does the bar mean?', 'Change the number of plants and the kind of line. One of the three never gets shorter.');
  v('exploring', 'Too good to be true', 'first-hour', 'The first hour', 'Look at each column against the target. Change the name of the column.');
  v('report-charts', 'Size and export', 'draft-final', 'From draft to final', 'Switch the five steps on and off, one after the other.');
  // Chapter 9
  v('long-run', 'What does "70% germinate" mean?', 'seed-drop-3d', 'The seed drop', 'Sow 10, 100 and 1,000 seeds, and watch the share settle down.');
  v('combining', 'Not, and, or', 'overlapping-beds', 'Overlapping beds', 'Two events share a field of 100 squares. Move them and read off "and" and "or".');
  v('given-that', 'A smaller group', 'path-gates-3d', 'Gates in the path', '100 visitors come through two gates. At each gate, the group you divide by gets smaller.');
  v('bayes', 'The test is positive. Is the plant ill?', 'disease-test', 'The plant disease test', '1,000 ferns, one dot each. Change how common the disease is and how good the test is.');
  v('random-variables', 'A number that chance decides', 'fair-dip', 'Is the lucky dip fair?', 'Change the prizes, the chances and the price, and see what 5,000 players take home.');
  v('hard-questions', 'When no formula is in sight', 'overbooked', 'The overbooked workshop', 'Change the costs and the share of those who don\'t come. Where does the best number move?');
  // Chapter 10
  v('binomial', 'One seed, one hundred seeds', 'trays-hundred-3d', 'Trays of a hundred', 'Every tray has the same seeds. Stack the trays by how many plants came up.');
  v('poisson', 'How many come in an hour?', 'orders-per-hour', 'Orders per hour', 'Set the rate. Then let customers come in groups, and see what happens to the spread.');
  v('normal', 'Why it is everywhere', 'falling-balls-3d', 'The falling balls', 'Let balls fall through the pegs and see the shape that builds up at the bottom.');
  v('waiting', 'Multiplied influences', 'move-average', 'Move the average', 'Drag a few customers to the far right. Watch the mean run off and the median stay.');
  v('does-it-fit', 'Put the data beside the model', 'five-suspects', 'Five suspects', 'Which dataset hides behind each picture? Look at the plot first, then at the histogram.');
  v('clt', 'The most useful theorem of statistics', 'average-anything', 'Average anything', 'Choose an ugly distribution and a sample size, and look at the averages of 2,000 samples.');
  // Chapter 11
  v('estimate-spread', 'You only see one sample', 'hundred-gardeners-3d', 'A hundred gardeners sampling', 'Each gardener measures different plants. Look at where their averages land.');
  v('bootstrap', 'What if there is no formula?', 'draw-again', 'Draw it again', 'Twelve plants. Draw them again and again, and see the medians pile up.');
  v('confidence-intervals', 'What the 95% are about', 'count-misses', 'Count the misses', '100 samples, 100 intervals. The ones that miss the truth are marked. Change the size and the kind of data.');
  v('likelihood', 'Which world fits my data?', 'climb-hill', 'Climb the hill', 'Move the parameter and watch how well it explains the data.');
  v('bias-variance', 'Two ways to miss', 'four-targets-3d', 'Four targets', 'Four ways of estimating the same value. Which one would you like to have?');
  v('sample-design', 'Weights put it right', 'weigh-survey', 'Weigh the survey', 'What if we were wrong about the shares of the age groups? Move them, and see how the result moves.');
  // Chapter 12
  v('shuffling', 'The red-blue lamp', 'swapped-labels-3d', 'Swapped plant labels', 'Shuffle the labels and see how large the difference gets by chance.');
  v('p-value', 'Five things it is not', 'p-true-false', 'True or false?', 'Eight sentences from real meetings. Which are right?');
  v('two-errors', 'The smoke detector', 'move-line', 'Move the line', 'Two worlds: without and with an effect. Move the limit, the effect and the number of plants.');
  v('comparing-averages', 'Pairs: take away what you know', 'two-feeds', 'Two feeds', 'The same numbers, analysed in two ways. Change `paired` and look at p.');
  v('shares-counts', 'The difference with an interval', 'which-sprouts', 'Which seed sprouts?', 'Look at all three seeds. For which one does soaking help?');
  v('many-groups', 'And where is the difference?', 'six-soils', 'Six soils', 'Compare all pairs with and without the correction, and count what is left.');
  v('assumptions-fail', 'Which assumption is the important one?', 'break-the-test', 'Break the test', 'There is no effect at all. Which violated assumption makes the test cry wolf?');
  v('many-tests', 'Jelly beans', 'lucky-colour', 'Find a lucky colour', 'Ten properties of a shop day, none of them has any influence. Search until you find something.');
  v('big-enough', 'Significant isn\'t important', 'significant-useless', 'Significant but useless', 'Change the effect and the number of visitors. When do p and usefulness disagree?');
  // Chapter 13
  v('belief', 'The other way of asking', 'scale-learns-3d', 'The scale that learns', 'Five possible truths, each with a weight. Every seed shifts the weights.');
  v('beta-prior', 'Updating means adding', 'drag-prior', 'Drag the prior', 'Choose what you believe and how firmly. Then let customers come.');
  v('reading-posterior', 'Costs decide', 'ask-directly', 'Ask it directly', 'Ask the posterior your own question. Change the data, the limit and the prior.');
  v('choosing-priors', '"But that is subjective!"', 'three-experts', 'Three experts', 'A sceptic, an enthusiast and a know-nothing see the same data. When do they agree?');
  v('borrowing', 'The best and the worst are always small', 'lucky-pot-3d', 'The lucky pot, solved', 'Raw shares, and shares pulled towards the common middle.');
  v('sampling-posterior', 'The wandering gardener', 'wandering-gardener', 'The wandering gardener', 'Change the length of the steps. Too short and too long are both bad.');
  // Chapter 14
  v('why-randomise', 'The gardener who means well', 'which-bed-3d', 'Which bed gets which feed?', 'Twelve plants with a hidden weakness. Let Juno choose, then let the dice choose.');
  v('unit', 'The unit', 'choose-unit', 'Choose the unit', 'Six trials. For what do you toss the coin?');
  v('metric', 'One number decides', 'pick-three', 'Pick three', 'For each test: a main metric, a guardrail and what you had better leave out.');
  v('sample-size', 'Four numbers, one equation', 'sample-dial', 'The sample size dial', 'Turn the effect, the starting rate and the traffic. How many weeks does it take?');
  v('blocks', 'Chance is good, order is better', 'sunny-shady-3d', 'Sunny side, shady side', 'The same 16 plants, with lots over everything, and with lots within each block.');
  v('factorial', 'And you see what goes together', 'water-and-light', 'Water and light', 'Turn the four numbers. When do the lines stop being parallel?');
  v('plan', 'Why write anything down?', 'write-plan', 'Write the plan', 'Fill in the plan for the free-delivery test, one decision at a time.');
  v('people', 'Plants don\'t mind', 'five-requests', 'Five requests', 'Five colleagues, five test ideas. Run it, change it or refuse it?');
  // Chapter 15
  v('how-it-runs', 'The journey of a visitor', 'fork-3d', 'The fork in the path', 'Bees fly to two flower beds. Follow them, then break the signpost.');
  v('checks', 'Check first, then be happy', 'split-check', '50.7 to 49.3', 'When does a crooked split become suspicious? Change the numbers.');
  v('ship-it', 'Five pictures, five decisions', 'ship-it', 'Ship it?', 'Change the numbers and watch the interval and the decision.');
  v('peeking', '"It\'s already significant!"', 'stop-when', 'Stop when you like', 'A test without any effect. Look as often as you like, and see how many wrong winners you crown.');
  v('ratios', 'Two metrics that cause trouble', 'spend-per-visitor', 'Spend per visitor', 'One big buyer lands in one of the groups. What does it do to the result?');
  v('cuped', 'What you already know about them', 'shrink-interval', 'Shrink the interval', 'Turn the correlation between before and during. How many visitors do you save?');
  v('segments', 'The question that always comes', 'slices', 'A trap in every slice', 'No effect anywhere. How many "winners" do you find among the slices?');
  v('spillover', 'When the neighbour gets wet too', 'downhill-3d', 'Water runs downhill', 'Two beds on a slope. What you pour on the upper one arrives at the lower one.');
  v('novelty', 'The first week lies', 'week-one', 'Week one, week eight', 'Four changes. How does the effect develop, and what would you have decided when?');
  v('bandits', 'Learn and earn at the same time', 'five-cans', 'Five watering cans', 'Five ads, one of them is the best. Three strategies hand out the visitors.');
  // Chapter 16
  v('least-squares', 'A line through a cloud', 'springs-3d', 'Springs on the line', 'Each plant pulls at the line with a spring. Where does it come to rest?');
  v('several-causes', 'The wrong sign', 'tilting-plane-3d', 'The tilting plane', 'With two causes, the line becomes a plane. Look at it from the side, and then along one edge.');
  v('categories', 'Is the variety important at all?', 'shops-as-numbers', 'Shops as numbers', 'See which columns the model really gets. Change the base and the formula.');
  v('curves', '"Linear" doesn\'t mean straight', 'bend-line', 'Bend the line', 'Four clouds of points. Which transformation makes the residuals harmless?');
  v('interactions', 'Feed only works in the sun', 'feed-in-sun', 'Feed works only in sun', 'The same plants, seen by a model without and with an interaction.');
  v('how-sure', 'Reading the table', 'read-table', 'Read the table', 'The table that statsmodels prints. Which numbers do you really need?');
  v('checking-fit', 'The residuals talk', 'residual-detective', 'Residual detective', 'Six models, six pictures of residuals. What is wrong?');
  v('two-uses', 'Same code, different question', 'which-question', 'Which question is it?', 'Eight requests. Explain or predict, and what follows from it?');
  // Chapter 17
  v('yes-or-no', 'When a line leaves the building', 'bending-path-3d', 'The bending path', 'Seeds on two floors: sprouted or not. Watch what happens to the line.');
  v('odds', 'The most common mistake', 'say-in-people', 'Say it in people', 'One and the same odds ratio, with different starting points. How many of 100 people is that?');
  v('groups-in-groups', '384 plants, but how many experiments?', 'trays-in-trays-3d', 'Trays within trays', 'Where does the scatter come from? Look at the plants, then the beds, then the gardens.');
  v('time-until', 'The question with unfinished answers', 'still-here', 'Who is still here?', 'Fourteen subscribers. Move today\'s date and compare three ways of calculating.');
  v('beyond-average', 'The average helps nobody who is waiting', 'choose-quantile', 'Choose the quantile', 'Move the line up and down through the cloud. Which promise do you want to make?');
  v('beyond-average', 'When is it worth it?', 'which-outcome', 'Which regression is it?', 'Nine questions. Which model fits the outcome?');
  // Chapter 18
  v('road-not-taken', 'One plant, two gardens', 'two-worlds-3d', 'Two gardens, one plant', 'Here we can visit both worlds for once.');
  v('diagrams', 'Arrows instead of arguments', 'draw-the-arrows', 'Draw the arrows', 'Four short stories, three boxes each. Which arrows belong there?');
  v('what-to-adjust', 'Open and closed paths', 'open-and-close', 'Open and close the paths', 'Four diagrams. Choose what goes into the model, and watch the estimate.');
  v('matching', 'Find a twin', 'finding-twins-3d', 'Finding twins', 'Card holders at the front, all the others at the back. Who fits whom?');
  v('just-above', 'A line that somebody has drawn', 'free-delivery-line-3d', 'The free-delivery line', 'Customers in a row by their points. Look closely at the line.');
  v('synthetic-control', 'One shop, no twin', 'mix-the-shops', 'Mix the other shops', 'Turn the three weights until the mixture follows the black line before the café.');
  // Chapter 19
  v('frame-it', 'No prediction without an action', 'frame-the-problem', 'Frame the problem', 'Six requests from the shops. Pick the question that a model can answer and somebody can use.');
  v('unseen', 'Learning by heart isn\'t knowing', 'locked-shed-3d', 'The locked shed', 'Some of the plants go into the shed at the beginning. Why does it stay locked?');
  v('fit-balance', 'Two ways to be wrong', 'wiggle-dial', 'Turn the wiggle dial', 'Twenty-five plants and a curve. How flexible should it be?');
  v('cross-validation', 'One split is a matter of luck', 'turning-beds-3d', 'The turning beds', 'Five beds. One rests, four are worked. Then it turns.');
  v('leakage', 'Too good to be true', 'find-the-leak', 'Find the leak', 'Eight tables and splits. Is it clean, or does it leak, and where?');
  // Chapter 20
  v('numbers', 'What a model sees', 'feature-workbench', 'Before and after', 'Four relations and five transformations. Which column makes a straight line out of it?');
  v('select-features', 'Why not simply all of them?', 'drop-one', 'Drop one', 'A model with six columns. Take them out one by one, and watch the error on new data.');
  // Chapter 21
  v('ridge-lasso', 'When a line runs wild', 'tighten-the-leash', 'Tighten the leash', 'Twelve columns, only three of them matter. Find the right length for both kinds of leash.');
  v('neighbours', 'Ask those who are similar', 'closest-plants-3d', 'Ask the closest plants', 'A new plant between all the others. Whom does it ask?');
  v('trees', 'Yes-or-no questions', 'grow-a-tree-3d', 'Grow a decision tree', 'Twelve plants go down a path. At each fork there is a question.');
  v('forests', 'The wisdom of many trees', 'through-the-forest-3d', 'Walk through the forest', 'Five trees, five opinions, one mean.');
  v('boosting', 'One after the other instead of side by side', 'add-one-tree', 'Add one more tree', 'A curve, a mean, and small trees. How many are good, and when is it too much?');
  // Chapter 22
  v('four-outcomes', 'Two ways to be right, two ways to be wrong', 'four-baskets-3d', 'Four baskets', 'Twenty seedlings, one camera. Which plant goes into which basket?');
  v('precision-recall', 'The threshold connects them', 'move-the-threshold', 'Move the threshold', 'Two hills of scores and one line between them.');
  v('roc-curves', 'All thresholds at once', 'draw-the-curve', 'Draw the curve', 'Each threshold is a point. What changes when the event becomes rare?');
  // Chapter 23
  v('where-it-fails', 'One number hides everything', 'sort-the-mistakes', 'Sort the mistakes', '900 deliveries and a model that is right on average. Who gets the bad predictions?');
  v('response', 'Why does **this** customer get 34%?', 'share-the-harvest-3d', 'Sharing the harvest', 'Sun, feed and water bring 6 kg more, together. Who gets how much of the credit?');
  v('not-cause', 'A thermometer doesn\'t make a fever', 'pull-the-lever', 'Pull the lever', 'The model promises something for each lever. What really happens?');
  v('fairness', 'The same model, different mistakes', 'all-three', 'You can\'t have all three', 'Two groups, two thresholds, three ideas of fairness.');
  // Chapter 24
  v('similar', 'Similar means: a small distance', 'measure-two-customers', 'Measure two customers', 'Who is most like Mia? It depends on how you measure.');
  v('kmeans', 'Two steps, again and again', 'garden-stakes-3d', 'Moving the garden stakes', 'Eighteen plants, three stakes. Where will they end up?');
  v('other-clusters', 'Three ideas of a group', 'three-shapes', 'Three shapes, three methods', 'Which method sees what your eyes see?');
  v('pca', 'A good shadow', 'shadow-3d', 'The shadow on the wall', 'Turn the cloud of plants. When does the shadow show the most?');
  v('maps', 'Neighbours should stay neighbours', 'misleading-map', 'The misleading map', 'On the left the truth, on the right the map. What does it get right?');
  // Chapter 25
  v('echo', 'Two worlds without a pattern', 'real-or-walk', 'Real pattern or walk?', 'Six curves. Which ones could you forecast?');
  v('smoothing', 'Three layers', 'three-layers-3d', 'Three layers, moving', 'Level, trend and season, stacked like boxes.');
  v('rolling-tests', 'Not one test, but many', 'walk-forward', 'Walk forward', 'Move today through the year, and see which tests are honest.');
  // Chapter 26
  v('words-to-columns', 'A model can\'t read', 'words-into-pots-3d', 'Words into pots', 'Each word gets its pot. Then the rare ones get more weight.');
  v('human-labels', 'A good instruction', 'do-you-agree', 'Do you agree?', 'Label eight reviews. Then compare with two colleagues.');
  // Chapter 27

  // Chapter 28
  v('request-to-project', 'Nobody brings you a finished question', 'first-meeting', 'The first meeting', 'Rosa wants AI. Find out what Rosa needs.');
  v('handover', '"Works on my laptop" isn\'t a delivery', 'garden-wall-3d', 'Over the garden wall', 'What happens to a model that is thrown over, and to one that is handed over.');
  v('explaining-doubt', 'What doesn\'t fit into the interval', 'rewrite-summary', 'Rewrite the summary', 'Five sentences from real reports. Choose the better version.');
  v('ai-colleague', 'The code runs. And the method?', 'wrong-method', 'Spot the wrong method', 'An assistant has analysed the data. Find every line that is wrong.');
  v('hard-choices', 'Harm without bad intentions', 'five-hard-choices', 'Five hard choices', 'No calculation helps here. What do you do?');
  // Chapter 29
  v('capstone-delivery', 'What a good solution shows', 'who-pays-delivery', 'Who pays for free delivery?', 'Of 1,000 visitors, 80 would order anyway. They get the gift, too.');
  v('capstone-card', 'The assumption behind everything', 'credit-of-movers', 'Whose credit is it?', 'Change the hidden growth, and watch the calculation go wrong.');
  v('capstone-churn', 'The value of a call', 'whom-to-call', 'How many calls?', '1,000 subscribers, sorted by risk. When does the next call stop being worth it?');
  v('capstone-orders', 'What is one more piece worth?', 'one-more-piece', 'One more piece', 'Each bar is one piece: green ones earn money, red ones lose it.');
  v('capstone-reviews', 'The envelope', 'read-ten-first', 'Read first', 'Five reviews. What is the target, exactly?');
  // Chapter 30
  v('statistics-questions', 'What they want to hear', 'ds-answer-deck', 'Twenty questions', 'Say your answer aloud, then compare.');
  v('experiment-cases', 'The case interview', 'ds-interview-room', 'The interview room', 'Three cases. Choose what you say next.');
  v('modelling-takehome', 'The take-home task', 'be-the-interviewer', 'You are the interviewer', 'Three candidates, the same task. Whom do you invite?');
  v('portfolio', 'Three good ones are better than twenty', 'good-project', 'One good project', 'What a reader looks for, and in which order.');
  v('review-final', 'The whole course in fifteen sentences', 'ds-gap-finder', 'The gap finder', 'Rate yourself honestly, and get a list with links.');
})();
