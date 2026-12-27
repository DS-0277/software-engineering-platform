/* Tools inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('water-and-light', {
    kind: 'nb',
    text: `<p><b>Parallel lines</b>: no interaction, each factor adds its share. <b>Lines that move apart or cross</b>: it depends.</p>`,
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
rng = np.random.default_rng(146)

water, light, both = 2.0, 3.0, 4.0      # effect of water, of light, and the extra when both come together
n, noise = 10, 3.0

d = pd.DataFrame([(w, l) for w in (0, 1) for l in (0, 1) for _ in range(n)], columns=["water", "light"])
d["cm"] = 20 + water * d["water"] + light * d["light"] + both * d["water"] * d["light"] + rng.normal(0, noise, len(d))
m = d.groupby(["light", "water"])["cm"].mean().unstack()
fig, ax = plt.subplots(figsize=(5.6, 3))
for l, name in [(0, "little light"), (1, "much light")]: ax.plot(["little water", "much water"], m.loc[l], marker="o", label=name)
ax.legend(); ax.set_ylabel("height in cm")
fit = smf.ols("cm ~ water * light", d).fit()
print(pd.DataFrame({"effect": fit.params, "from": fit.conf_int()[0], "to": fit.conf_int()[1]}).round(1))`]
  });
})();
