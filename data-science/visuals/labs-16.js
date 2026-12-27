/* Tools inside the lessons of chapter 16 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('shops-as-numbers', {
    kind: 'nb',
    data: ['orders', 'shops', 'order_lines', 'products'],
    cells: [`import pandas as pd
import statsmodels.formula.api as smf
from patsy import dmatrix

base = "Harbour Street"                       # try "Online"
o = pd.read_csv("data/orders.csv").merge(pd.read_csv("data/shops.csv"), on="shop_id")
l = pd.read_csv("data/order_lines.csv").merge(pd.read_csv("data/products.csv"), on="product_id")
o["value"] = o["order_id"].map((l["quantity"] * l["unit_price"]).groupby(l["order_id"]).sum())

f = f"C(shop, Treatment('{base}'))"
X = dmatrix(f, o, return_type="dataframe"); X.columns = [c.split("T.")[-1].strip("]") for c in X.columns]
print(pd.concat([o["shop"], X.astype(int)], axis=1).drop_duplicates("shop").to_string(index=False))
m = smf.ols("value ~ " + f, o).fit()
print({c: round(v, 2) for c, v in zip(X.columns, m.params)})`]
  });

  DESK.lab('feed-in-sun', {
    kind: 'nb',
    data: ['tomatoes'],
    cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")

formula = "yield_kg ~ sun_hours * feed_g"       # try "yield_kg ~ sun_hours + feed_g"

m = smf.ols(formula, t).fit()
fig, ax = plt.subplots(figsize=(6.2, 3.2))
ax.scatter(t["sun_hours"], t["yield_kg"], c=t["feed_g"], cmap="viridis", alpha=0.6)
x = np.linspace(3, 10, 50)
for feed, c in [(0, "#440154"), (30, "#c9a800")]:
    ax.plot(x, m.predict(pd.DataFrame({"sun_hours": x, "feed_g": feed})), color=c, linewidth=3, label=f"{feed} g feed")
ax.legend(); ax.set_xlabel("sun hours"); ax.set_ylabel("kg")
at = lambda s, f: m.predict(pd.DataFrame({"sun_hours": [s], "feed_g": [f]})).iloc[0]
print("30 g feed bring:", {f"{s} h sun": round(at(s, 30) - at(s, 0), 2) for s in (4, 6, 8, 10)})`]
  });

  DESK.lab('read-table', {
    kind: 'nb',
    text: `<div class="tbl"><table><tr><th>Column</th><th>Meaning</th></tr><tr><td><b>coef</b></td><td>the estimated difference per unit</td></tr><tr><td><b>std err</b></td><td>how much this number would vary from sample to sample</td></tr><tr><td><b>t</b></td><td>coef ÷ std err</td></tr><tr><td>**P>\\</td><td>t\\</td><td>**</td><td>how strange such a t would be if the truth were 0</td></tr><tr><td><b>[0.025 0.975]</b></td><td>the 95% interval: read this first</td></tr></table></div>`,
    data: ['tomatoes'],
    cells: [`import pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/tomatoes.csv")
m = smf.ols("yield_kg ~ sun_hours + feed_g + water_l + variety", t).fit()
print(m.summary().tables[0])
print(m.summary().tables[1])`]
  });
})();
