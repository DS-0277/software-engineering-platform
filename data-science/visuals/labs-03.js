/* Tools inside the lessons of chapter 3 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('convert-sensors', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt

hours = np.arange(0, 24, 0.25)
volts = np.clip(np.sin((hours - 5.5) * np.pi / 14.5), 0, None) * (hours > 5.5) * (hours < 20)

lux = 820 * volts ** 1.3 + 5        # the formula of the sensor: change it
lux[(hours > 13) & (hours < 14)] *= 0.4      # a cloud

plt.plot(hours, lux)
plt.fill_between(hours, lux, alpha=0.2)
plt.title(f"Brightest at {hours[lux.argmax()]:.1f} h, average {lux.mean():.0f}")
plt.xlabel("hour");`]
  });

  DESK.lab('thousand-scoops', {
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt

scoop = 25          # try 100 and 400
share_red = 0.30

rng = np.random.default_rng(1)
result = rng.binomial(scoop, share_red, size=1000) / scoop

plt.hist(result, bins=np.arange(0, 1.02, 0.02))
plt.axvline(share_red, color="#3a2f25")
plt.xlim(0, 0.8)
plt.title(f"1,000 scoops of {scoop}: from {result.min():.0%} to {result.max():.0%} red");`]
  });
})();
