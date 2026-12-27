/* Tools inside the lessons of chapter 10 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('five-suspects', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(55)
suspects = {
    "A": rng.normal(20, 4, 250),
    "B": rng.exponential(20, 250),
    "C": stats.t(2).rvs(250, random_state=rng) * 4 + 20,
    "D": rng.uniform(10, 30, 250),
    "E": np.concatenate([rng.normal(12, 2, 125), rng.normal(28, 2, 125)]),
}
which = "B"          # A, B, C, D or E

x = suspects[which]
fig, ax = plt.subplots(1, 2, figsize=(7.4, 3))
stats.probplot(x, plot=ax[0]); ax[0].set_title(f"suspect {which}: Q-Q plot")
ax[1].hist(x, bins=25); ax[1].set_title("histogram")
fig.tight_layout();`]
  });
})();
