/* Tools inside the lessons of chapter 1 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('tour-notebook', {
    kind: 'nb',
    cells: [`2 + 3`, `import pandas as pd

trial = pd.read_csv("data/light_trial.csv")
trial.head()`, `trial.plot.scatter(x="start_cm", y="height_cm", title="48 seedlings, before and after")`]
  });
})();
