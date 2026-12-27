/* Tools inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('forty-kilo', {
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
h = pd.read_csv("data/harvest_raw.csv").dropna()

way = "raw"        # "raw", "repaired", "capped" or "left out"
y = h["weight_kg"]
if way == "repaired": y = y.where(y < 20, y / 10)
if way == "capped":   y = y.clip(upper=y.quantile(0.97))
if way == "left out": y = y.where(y < 20)

ok = y.notna()
slope, start = np.polyfit(h["sun_hours"][ok], y[ok], 1)
x = np.array([3, 10])
plt.scatter(h["sun_hours"], y, s=18)
plt.plot(x, start + slope * x)
plt.title(f"{way}: {slope:.2f} kg more per hour of sun")
plt.ylim(0, 56 if way == "raw" else 9); plt.xlabel("hours of sun"); plt.ylabel("kg");`]
  });
})();
