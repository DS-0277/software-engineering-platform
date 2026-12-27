/* Tools inside the lessons of chapter 8 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('six-charts', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt
t = pd.read_csv("data/tomatoes.csv")

kind = "scatter"      # "scatter", "bar", "line", "hist", "box" or "pie"

fig, ax = plt.subplots(figsize=(6, 3.4))
by = t.groupby("variety")["yield_kg"]
if kind == "scatter": ax.scatter(t["sun_hours"], t["yield_kg"], s=14, alpha=0.6); q = "How does the sun affect the harvest?"
if kind == "bar":     by.mean().sort_values().plot.barh(ax=ax);                   q = "Which variety brings the most?"
if kind == "line":    ax.plot(t["plant"], t["yield_kg"]);                         q = "Nothing: the number of a plant is not a time"
if kind == "hist":    ax.hist(t["yield_kg"], bins=20);                            q = "How are the harvests spread?"
if kind == "box":     ax.boxplot([g for _, g in by], tick_labels=list(by.groups)); q = "Spread and middle of each variety"
if kind == "pie":     ax.pie(by.sum(), labels=list(by.groups));                   q = "Hardly anything: compare the slices"
ax.set_title(q);`]
  });

  DESK.lab('panel-per-bed', {
    kind: 'nb',
    cells: [`import pandas as pd, seaborn as sns
s = pd.read_csv("data/sensors.csv", parse_dates=["time"], na_values={"temp_c": [-999]})
s["day"] = (s["light"] > 0).map({True: "day", False: "night"})
part = s.dropna().sample(1200, random_state=1)

panels, colour = "bed", "day"           # try: panels, colour = "day", "bed"

g = sns.relplot(data=part, x="temp_c", y="humidity", col=panels, hue=colour, col_wrap=2, height=2.3, aspect=1.35, s=12, alpha=0.6)
g.set_titles("{col_name}");`]
  });

  DESK.lab('first-hour', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt
subs = pd.read_csv("data/subscribers.csv")

column = "skipped_boxes"        # try: months, channel, plan, gift, emails_opened, town

s = subs[column]
if s.dtype.kind in "if" and s.nunique() > 8: s = pd.qcut(s, 5, duplicates="drop").astype(str)
g = subs.groupby(s)["left"].agg(["mean", "size"])
fig, ax = plt.subplots(figsize=(6, 3))
b = ax.bar(g.index.astype(str), g["mean"] * 100)
ax.bar_label(b, [f"n={n}" for n in g["size"]])
ax.axhline(subs["left"].mean() * 100, linestyle="--", linewidth=1)
ax.set_ylabel("% who left"); ax.set_title(column); ax.tick_params(axis="x", rotation=20);`]
  });

  DESK.lab('draft-final', {
    kind: 'nb',
    cells: [`import pandas as pd
import matplotlib.pyplot as plt
c = pd.read_csv("data/customers.csv")["channel"].value_counts(normalize=True) * 100

message, order, quiet, labels, focus = True, True, True, True, True      # set some to False

if order: c = c.sort_values()
else:     c = c.sort_index()
fig, ax = plt.subplots(figsize=(6, 3))
colors = ["#b04a1c" if n in ("Search", "Instagram") else "#cbb58a" for n in c.index] if focus else ["C0", "C1", "C2", "C3", "C4"]
b = ax.barh(c.index, c, color=colors)
if labels: ax.bar_label(b, fmt="{:.0f}%", padding=4)
if quiet:  ax.spines[["top", "right", "bottom"]].set_visible(False); ax.set_xticks([])
ax.set_title("More than half of our customers find us through a screen" if message else "channel", loc="left");`]
  });
})();
