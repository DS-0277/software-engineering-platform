/* Tools inside the lessons of chapter 15 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('split-check', {
    kind: 'nb',
    text: `<p>The limit here is stricter than usual: <b>p < 0.001</b>. You make this check for every test, and an alarm stops everything.</p>`,
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

old, new = 45_071, 43_874          # try 507 and 493, or 4,507 and 4,387

n = old + new
p = stats.chisquare([old, new]).pvalue
x = np.linspace(n / 2 - 5 * n ** 0.5 / 2, n / 2 + 5 * n ** 0.5 / 2, 300)
fig, ax = plt.subplots(figsize=(6.4, 2.6))
ax.fill_between(x / n, stats.norm.pdf(x, n / 2, n ** 0.5 / 2), alpha=0.4)
ax.axvline(old / n, color="C1"); ax.set_yticks([]); ax.set_xlabel("share of the first group if the split really is 50:50")
ax.set_title("Broken: find the cause first!" if p < 0.001 else "Fine: this is normal chance")
print(f"split {old / n:.1%} to {new / n:.1%}, p = {p:.2g}")`]
  });

  DESK.lab('ship-it', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt

old, n_old = 1000, 10_000            # buyers and visitors
new, n_new = 1120, 10_000
worth = 0.005                        # from half a point on it is worth it

a, b = old / n_old, new / n_new
d, se = b - a, np.sqrt(a * (1 - a) / n_old + b * (1 - b) / n_new)
low, high = d - 1.96 * se, d + 1.96 * se
if low > worth: text = "Ship it: certainly worth it"
elif low > 0: text = "Better, but perhaps not by much. Cheap to do? Then ship it"
elif high < 0: text = "Harmful: keep the old one"
elif high < worth: text = "At best tiny: drop it, and move on to the next idea"
else: text = "Undecided: a larger test, or a bolder change"
fig, ax = plt.subplots(figsize=(7, 1.9))
ax.errorbar(100 * d, 0, xerr=100 * 1.96 * se, fmt="o", capsize=6, linewidth=3)
ax.axvline(0, color="grey"); ax.axvline(100 * worth, color="C1", linestyle="--")
ax.set_yticks([]); ax.set_xlim(-2.5, 3.5); ax.set_xlabel("difference in points (dashed: worth having)"); ax.set_title(text, fontsize=11);`]
  });

  DESK.lab('spend-per-visitor', {
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
rng = np.random.default_rng(155)

big = 2500                  # one wholesale order in the old group (0 = none)
cap = None                  # try cap = 150: larger values are cut to 150

n = 5000
old = np.where(rng.random(n) < 0.10, rng.lognormal(3.2, 0.7, n), 0); new = np.where(rng.random(n) < 0.12, rng.lognormal(3.2, 0.7, n), 0)
old[0] = big
if cap: old, new = old.clip(max=cap), new.clip(max=cap)
d = new.mean() - old.mean(); se = np.sqrt(old.var() / n + new.var() / n)
fig, ax = plt.subplots(1, 2, figsize=(7.4, 2.6), width_ratios=[2, 1])
ax[0].hist([old[old > 0], new[new > 0]], bins=40, label=["old", "new"]); ax[0].set_yscale("log"); ax[0].legend(); ax[0].set_xlabel("spend of the buyers in $")
ax[1].errorbar(0, d, yerr=1.96 * se, fmt="o", capsize=6); ax[1].axhline(0, color="grey"); ax[1].set_xticks([]); ax[1].set_title("new − old, per visitor", fontsize=10)
print(f"difference \${d:.2f}, 95%: {d - 1.96 * se:.2f} to {d + 1.96 * se:.2f}")`]
  });

  DESK.lab('slices', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(7)         # try other numbers

slices, n = 16, 800                    # number of segments, visitors per segment and group
lift = 0.0                             # the same true effect everywhere

a, b = rng.binomial(n, 0.10, slices) / n, rng.binomial(n, 0.10 + lift, slices) / n
d, se = 100 * (b - a), 100 * np.sqrt((a * (1 - a) + b * (1 - b)) / n)
hit = np.abs(d) > 1.96 * se
fig, ax = plt.subplots(figsize=(7, 3))
ax.errorbar(range(1, slices + 1), d, yerr=1.96 * se, fmt="none", ecolor="grey"); ax.scatter(range(1, slices + 1), d, c=np.where(hit, "#a83422", "#146b66"), zorder=3)
ax.axhline(0, color="black", linewidth=1); ax.set_xlabel("segment"); ax.set_ylabel("effect in points"); ax.set_title(f"{hit.sum()} of {slices} segments look 'significant'", fontsize=11);`]
  });
})();
