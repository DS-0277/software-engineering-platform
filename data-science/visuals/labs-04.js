/* Tools inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('price-per-litre', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt

soil = pd.DataFrame({"pack": ["5 l", "10 l", "20 l", "40 l"], "litres": [5, 10, 20, 40], "price": [3.2, 5.4, 8.0, 17.5]})
discount = 0.10                 # for packs from 20 l on

soil["pays"] = soil["price"].where(soil["litres"] < 20, soil["price"] * (1 - discount))
soil = soil.assign(per_litre=pd.col("pays") / pd.col("litres"))

plt.bar(soil["pack"], soil["per_litre"])
plt.title("Best buy: " + soil.loc[soil["per_litre"].idxmin(), "pack"])
plt.ylabel("$ per litre");`]
  });

  DESK.lab('own-group', {
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt

rng = np.random.default_rng(6)
d = pd.DataFrame({"bed": np.repeat(list("ABCDEF"), 15)})
d["feed"] = rng.integers(0, 2, len(d))
d["yield"] = np.repeat([3, 5, 9, 4, 7, 6], 15) + 0.8 * d["feed"] + rng.normal(0, 0.5, len(d))

own = d["yield"] - d.groupby("bed")["yield"].transform("mean")      # try: own = d["yield"]

for f, name in [(0, "without feed"), (1, "with feed")]:
    plt.scatter(d.index[d["feed"] == f], own[d["feed"] == f], label=name)
plt.legend()
plt.title("Difference from the mean of its own bed");`]
  });
})();
