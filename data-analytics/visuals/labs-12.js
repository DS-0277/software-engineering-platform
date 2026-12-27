/* Tools inside the lessons of chapter 12 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('bikes-one-column', {
    kind: 'chart',
    text: `<p>Build a histogram of <code>minutes</code> with at least 30 bars. Then keep only the station with the strange rides: use the filter for <code>station</code> and look at each one in turn.</p>`,
    data: function () { return CASES.bikes(); }, chart: { type: 'column', x: 'station', agg: 'count' }, show: ['type', 'x', 'y', 'agg', 'color', 'bins', 'filter', 'title'], types: ['column', 'bar', 'hist', 'line'], filterBy: ['station', 'rider'],
    goals: [
      { t: 'A histogram of the minutes with at least 30 bars', f: function (s, h) { return (h.c.type === 'hist' && h.c.x === 'minutes' && h.c.bins >= 30); } },
      { t: 'Only the station with the rides of 0 or 1 minutes is left', f: function (s, h) { return (h.c.type === 'hist' && h.f.station && h.f.station.join() === 'Old Bridge'); } }
    ],
    ask: [
      { q: '66 rides last 0 or 1 minutes, all from Old Bridge. What is the best guess?', options: [['The dock is broken: it gives the bike back at once, and the person tries again', 'The recording is broken, not the world. These rides must be left out when it is about ride times.'], ['The other stations don\'t count short rides', 'Possible, but the simplest explanation is a defect at one place.'], ['People there are very fast', 'In one minute one gets nowhere.']], answer: 0 }
    ],
    solution: `type hist
x minutes
bins 40
filter station in Old Bridge`
  });

  DESK.lab('bikes-heatmap', {
    kind: 'chart',
    text: `<p>Build a heatmap: <code>hour</code> across, <code>weekday</code> upwards, coloured by the number of rides.</p>`,
    data: function () { return CASES.bikes().filter(function (r) { return r.minutes > 1; }).map(function (r) { return Object.assign({}, r, { rides: 1 }); }); }, chart: { type: 'column', x: 'weekday', y: 'rides', agg: 'sum' }, show: ['type', 'x', 'y', 'agg', 'color', 'filter', 'title'], types: ['column', 'heat', 'line', 'bar'], filterBy: ['rider'],
    goals: [
      { t: 'A heatmap of hour and weekday', f: function (s, h) { return (h.c.type === 'heat' && [h.c.x, h.c.color].sort().join() === 'hour,weekday'); } },
      { t: 'Now only the guests', f: function (s, h) { return (h.c.type === 'heat' && h.f.rider && h.f.rider.join() === 'guest'); } }
    ],
    ask: [
      { q: 'What changes when only the guests are shown?', options: [['The dark morning and evening hours of the weekdays disappear, and the weekend afternoon stands out', 'One picture, two groups mixed. Now they are separate.'], ['The guests ride at night', 'There the fields are empty.'], ['Nothing', 'Look at the morning.']], answer: 0 }
    ],
    hint: 'In a heatmap, the field under <i>colour</i> makes the rows.',
    solution: `type heat
x hour
color weekday
y rides
filter rider in guest`
  });
})();
