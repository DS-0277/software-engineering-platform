/* Tools inside the lessons of chapter 13 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('ask-directly', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(1)

A, nA = 30, 400             # buyers and visitors of version A
B, nB = 42, 400             # and of version B
a, b = 1, 1                 # prior Beta(a, b) for both
limit = 0.01                # "better by at least ..."

pa, pb = rng.beta(a + A, b + nA - A, 60_000), rng.beta(a + B, b + nB - B, 60_000)
fig, ax = plt.subplots(1, 2, figsize=(7.4, 2.8))
ax[0].hist(pa, 60, alpha=0.6, label="A"); ax[0].hist(pb, 60, alpha=0.6, label="B"); ax[0].legend(); ax[0].set_yticks([]); ax[0].set_title("rates")
d = pb - pa
n, e, p = ax[1].hist(d, 60); ax[1].axvline(limit, color="C1"); ax[1].set_yticks([])
ax[1].set_title(f"P(B > A) = {(d > 0).mean():.0%}, P(over {limit:.0%} more) = {(d > limit).mean():.0%}", fontsize=10);`]
  });

  DESK.lab('wandering-gardener', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(4)

step, start = 0.15, 0.05            # try step = 0.01 and step = 3

def log_post(r): return stats.beta.logpdf(r, 16, 8) if 0 < r < 1 else -np.inf
here, path, moved = start, [], 0
for _ in range(1500):
    there = here + rng.normal(0, step)
    if np.log(rng.random()) < log_post(there) - log_post(here): here = there; moved += 1
    path.append(here)
fig, ax = plt.subplots(1, 2, figsize=(7.4, 2.8), width_ratios=[2, 1])
ax[0].plot(path, linewidth=0.8); ax[0].set_ylim(0, 1); ax[0].set_title(f"the path: {moved / 1500:.0%} of the steps accepted")
x = np.linspace(0, 1, 200); ax[1].hist(path[300:], 30, density=True, alpha=0.5); ax[1].plot(x, stats.beta.pdf(x, 16, 8)); ax[1].set_xlim(0, 1); ax[1].set_yticks([]);`]
  });
})();
