/* Tools inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('two-feeds', {
    kind: 'nb',
    text: `<p>The difference is the same in both cases. But paired, the noise of the soil is gone, and the interval is only a fifth as wide.</p>`,
    cells: [`import pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
w = pd.read_csv("data/feeds.csv").pivot(index="plot", columns="feed", values="yield_kg")

paired = False

fig, ax = plt.subplots(figsize=(6, 3.2))
if paired:
    r = stats.ttest_rel(w["B"], w["A"])
    for _, (a, b) in w.iterrows(): ax.plot([0, 1], [a, b], marker="o", color="C2" if b > a else "C1")
else:
    r = stats.ttest_ind(w["B"], w["A"], equal_var=False)
    ax.plot([0] * 14, w["A"], "o", alpha=0.6); ax.plot([1] * 14, w["B"], "o", alpha=0.6)
ci = r.confidence_interval()
ax.set_xticks([0, 1], ["feed A", "feed B"]); ax.set_xlim(-0.4, 1.4); ax.set_ylabel("kg")
ax.set_title(f"B - A = {(w['B'] - w['A']).mean():.2f} kg ({ci.low:.2f} to {ci.high:.2f}), p = {r.pvalue:.3f}");`]
  });

  DESK.lab('which-sprouts', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt
from statsmodels.stats.proportion import confint_proportions_2indep, proportions_ztest
g = pd.read_csv("data/germination.csv").groupby(["seed", "treatment"])[["sown", "sprouted"]].sum()

trays = 6                    # what if there had been more trays with the same shares? try 3, 12, 30

fig, ax = plt.subplots(figsize=(6.4, 2.8))
for i, seed in enumerate(["Basil", "Tomato", "Lavender"]):
    k = g.loc[seed, "sprouted"] * trays / 6; n = g.loc[seed, "sown"] * trays / 6
    lo, hi = confint_proportions_2indep(k["soaked"], n["soaked"], k["dry"], n["dry"], compare="diff")
    p = proportions_ztest(k[["soaked", "dry"]], n[["soaked", "dry"]])[1]
    ax.plot([100 * lo, 100 * hi], [i, i], linewidth=5, alpha=0.5)
    ax.plot(100 * (k["soaked"] / n["soaked"] - k["dry"] / n["dry"]), i, "o", color="C1")
    ax.text(100 * hi + 1, i, f"p = {p:.3f}", va="center")
ax.axvline(0, linewidth=1); ax.set_yticks([0, 1, 2], ["Basil", "Tomato", "Lavender"]); ax.set_xlim(-32, 38)
ax.set_xlabel("soaked minus dry, in points");`]
  });

  DESK.lab('six-soils', {
    kind: 'nb',
    cells: [`import itertools, pandas as pd
import matplotlib.pyplot as plt
from scipy import stats
s = pd.read_csv("data/soils.csv")

corrected = False

names = sorted(s["soil"].unique()); G = [s.loc[s["soil"] == n, "yield_g"] for n in names]
tk = stats.tukey_hsd(*G); T = tk.confidence_interval()
fig, ax = plt.subplots(figsize=(6.8, 4.2)); k = found = 0
for i, j in itertools.combinations(range(6), 2):
    if corrected: lo, hi = T.low[i, j], T.high[i, j]
    else:
        c = stats.ttest_ind(G[i], G[j], equal_var=False).confidence_interval(); lo, hi = c.low, c.high
    hit = lo > 0 or hi < 0; found += hit
    ax.plot([lo, hi], [k, k], linewidth=4, color="C1" if hit else "C0", alpha=0.75)
    ax.text(-255, k, f"{names[i]} - {names[j]}", va="center", fontsize=8); k += 1
ax.axvline(0, linewidth=1); ax.set_xlim(-260, 160); ax.set_yticks([]); ax.set_xlabel("difference in g, 95% interval")
ax.set_title(f"{found} of 15 pairs without zero ({'Tukey' if corrected else 'each on its own'})");`]
  });

  DESK.lab('significant-useless', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

effect, n, matters = 0.05, 200_000, 0.50        # effect in $, visitors per group, from when on it is worth it

rng = np.random.default_rng(1); sd = 9
d = effect + rng.normal(0, sd * np.sqrt(2 / n)); half = 1.96 * sd * np.sqrt(2 / n)
p = 2 * stats.norm.sf(abs(d) / (half / 1.96))
fig, ax = plt.subplots(figsize=(6.4, 2))
ax.axvspan(-matters, matters, alpha=0.2, color="C3")
ax.plot([d - half, d + half], [0, 0], linewidth=6); ax.plot(d, 0, "o", color="C1", markersize=10)
ax.axvline(0, linewidth=1); ax.set_yticks([]); ax.set_xlim(-2, 2); ax.set_xlabel("$ per customer (shaded: too small to matter)")
ax.set_title(f"p = {p:.4f}: " + ("significant" if p < 0.05 else "not significant") + (", but useless" if abs(d) + half < matters else ""));`]
  });
})();
