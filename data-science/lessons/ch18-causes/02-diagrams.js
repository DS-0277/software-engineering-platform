window.LESSONS.push({
  id: 'diagrams',
  title: 'Drawing your assumptions',
  summary: 'Causal diagrams: confounders, mediators, colliders.',
  sections: [
    {
      heading: 'Arrows instead of arguments',
      html: `
<p>Before you put a column into a model, draw what acts on what. A box for each thing, an arrow for each <b>direct</b> effect. This is a <b>causal diagram</b> (DAG: a graph with arrows and without circles).</p>
<p>The data doesn't give you the arrows. They come from knowledge about the garden, the shop, the people. That is why you draw them: so that others can disagree.</p>
`
    },
    {
      heading: 'Three building blocks',
      html: `
<div class="tbl"><table><tr><th>block</th><th>example</th><th>what happens</th></tr><tr><td><b>Fork</b></td><td>the season acts on the sun and on ice cream</td><td>A common cause (<b>confounder</b>). Both move together, although neither acts on the other.</td></tr><tr><td><b>Chain</b></td><td>feed acts on the leaves, the leaves on the harvest</td><td>A step in between (<b>mediator</b>). The effect runs <b>through</b> it.</td></tr><tr><td><b>Collider</b></td><td>pretty and cheap both lead to the shop window</td><td>Two causes, one consequence. The two have nothing to do with each other, <b>until you select by the consequence</b>.</td></tr></table></div>
<p>In a fork and a chain the two outer boxes are related, and the relation disappears when you hold the middle one still. In a collider it is the other way round.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The same three with random numbers', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(182)
n = 20_000
def r(x, y, m=slice(None)): return round(np.corrcoef(x[m], y[m])[0, 1], 2)
z = rng.normal(size=n)
a, b = z + rng.normal(size=n), z + rng.normal(size=n)
print("fork:      all", r(a, b), "  middle held still", r(a, b, abs(z) < 0.1))
a = rng.normal(size=n); m = a + rng.normal(size=n); b = m + rng.normal(size=n)
print("chain:     all", r(a, b), "  middle held still", r(a, b, abs(m) < 0.1))
a, b = rng.normal(size=n), rng.normal(size=n); c = a + b + rng.normal(size=n)
print("collider:  all", r(a, b), "  middle held still", r(a, b, abs(c) < 0.1))`, out: [{"k":"text","v":"fork:      all 0.5   middle held still 0.02\nchain:     all 0.58   middle held still 0.0\ncollider:  all -0.01   middle held still -0.5\n"}] }
      ]
    },
    {
      heading: 'Where colliders hide',
      html: `
<ul><li><b>In the selection of the data:</b> only customers who <b>answered</b>, only plants that <b>survived</b>, only shops that still <b>exist</b>.</li><li><b>In a filter</b> that seemed harmless: "We only look at orders with a complaint."</li></ul>
`,
      tip: 'A missing arrow is the stronger claim. No arrow from A to B means: "A has no direct effect at all on B." Be ready to defend it.'
    }
  ],
  exercises: [
    {
      id: 'diagrams-1',
      title: 'Fork, chain or collider?',
      instructions: `<p>What role does the <b>bold</b> thing play?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fork', 'Chain', 'Collider'],
      items: [
      { text: '**Heat** makes people buy fans and water their gardens more often', bucket: 'Fork', why: 'A common cause.' },
      { text: '**Age** influences both the choice of the yearly plan and the size of the garden', bucket: 'Fork', why: 'A common cause.' },
      { text: 'The newsletter makes people **visit the website**, and there they buy', bucket: 'Chain', why: 'The effect runs through the visit.' },
      { text: 'A net keeps **snails** away, and so more leaves stay on the plant', bucket: 'Chain', why: 'The step in between.' },
      { text: 'Talented **or** hard-working: either gets you **into the gardening school**', bucket: 'Collider', why: 'Two causes of one consequence.' },
      { text: 'Rude service and late delivery both lead to a **complaint**', bucket: 'Collider', why: 'Among the complaints, the two seem to exclude each other.' }
    ]
    },
    {
      id: 'diagrams-2',
      title: 'Pretty or cheap',
      instructions: `<p>Omar notices: "In our shop window, the pretty plants are the expensive ones. Among all plants I never saw a connection." <code>s</code> holds 5,000 plants: <code>beauty</code>, <code>cheap</code> (higher = cheaper), and <code>window</code> (1 = in the shop window).</p>
<ol><li><code>r_all</code>: the correlation of <code>beauty</code> and <code>cheap</code> for all plants.</li><li><code>r_window</code>: only for the plants in the window.</li><li><code>r_rest</code>: only for the others.</li><li><code>coef</code>: the coefficient of <code>cheap</code> in <code>beauty ~ cheap + window</code>. So "adjusting" for the window makes the same mistake as filtering.</li><li><code>why</code>: explain it to Omar in one or two sentences.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1822); _a, _b = _r.normal(0, 1, 5000), _r.normal(0, 1, 5000); s = _p.DataFrame({"beauty": _a.round(3), "cheap": _b.round(3), "window": (_a + _b + _r.normal(0, .4, 5000) > 1.3).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
s.head(3)`, ``, `why = ""`],
      goals: [
      { t: 'All plants', py: `assert near(r_all, s.beauty.corr(s.cheap)), "<code>s[\\"beauty\\"].corr(s[\\"cheap\\"])</code>"` },
      { t: 'Window and rest', py: `w_ = s[s.window == 1]; o_ = s[s.window == 0]; assert near(r_window, w_.beauty.corr(w_.cheap)) and near(r_rest, o_.beauty.corr(o_.cheap)), "Filter first, then <code>corr</code>"` },
      { t: 'Adjusted, and wrong', py: `assert near(coef, smf.ols("beauty ~ cheap + window", s).fit().params["cheap"], 1e-5), "<code>smf.ols(\\"beauty ~ cheap + window\\", s)</code>"` },
      { t: 'For Omar', py: `assert len(why) > 60, "Which plants are never in the window?"` }
    ],
      hint: 'A plant that is neither pretty nor cheap doesn\'t get into the window.',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
r_all = s["beauty"].corr(s["cheap"])
w, o = s[s["window"] == 1], s[s["window"] == 0]
r_window, r_rest = w["beauty"].corr(w["cheap"]), o["beauty"].corr(o["cheap"])
coef = smf.ols("beauty ~ cheap + window", s).fit().params["cheap"]
r_all, r_window, r_rest, coef
# %%
why = "A plant gets into the window if it is pretty or cheap. If you see a dear one there, it must be pretty, otherwise it would not be there. The connection comes from your selection, not from the plants."`
    }
  ],
  quiz: [
    { q: 'A acts on B and on C. What is A for the question "B on C"?', options: ['A confounder', 'A mediator', 'A collider', 'Irrelevant'], answer: 0, explain: 'A common cause.' },
    { q: 'When do two independent things suddenly seem related?', options: ['When the sample is large', 'When you select by a common consequence', 'When you hold a common cause still', 'Never'], answer: 1, explain: 'The collider.' },
    { q: 'Where do the arrows come from?', options: ['From the correlation', 'From the p-values', 'From knowledge about how things work', 'From the software'], answer: 2, explain: 'That is why you should discuss the diagram with others.' }
  ],
  project:
  {
    id: 'diagrams-p',
    title: 'Draw your own',
    instructions: `<p>The question: <b>does the welcome call keep subscribers longer?</b> Ida phones when she has time, preferably people whose first box was delivered late. Draw the diagram on paper with at least six boxes, then answer.</p>`,
    kind: 'decision',
    prompts: [{ label: 'All arrows as a list', placeholder: 'first box late leads to welcome call, ...', rows: 4 }, { label: 'The confounders', placeholder: 'They act on the call and on staying', rows: 4 }, { label: 'One mediator', placeholder: 'The call acts through ...', rows: 4 }, { label: 'One collider, or a dangerous filter', placeholder: 'For example: only customers who ...', rows: 4 }, { label: 'One arrow that you leave out on purpose, and why', placeholder: 'No arrow from ... to ...', rows: 4 }],
    checklist: ['No arrow leads in a circle.', 'No arrow leads from staying back to the call.', 'The confounders happen before the call.'],
    model: `<p><b>Arrows:</b> the late first box leads to the call, to a support call, and to leaving. Ida's free time leads to the call. The call leads to satisfaction, and satisfaction to staying. The size of the garden leads to staying. Satisfaction and garden size both lead to answering the survey.</p>
<p><b>Confounder:</b> the late first box. It leads to more calls and to more people leaving. In the simple comparison the call therefore looks <b>worse</b> than it is.</p>
<p><b>Mediator:</b> satisfaction. If you adjust for it, you take away part of the effect of the call.</p>
<p><b>Collider:</b> the survey. Whoever only looks at people who answered it selects by satisfaction and garden size at the same time.</p>
<p><b>Left out:</b> from Ida's free time to staying. We assume that Ida's calendar has nothing to do with whether a customer stays. If Ida is only busy in spring, when many new customers come, this would be wrong.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
