window.LESSONS.push({
  id: 'combining',
  title: 'Combining events',
  summary: 'And, or, not, and independence.',
  sections: [
    {
      heading: 'Not, and, or',
      html: `
<p>Three rules are enough for most cases.</p>
<div class="tbl"><table><tr><th>Question</th><th>Rule</th><th>Example</th></tr><tr><td><b>not</b> A</td><td>1 − P(A)</td><td>no sprout: 1 − 0.7 = 0.3</td></tr><tr><td>A <b>and</b> B, independent</td><td>P(A) × P(B)</td><td>both sprout: 0.7 × 0.7 = 0.49</td></tr><tr><td>A <b>or</b> B</td><td>P(A) + P(B) − P(A and B)</td><td>at least one: 0.7 + 0.7 − 0.49 = 0.91</td></tr></table></div>
<p>In the third rule you take away the overlap, because it was counted twice.</p>
`
    },
    {
      heading: '"At least one": go the other way round',
      html: `
<p>"At least one of 12 seeds comes up" has very many possible outcomes. The opposite has only one: none at all.</p>
<div class="ds-slot" data-i="0"></div>
<p>Something rare will nearly always happen if it has enough chances. This is why large systems break somewhere every day.</p>
`,
      examples: [
        { caption: 'One minus nobody', kind: 'cell', lang: 'python', code: `p_none = (1 - 0.7) ** 3
print("at least one of 3 sprouts:", round(1 - p_none, 3))

p_fail = 0.005                      # one parcel in 200 gets lost
print("at least one lost of 500: ", round(1 - (1 - p_fail) ** 500, 3))`, out: [{"k":"text","v":"at least one of 3 sprouts: 0.973\nat least one lost of 500:  0.918\n"}] }
      ]
    },
    {
      heading: 'Independent, or not?',
      html: `
<p>Two events are <b>independent</b> if one tells you nothing about the other. Only then may you multiply. Two seeds in different pots: probably yes. Two seeds from the same damp packet: no.</p>
<div class="ds-slot" data-i="0"></div>
<p>On average both are the same. But the total loss is about twenty times as frequent if all ten seeds share a packet. <b>Shared causes make bad luck come in lumps.</b> Those who multiply here underestimate disasters.</p>
`,
      examples: [
        { caption: 'Seeds that share their fate', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(5)
n = 50_000
alone = rng.random((n, 10)) < 0.7                          # every seed for itself
bad = rng.random((n, 1)) < 0.2                             # one packet in five got damp
packet = rng.random((n, 10)) < np.where(bad, 0.1, 0.85)    # all ten share the packet
print("share of sprouts:   ", alone.mean().round(3), packet.mean().round(3))
print("at most 3 of 10 up: ", (alone.sum(axis=1) <= 3).mean().round(3), (packet.sum(axis=1) <= 3).mean().round(3))`, out: [{"k":"text","v":"share of sprouts:    0.701 0.699\nat most 3 of 10 up:  0.011 0.199\n"}] }
      ],
      tip: 'Check independence in data like this: is P(A and B) about as large as P(A) × P(B)? In a table of two columns, compare the shares in the rows.'
    }
  ],
  exercises: [
    {
      id: 'combining-1',
      title: 'Are bad things independent?',
      instructions: `<p><code>d</code> holds 5,000 orders with two true/false columns: <code>late</code> and <code>damaged</code>.</p>
<ol><li><code>p_late</code>, <code>p_damaged</code>: the shares.</li><li><code>p_both</code>: the share in which <b>both</b> happened.</li><li><code>expected</code>: what <code>p_both</code> would be if they were independent.</li><li><code>p_any</code>: the share with at least one of the two problems.</li><li><code>independent</code>: <code>True</code> or <code>False</code>, by what you see.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(92); _w = _r.random(5000) < .12; d = _p.DataFrame({"late": _r.random(5000) < _n.where(_w, .55, .06), "damaged": _r.random(5000) < _n.where(_w, .25, .02)})`,
      cells: [`import pandas as pd
d.head(3)`, ``],
      goals: [
      { t: 'Both shares', py: `assert near([p_late, p_damaged], [d.late.mean(), d.damaged.mean()]), "<code>.mean()</code> of a true/false column is the share."` },
      { t: 'Both together', py: `assert near(p_both, (d.late & d.damaged).mean()), "<code>(d[\\"late\\"] & d[\\"damaged\\"]).mean()</code>"` },
      { t: 'What independence would give', py: `assert near(expected, d.late.mean() * d.damaged.mean()), "Multiply the two shares."` },
      { t: 'At least one', py: `assert near(p_any, (d.late | d.damaged).mean()), "<code>|</code>, or the rule with the overlap."` },
      { t: 'The conclusion', py: `assert independent is False or independent == False, "Compare <code>p_both</code> with <code>expected</code>."` }
    ],
      done: 'Both together happen far more often than they should. There must be a shared cause. It is one of the carriers: he drives late, and he throws the parcels.',
      hint: 'Is <code>p_both</code> near <code>expected</code>, or several times as large?',
      solution: `# %%
import pandas as pd
p_late, p_damaged = d["late"].mean(), d["damaged"].mean()
p_both = (d["late"] & d["damaged"]).mean()
expected = p_late * p_damaged
p_any = (d["late"] | d["damaged"]).mean()
independent = False
p_both, expected, p_any`
    },
    {
      id: 'combining-2',
      title: 'May you multiply?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Yes', 'No'],
      items: [
      { text: 'Two throws of a die', bucket: 'Yes', why: 'The die has no memory.' },
      { text: 'Two customers who don\'t know each other buy a fern', bucket: 'Yes', why: 'Good enough in most cases.' },
      { text: 'Two orders of the same customer', bucket: 'No', why: 'Someone who buys once is more likely to buy again.' },
      { text: 'Rain on Monday and rain on Tuesday', bucket: 'No', why: 'Weather lasts for days.' },
      { text: 'Two pumps on the same power line', bucket: 'No', why: 'If the power fails, both fail.' },
      { text: 'The germination of seeds from two different suppliers', bucket: 'Yes', why: 'No shared cause, as long as they stand in different trays.' }
    ]
    }
  ],
  quiz: [
    { q: 'P(A) = 0.5 and P(B) = 0.4, both independent. How large is P(A or B)?', options: ['0.9', '0.2', '0.7', '0.45'], answer: 2, explain: '0.5 + 0.4 − 0.2. The overlap would otherwise be counted twice.' },
    { q: 'What is the quickest way to "at least one of 50"?', options: ['Add up 50 probabilities', '1 minus the probability of none', 'Multiply 50 by the probability', 'It can\'t be calculated'], answer: 1, explain: 'The opposite is only a single case.' },
    { q: 'Why does the seller\'s sum underestimate the failure of both pumps?', options: ['It is rounded', 'The pumps have a shared cause, so multiplying isn\'t allowed', '2% is too much', 'There are three pumps'], answer: 1, explain: 'Multiplying is for independent events only.' }
  ],
  project:
  {
    id: 'combining-p',
    title: 'Two pumps',
    instructions: `<p>Water for the greenhouse comes from two pumps. Each is broken on 2% of days. "Both at once happens once in seven years", says the seller: 0.02 × 0.02.</p>
<p>But 1% of the days have a power cut, and then <b>both</b> stand still. (On the other days, each fails on its own with a probability of 0.0101. Together that makes 2%.)</p>
<ol><li><code>seller</code>: the probability according to the seller, and <code>every_years</code>: once in how many years is that?</li><li><code>both</code>: the true probability that both stand still, from a simulation with 500,000 days.</li><li><code>days_per_year</code>: how many such days are expected in a year?</li><li><code>advice</code>: one sentence. A third pump, or something else?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
rng = np.random.default_rng(6)
n = 500_000`, ``, `advice = ""`],
    goals: [
    { t: 'The seller\'s sum', py: `assert near(seller, .0004) and near(every_years, 1 / .0004 / 365, .1), "0.02 × 0.02. One divided by it gives days."` },
    { t: 'The simulation', py: `assert .0094 < both < .0108, "<code>power = rng.random(n) < 0.01</code>. Pump A stands still if <code>power | (rng.random(n) < 0.0101)</code>, and B likewise."` },
    { t: 'Days per year', py: `assert near(days_per_year, both * 365, .01), "Probability × 365"` },
    { t: 'Advice', py: `assert len(advice) > 30, "What do all pumps on the same line have in common?"` }
  ],
    hint: 'Each pump gets its own random numbers, but both use the same <code>power</code>.',
    solution: `# %%
import numpy as np
rng = np.random.default_rng(6)
n = 500_000
# %%
seller = 0.02 * 0.02
every_years = 1 / seller / 365
power = rng.random(n) < 0.01
a = power | (rng.random(n) < 0.0101)
b = power | (rng.random(n) < 0.0101)
both = (a & b).mean()
days_per_year = both * 365
seller, every_years, both, days_per_year
# %%
advice = "A third pump on the same line doesn't help. A small generator does, because it removes the shared cause."`
  }
});
