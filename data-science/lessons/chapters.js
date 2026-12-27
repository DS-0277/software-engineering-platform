/*
 * The course's table of contents. Each chapter lists its lessons by id, in order.
 */
window.CHAPTERS = [
  {
    id: 'scientist',
    title: 'What a data scientist does',
    summary: 'Four kinds of work, the path from a question to a decision, and your first study in Python.',
    lessons: ['four-kinds', 'project-loop', 'no-model-needed', 'trial-garden', 'first-study']
  },
  {
    id: 'notebook',
    title: 'Working in a notebook',
    summary: 'Cells and memory, the Python you need, long error messages, repeatable results, and a clean setup on your own computer.',
    lessons: ['cells-memory', 'python-needed', 'long-errors', 'seeds-repeat', 'packages-versions']
  },
  {
    id: 'numpy',
    title: 'NumPy',
    summary: 'Arrays, picking values, calculating without loops, axes, broadcasting, random numbers, and just enough linear algebra.',
    lessons: ['arrays', 'picking-values', 'whole-array', 'along-axis', 'broadcasting', 'random-numbers', 'linear-algebra']
  },
  {
    id: 'pandas-basics',
    title: 'pandas foundations',
    summary: 'Tables in Python: loading, selecting, calculating, grouping, and the gaps and types that quietly change an answer.',
    lessons: ['dataframes', 'reading-files', 'selecting', 'changing-columns', 'sort-count-rank', 'groups', 'groups-in-depth', 'missing-types', 'pandas-fix-it']
  },
  {
    id: 'pandas-reshaping',
    title: 'pandas: combining and reshaping',
    summary: 'Joining tables without losing or doubling rows, wide and long, dates, moving windows, text, and code that others can read.',
    lessons: ['merging', 'stacking-nearest', 'wide-long', 'dates-times', 'windows', 'text-columns', 'readable-pandas', 'reshape-fix-it']
  },
  {
    id: 'bigger-data',
    title: 'Bigger data',
    summary: 'When a notebook gets slow: measure, load less, let the database work, and know when to change the tool.',
    lessons: ['where-time-goes', 'load-less', 'sql-and-pandas', 'polars-duckdb']
  },
  {
    id: 'preparing-data',
    title: 'Preparing data for analysis',
    summary: 'Checks that hold, gaps that bend a result, fills you can defend, extreme values, and what noisy measurement does to an answer.',
    lessons: ['table-rules', 'why-missing', 'filling-gaps', 'extreme-values', 'measurement-error', 'preparing-fix-it']
  },
  {
    id: 'charts-python',
    title: 'Charts in Python',
    summary: 'Matplotlib and seaborn from the first line to a chart in a report, and how to show what you don\'t know.',
    lessons: ['figures-axes', 'everyday-charts', 'seeing-distributions', 'many-small-charts', 'showing-doubt', 'exploring', 'report-charts']
  },
  {
    id: 'probability',
    title: 'Probability',
    summary: 'Chance as something you can simulate, combine and update, before you trust any test or model.',
    lessons: ['long-run', 'combining', 'given-that', 'bayes', 'random-variables', 'hard-questions']
  },
  {
    id: 'distributions',
    title: 'Distributions',
    summary: 'The handful of shapes that chance keeps producing, where each one comes from, and how to tell which one you have.',
    lessons: ['binomial', 'poisson', 'normal', 'waiting', 'does-it-fit', 'clt']
  },
  {
    id: 'estimating',
    title: 'Estimating from a sample',
    summary: 'From a handful of plants to a statement about all of them, with an honest measure of how far off you may be.',
    lessons: ['estimate-spread', 'bootstrap', 'confidence-intervals', 'likelihood', 'bias-variance', 'sample-design']
  },
  {
    id: 'hypothesis-tests',
    title: 'Hypothesis tests',
    summary: 'Is it more than chance? Tests you understand from the inside, and the ways in which they fool people.',
    lessons: ['shuffling', 'p-value', 'two-errors', 'comparing-averages', 'shares-counts', 'many-groups', 'assumptions-fail', 'many-tests', 'big-enough', 'tests-fix-it']
  },
  {
    id: 'bayesian',
    title: 'Bayesian thinking',
    summary: 'Start with what you believe, let the data change it, and answer the questions people really ask.',
    lessons: ['belief', 'beta-prior', 'reading-posterior', 'choosing-priors', 'borrowing', 'sampling-posterior']
  },
  {
    id: 'designing',
    title: 'Designing experiments',
    summary: 'Decide before the data arrives: who gets what, what you measure, how many you need and what you will do with the answer.',
    lessons: ['why-randomise', 'unit', 'metric', 'sample-size', 'blocks', 'factorial', 'plan', 'people']
  },
  {
    id: 'ab-tests',
    title: 'Running A/B tests',
    summary: 'From the coin toss on the website to the decision, with everything that goes wrong in between.',
    lessons: ['how-it-runs', 'checks', 'ship-it', 'peeking', 'ratios', 'cuped', 'segments', 'spillover', 'novelty', 'bandits', 'ab-fix-it']
  },
  {
    id: 'linear-regression',
    title: 'Linear regression',
    summary: 'One line, one plane, many questions: what goes with what, by how much, and how sure we are.',
    lessons: ['least-squares', 'several-causes', 'categories', 'curves', 'interactions', 'how-sure', 'checking-fit', 'two-uses', 'regression-fix-it']
  },
  {
    id: 'other-outcomes',
    title: 'Regression for other outcomes',
    summary: 'Yes or no, counts, groups inside groups, time until something happens, and the slowest tenth.',
    lessons: ['yes-or-no', 'odds', 'counts', 'groups-in-groups', 'time-until', 'comparing-survival', 'beyond-average']
  },
  {
    id: 'causes',
    title: 'Causes without an experiment',
    summary: 'What you can still say about cause and effect if nobody drew lots, and how to attack your own result.',
    lessons: ['road-not-taken', 'diagrams', 'what-to-adjust', 'matching', 'before-after', 'just-above', 'push-from-outside', 'synthetic-control', 'hidden-cause', 'causes-fix-it']
  },
  {
    id: 'predicting',
    title: 'Predicting',
    summary: 'What a prediction is good for, and how to find out honestly how good it is.',
    lessons: ['frame-it', 'unseen', 'baseline', 'fit-balance', 'cross-validation', 'leakage', 'pipelines']
  },
  {
    id: 'features',
    title: 'Features',
    summary: 'Turning raw columns into something a model can learn from. This usually brings more than a cleverer model.',
    lessons: ['numbers', 'categories-features', 'dates-history', 'select-features']
  },
  {
    id: 'table-models',
    title: 'Models for tables',
    summary: 'Lines with a leash, neighbours, trees and forests: how they work, and how to compare them fairly.',
    lessons: ['ridge-lasso', 'neighbours', 'trees', 'forests', 'boosting', 'tuning', 'contest', 'models-fix-it']
  },
  {
    id: 'yes-no-models',
    title: 'Judging yes-or-no models',
    summary: 'Four outcomes, two curves, honest percentages and a threshold that comes from costs.',
    lessons: ['four-outcomes', 'precision-recall', 'roc-curves', 'calibration', 'cost-threshold', 'rare-events']
  },
  {
    id: 'trust',
    title: 'Understanding and trusting a model',
    summary: 'Where a model fails, what it relies on, whom it treats unfairly, and how it grows old.',
    lessons: ['where-it-fails', 'importance', 'response', 'not-cause', 'fairness', 'drift']
  },
  {
    id: 'patterns',
    title: 'Groups and patterns',
    summary: 'Finding structure without a target: clusters, fewer dimensions, maps and odd ones out.',
    lessons: ['similar', 'kmeans', 'other-clusters', 'real-groups', 'pca', 'maps', 'odd-one-out']
  },
  {
    id: 'forecasting',
    title: 'Forecasting',
    summary: 'Echoes, seasons, weather and stock: looking ahead, and saying how sure you are.',
    lessons: ['echo', 'smoothing', 'arima', 'outside', 'features-forecast', 'rolling-tests', 'ranges-stock', 'forecast-fix-it']
  },
  {
    id: 'text-data',
    title: 'Text as data',
    summary: 'Reviews become columns: counting words, sorting, finding themes, and labels from people and from machines.',
    lessons: ['words-to-columns', 'sorting-reviews', 'topic-models', 'human-labels', 'model-labels']
  },
  {
    id: 'r-basics',
    title: 'R basics for Python people',
    summary: 'A short visit to the other language of statistics: read it, write a little, and know when it helps.',
    lessons: ['r-first-steps', 'r-tables', 'r-statistics', 'r-reading']
  },
  {
    id: 'working-ds',
    title: 'The working data scientist',
    summary: 'From the first conversation to the handover: questions, tidy projects, tests, doubt, AI colleagues and hard choices.',
    lessons: ['request-to-project', 'rerun', 'data-tests', 'handover', 'explaining-doubt', 'ai-colleague', 'hard-choices']
  },
  {
    id: 'ds-capstones',
    title: 'Capstone projects',
    summary: 'Five complete projects: from the request, through checks and analysis, to a decision that you sign.',
    lessons: ['capstone-delivery', 'capstone-card', 'capstone-churn', 'capstone-orders', 'capstone-reviews']
  },
  {
    id: 'ds-interviews',
    title: 'Interview prep and final exam',
    summary: 'Clear short answers, tasks against the clock, experiment cases, take-home tasks, a portfolio, and 100 questions at the end.',
    lessons: ['statistics-questions', 'timed-tasks', 'experiment-cases', 'modelling-takehome', 'portfolio', 'review-final']
  }
];
