/* Tools inside the lessons of chapter 9 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('fair-dip', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(1)

prize = np.array([0, 2, 5, 40])
p     = np.array([0.55, 0.30, 0.13, 0.02])      # must add up to 1
price = 3

wins = rng.choice(prize, size=(5000, 20), p=p) - price      # 5,000 people, 20 tickets each
total = wins.sum(axis=1)
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(total, bins=40)
ax.axvline(0, linewidth=1)
ax.set_xlabel("won or lost after 20 tickets, in $")
ax.set_title(f"on average {total.mean():.1f} $, but {(total > 0).mean():.0%} go home with a profit");`]
  });

  DESK.lab('overbooked', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt

no_show, turned_away, groups = 0.12, 90, False      # groups=True: friends sign up in pairs

rng = np.random.default_rng(20)
def money(n, rounds=8000):
    if groups: come = 2 * rng.binomial(n // 2, 1 - no_show, rounds) + (n % 2) * (rng.random(rounds) > no_show)
    else:      come = rng.binomial(n, 1 - no_show, rounds)
    return n * 35 - np.maximum(come - 20, 0) * turned_away

N = range(18, 30)
mean = [money(n).mean() for n in N]
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(N, mean, marker="o")
best = N[int(np.argmax(mean))]
ax.axvline(best, linestyle="--", linewidth=1)
ax.set_xlabel("sign-ups accepted"); ax.set_ylabel("mean income in $")
ax.set_title(f"best: {best} sign-ups");`]
  });
})();
