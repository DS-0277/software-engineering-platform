/* Tools inside the lessons of chapter 2 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('same-garden', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(2026)
x, y = rng.uniform(0, 10, 80), rng.uniform(0, 4, 80)
size = rng.gamma(4, 30, 80)

fig, ax = plt.subplots(figsize=(6.6, 2.9))
ax.scatter(x, y, s=size, c=rng.integers(0, 5, 80), cmap="Set2", alpha=0.85)
ax.set(xticks=[], yticks=[], title="A flower bed from seed 2026")`]
  });
})();
