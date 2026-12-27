window.LESSONS.push({
  id: 'handover',
  title: 'Handing over a model',
  summary: 'What engineers need, and where the Machine Learning shelf takes over.',
  sections: [
    {
      heading: '"Works on my laptop" isn\'t a delivery',
      html: `
<p>Your notebook has found a good model. Now it should calculate a delivery time for every order in the web shop, day and night. This is built by engineers, or by you together with them. What do they need from you?</p>
<ol><li><b>The whole pipeline</b> as one file: preparation <b>and</b> model, not only the model.</li><li><b>A contract:</b> which columns come in, which types, which units, which values are allowed? What comes out?</li><li><b>Examples:</b> 20 inputs with the expected outputs. With them, everybody can check whether the new environment calculates the same.</li><li><b>Versions</b> of the packages, the data, the code.</li><li><b>Behaviour when something is missing:</b> a gap, an unknown town, a service that doesn't answer. Usually a simple default value.</li><li><b>What to watch,</b> and who is called when it goes wrong.</li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Save and load', kind: 'cell', lang: 'python', code: `import joblib, numpy as np, pandas as pd, sklearn
from sklearn.compose import make_column_transformer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder
d = pd.read_csv("data/deliveries.csv")
cols = ["weekday", "rain", "distance_km"]
m = make_pipeline(make_column_transformer((OneHotEncoder(handle_unknown="ignore"), ["weekday"]), remainder="passthrough"), LinearRegression())
m.fit(d[cols], d["hours"])
joblib.dump({"model": m, "columns": cols, "sklearn": sklearn.__version__, "trained_until": "2026-06-30"}, "model.joblib")
box = joblib.load("model.joblib")
print(np.allclose(box["model"].predict(d[cols]), m.predict(d[cols])), box["columns"], box["sklearn"])`, out: [{"k":"text","v":"True ['weekday', 'rain', 'distance_km'] 1.8.0\n"}] }
      ]
    },
    {
      heading: 'Careful with pickle and joblib',
      html: `
<p>Such files contain <b>code</b>. Only load them if you know where they come from: loading a foreign file can do anything on your computer. And they often only work with the same version of scikit-learn. For exchange between systems there are formats such as <b>ONNX</b>.</p>
`
    },
    {
      heading: 'The most common trap: calculated twice',
      html: `
<p>In the notebook, you calculate "orders in the last 30 days" with pandas. In the web shop, somebody writes the same in another language, with a slightly different idea of "30 days". The model gets other numbers than in training (<b>training-serving skew</b>) and becomes worse without a sound. Remedy: calculate at <b>one</b> place, or compare both on the same cases.</p>
`
    },
    {
      heading: 'After the handover',
      html: `
<p>The world changes. So watch: Do the inputs still look as in training? (Lesson 23.6) Are the forecasts still right, as soon as the truth is known? How long does an answer take? Who trains again, when, and who approves it?</p>
<p>How models are packed, delivered, scaled and monitored automatically is a subject of its own (<b>MLOps</b>). The Machine Learning shelf takes over there. This is enough so that you can talk to each other.</p>
`,
      tip: 'First deliver a stupid model: "always the median". If the way into the shop works with it, exchange the model. Most problems are on the way, not in the model.'
    }
  ],
  exercises: [
    {
      id: 'handover-1',
      title: 'The contract',
      instructions: `<p><code>m</code> is a trained pipeline (deliveries, columns <code>weekday</code>, <code>rain</code>, <code>distance_km</code>). Put a safe cover around it.</p>
<ol><li><code>CONTRACT</code>: a dictionary: column to a dictionary: <code>weekday</code>: <code>{"allowed": ["Mon", ..., "Fri"]}</code>, <code>rain</code>: <code>{"allowed": [0, 1]}</code>, <code>distance_km</code>: <code>{"min": 0, "max": 60}</code>.</li><li><code>problems(case)</code>: <code>case</code> is a dictionary with the three values. Returns a list of texts: missing column (or <code>None</code>), value not allowed, value outside the limits.</li><li><code>DEFAULT</code>: the median of <code>hours</code> in the training data.</li><li><code>answer(case)</code>: a dictionary: <code>hours</code> (rounded to 1 place, at least 0), <code>source</code> (<code>"model"</code> or <code>"default"</code>), <code>why</code> (list of problems). In case of problems: the default.</li><li><code>examples</code>: a list of 5 dictionaries <code>{"case": ..., "hours": ...}</code> from the first five rows of the data, with the output of <code>answer</code>. <code>replay(examples)</code>: returns True if <code>answer</code> gives the same hours for all.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
from sklearn.compose import make_column_transformer as _mc
from sklearn.linear_model import LinearRegression as _LR
from sklearn.pipeline import make_pipeline as _mp
from sklearn.preprocessing import OneHotEncoder as _OH
d = _p.read_csv("data/deliveries.csv")
m = _mp(_mc((_OH(handle_unknown="ignore"), ["weekday"]), remainder="passthrough"), _LR()).fit(d[["weekday", "rain", "distance_km"]], d["hours"])`,
      cells: [`import pandas as pd
case = {"weekday": "Mon", "rain": 1, "distance_km": 12.0}
m.predict(pd.DataFrame([case]))`, ``],
      goals: [
      { t: 'The contract', py: `assert set(CONTRACT) == {"weekday", "rain", "distance_km"} and problems({"weekday": "Mon", "rain": 1, "distance_km": 12.0}) == [], "Three entries"` },
      { t: 'Finds the problems', py: `assert len(problems({"weekday": "Sun", "rain": 1, "distance_km": 12.0})) == 1 and len(problems({"weekday": "Mon", "rain": 1})) == 1 and len(problems({"weekday": "Mon", "rain": 3, "distance_km": 900})) == 2 and len(problems({"weekday": "Mon", "rain": 0, "distance_km": None})) == 1, "<code>case.get(col) is None</code> covers both kinds of missing"` },
      { t: 'A safe answer', py: `a_ = answer({"weekday": "Mon", "rain": 1, "distance_km": 12.0}); b_ = answer({"weekday": "Mon"}); assert a_["source"] == "model" and near(a_["hours"], round(float(m.predict(pd.DataFrame([{"weekday": "Mon", "rain": 1, "distance_km": 12.0}]))[0]), 1)) and b_["source"] == "default" and near(b_["hours"], DEFAULT, .06) and len(b_["why"]) == 2, "Default = the median"` },
      { t: 'Examples to replay', py: `assert len(examples) == 5 and replay(examples) and not replay([{"case": examples[0]["case"], "hours": -5}]), "<code>all(answer(e[\\"case\\"])[\\"hours\\"] == e[\\"hours\\"] for e in examples)</code>"` }
    ],
      hint: '<code>rule = CONTRACT[col]; if "allowed" in rule and v not in rule["allowed"]: ...</code>',
      solution: `# %%
import pandas as pd
case = {"weekday": "Mon", "rain": 1, "distance_km": 12.0}
m.predict(pd.DataFrame([case]))
# %%
CONTRACT = {"weekday": {"allowed": ["Mon", "Tue", "Wed", "Thu", "Fri"]}, "rain": {"allowed": [0, 1]}, "distance_km": {"min": 0, "max": 60}}
def problems(case):
    out = []
    for col, rule in CONTRACT.items():
        v = case.get(col)
        if v is None:
            out.append(f"{col} is missing")
        elif "allowed" in rule and v not in rule["allowed"]:
            out.append(f"{col}: {v!r} is not allowed")
        elif "min" in rule and not rule["min"] <= v <= rule["max"]:
            out.append(f"{col}: {v} is outside {rule['min']} to {rule['max']}")
    return out

DEFAULT = d["hours"].median()
def answer(case):
    why = problems(case)
    if why:
        return {"hours": round(float(DEFAULT), 1), "source": "default", "why": why}
    hours = float(m.predict(pd.DataFrame([case])[list(CONTRACT)])[0])
    return {"hours": round(max(0.0, hours), 1), "source": "model", "why": []}

first = d[list(CONTRACT)].head(5).to_dict("records")
examples = [{"case": c, "hours": answer(c)["hours"]} for c in first]
def replay(examples):
    return all(answer(e["case"])["hours"] == e["hours"] for e in examples)

print(replay(examples), answer({"weekday": "Sun", "rain": 1, "distance_km": 900}))
examples[:2]`
    },
    {
      id: 'handover-2',
      title: 'Into the shop',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Agree on the contract with the engineers: inputs, outputs, defaults', 'Deliver "always the median" and test the way into the shop', 'Exchange the median for the real pipeline, and replay the examples', 'Let the model calculate along silently for two weeks, without showing it', 'Show it to 10% of the customers, and compare', 'For all, with an alarm and a name on it']
    }
  ],
  quiz: [
    { q: 'What belongs in the model file?', options: ['Only the coefficients', 'The whole pipeline: preparation and model', 'The notebook', 'The training data'], answer: 1, explain: 'Otherwise somebody rebuilds the preparation, and differently.' },
    { q: 'What is training-serving skew?', options: ['The model is slow', 'In use, a feature is calculated differently than in training', 'The data are sorted wrongly', 'Two models at the same time'], answer: 1, explain: 'The model gets inputs it has never learned from.' },
    { q: 'Why shouldn\'t you load a joblib file from a stranger?', options: ['It could be large', 'Loading can run any code on your computer', 'It has the wrong name', 'It is always out of date'], answer: 1, explain: 'Pickle and joblib files aren\'t harmless data.' }
  ],
  project:
  {
    id: 'handover-p',
    title: 'The handover sheet',
    instructions: `<p>Write the sheet for the engineers about the delivery time model from the lab.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Purpose, and what it must not be used for', placeholder: 'One sentence each', rows: 4 }, { label: 'Inputs with units and limits, output', placeholder: 'As a small table or list', rows: 4 }, { label: 'What happens when something is missing or wrong?', placeholder: 'Default, message', rows: 4 }, { label: 'Which three things are watched, and from when on does somebody call you?', placeholder: 'Numbers, not feelings', rows: 4 }, { label: 'Versions, examples, contact', placeholder: 'What do they need to check it?', rows: 4 }],
    checklist: ['Units and limits are given for each input', 'There is a default for failures', 'There are limits for the alarm', 'Somebody else could rebuild it with this'],
    model: `<p><b>Purpose:</b> Shows customers an expected delivery time in hours after the order. Not for judging drivers.</p>
<p><b>In:</b> <code>weekday</code> (Mon to Fri, day of dispatch), <code>rain</code> (0/1, from the forecast for the day), <code>distance_km</code> (0 to 60, from the depot, road distance). <b>Out:</b> hours, one decimal, at least 0.</p>
<p><b>If something is missing or outside the limits:</b> the median from training, and an entry in the log with the reason. The page must never wait longer than half a second for the model: then the median as well.</p>
<p><b>Watched every day:</b> (1) share of default answers, alarm above 5%. (2) Mean absolute error of the last 500 parcels, alarm above 1.3 times the test value. (3) Mean distance, alarm if it moves by more than 30%.</p>
<p><b>With it:</b> pipeline file, list of package versions, 20 examples with expected outputs, test script. <b>Contact:</b> Juno, substitute: Milo.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
