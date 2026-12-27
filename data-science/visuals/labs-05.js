/* Tools inside the lessons of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('readings-waterings', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt

w = pd.read_csv("data/waterings.csv", parse_dates=["time"])
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})
start, end = "2026-05-04", "2026-05-18"
w = w[(w["bed"] == "A") & w["time"].between(start, end)]
s = s[(s["bed"] == "A") & s["time"].between(start, end)].dropna()
every = s.iloc[::7]                      # only one reading every 7 hours

m = pd.merge_asof(w, every, on="time", tolerance=pd.Timedelta("3h"))      # try "1h" and "8h"

plt.plot(s["time"], s["temp_c"], alpha=0.35)
plt.plot(every["time"], every["temp_c"], ".", label="readings")
plt.plot(m["time"], m["temp_c"], "o", markersize=9, label="waterings with a partner")
plt.title(f"{m['temp_c'].notna().sum()} of {len(m)} waterings found a reading")
plt.xticks(rotation=30); plt.legend();`]
  });

  DESK.lab('hourly-weekly', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt

s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})
a = s[s["bed"] == "A"].set_index("time")["temp_c"]

rule = "D"                # try "6h", "W", "MS"
calm = a.resample(rule).mean()

plt.plot(a.index, a, alpha=0.25)
plt.plot(calm.index, calm, marker=".")
plt.title(f"{len(a):,} hours become {len(calm)} points")
plt.ylabel("°C");`]
  });

  DESK.lab('latin-names', {
    kind: 'nb',
    cells: [`import pandas as pd
g = pd.read_csv("data/plant_names.csv")
name = g["name"].str.strip()

pattern = r"^(\\w+)"              # try r"'(.+)'"  or  r"^\\w+ ([a-z]+)"  or  r"(.+)$"

found = name.str.extract(pattern)[0]
print(found.notna().sum(), "of", len(name), "names fit")
pd.DataFrame({"name": name, "taken out": found}).head(9)`]
  });

  DESK.lab('rewrite-mess', {
    kind: 'nb',
    cells: [`import pandas as pd
df = pd.read_csv("data/customers.csv")
df2 = df[df["channel"] != "Walk-in"]
df3 = df2.copy()
df3["year"] = pd.to_datetime(df3["joined"]).dt.year
df4 = df3.groupby(["year", "channel"]).size()
df5 = df4.reset_index()
df5.columns = ["year", "channel", "n"]
df_final = df5.pivot(index="channel", columns="year", values="n")`, `tidy = (
    pd.read_csv("data/customers.csv")
    .query("channel != 'Walk-in'")
    .assign(year=lambda d: pd.to_datetime(d["joined"]).dt.year)
    .pivot_table(index="channel", columns="year", values="customer_id", aggfunc="count")
)
print("the same:", (tidy == df_final).all().all())
tidy`]
  });
})();
