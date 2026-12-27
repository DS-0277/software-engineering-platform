window.LESSONS.push({
  id: 'pipelines',
  title: 'Pipelines',
  summary: 'Preparing and fitting as one object in scikit-learn.',
  sections: [
    {
      heading: 'One object for everything',
      html: `
<p>Filling gaps, scaling, encoding categories, fitting: in a <b>pipeline</b> all these steps become one object. <code>fit</code> learns all of them on the training part, <code>predict</code> applies them to new rows. So the leak from the last lesson can't happen, and in use nobody forgets a step.</p>
<div class="ds-slot" data-i="0"></div>
<div class="tbl"><table><tr><th>part</th><th>what it does</th></tr><tr><td><code>SimpleImputer</code></td><td>fills gaps with a value learned in training</td></tr><tr><td><code>StandardScaler</code></td><td>minus mean, divided by the standard deviation</td></tr><tr><td><code>OneHotEncoder(handle_unknown="ignore")</code></td><td>one column per category; an unknown one gets zeros everywhere</td></tr><tr><td><code>make_column_transformer</code></td><td>different preparation for different columns</td></tr><tr><td><code>make_pipeline</code></td><td>one after the other, the model last</td></tr></table></div>
`,
      examples: [
        { caption: 'A whole pipeline', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
s = pd.read_csv("data/subscribers.csv")
numbers = ["months", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]
words = ["plan", "channel", "town"]
prepare = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numbers),
    (OneHotEncoder(handle_unknown="ignore"), words),
    ("passthrough", ["gift"]))
model = make_pipeline(prepare, LogisticRegression(max_iter=1000))
X, y = s[numbers + words + ["gift"]], s["left"]
print("AUC:", cross_val_score(model, X, y, cv=5, scoring="roc_auc").mean().round(3))`, out: [{"k":"text","v":"AUC: 0.742\n"}] }
      ]
    },
    {
      heading: 'Looking inside, and using it',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>The new customer has a gap and came through a channel that the model has never seen. Both are handled, because the pipeline has learned how.</p>
`,
      examples: [
        { caption: 'Fit once, use it on a new customer', kind: 'cell', lang: 'python', code: `model.fit(X, y)
names = model[0].get_feature_names_out()
coef = pd.Series(model[-1].coef_[0], names)
print(coef[coef.abs().nlargest(4).index].round(2).to_string())
new = pd.DataFrame([{"months": 3, "skipped_boxes": 2, "late_deliveries": np.nan, "support_calls": 1, "emails_opened": 0.1,
                     "plan": "large", "channel": "Podcast", "town": "Oakford", "gift": 1}])
print("chance of leaving:", model.predict_proba(new)[0, 1].round(2))`, out: [{"k":"text","v":"passthrough__gift                0.91\nonehotencoder__channel_Friend   -0.48\npipeline__late_deliveries        0.45\npipeline__emails_opened         -0.42\nchance of leaving: 0.5\n"}] }
      ],
      tip: 'Save the whole pipeline, not only the model (<code>joblib.dump(model, "churn.joblib")</code>). And write down the versions of the libraries. Only load such files if you trust where they come from: loading can run code.'
    }
  ],
  exercises: [
    {
      id: 'pipelines-1',
      title: 'One clean pipeline',
      instructions: `<p>Predict the <code>hours</code> of the deliveries.</p>
<ol><li><code>d.loc[::25, "weight_kg"] = np.nan</code> is already in the notebook: some weights are missing.</li><li><code>prepare</code>: a column transformer: <code>distance_km</code> and <code>weight_kg</code> with <code>SimpleImputer(strategy="median")</code> and <code>StandardScaler</code>, <code>weekday</code> with <code>OneHotEncoder(handle_unknown="ignore")</code>, <code>rain</code> unchanged.</li><li><code>model</code>: <code>prepare</code> and then a <code>LinearRegression</code>.</li><li><code>mae</code>: the mean MAE with <code>KFold(5, shuffle=True, random_state=0)</code>.</li><li>Fit <code>model</code> on all rows. <code>hours_new</code>: the prediction for a <b>Saturday</b> delivery (never seen) over 18 km without rain and without a known weight.</li><li><code>C</code>: a Series with the coefficients and the names of the columns (<code>get_feature_names_out</code>).</li></ol>`,
      kind: 'nb',
      data: ['deliveries'],
      cells: [`import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
d = pd.read_csv("data/deliveries.csv")
d.loc[::25, "weight_kg"] = np.nan
X, y = d[["weekday", "rain", "distance_km", "weight_kg"]], d["hours"]`, ``],
      goals: [
      { t: 'The parts', py: `assert type(model).__name__ == "Pipeline" and type(model[0]).__name__ == "ColumnTransformer" and type(model[-1]).__name__ == "LinearRegression", "<code>make_pipeline(prepare, LinearRegression())</code>"` },
      { t: 'The honest error', py: `v_ = -cross_val_score(model, X, y, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean(); assert near(mae, v_, 1e-6) and mae < 1.25, "<code>scoring=\\"neg_mean_absolute_error\\"</code>, with a minus sign in front"` },
      { t: 'A Saturday', py: `v_ = model.predict(pd.DataFrame([{"weekday": "Sat", "rain": 0, "distance_km": 18, "weight_kg": np.nan}])); assert near(float(np.asarray(hours_new).ravel()[0]), float(v_[0]), 1e-6), "A DataFrame with one row and the same column names"` },
      { t: 'Coefficients with names', py: `assert len(C) == 8 and any("Mon" in str(i) for i in C.index) and near(sorted(C.tolist()), sorted(model[-1].coef_.tolist())), "<code>pd.Series(model[-1].coef_, model[0].get_feature_names_out())</code>"` }
    ],
      hint: '<code>make_column_transformer((make_pipeline(...), ["distance_km", "weight_kg"]), (OneHotEncoder(...), ["weekday"]), ("passthrough", ["rain"]))</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
d = pd.read_csv("data/deliveries.csv")
d.loc[::25, "weight_kg"] = np.nan
X, y = d[["weekday", "rain", "distance_km", "weight_kg"]], d["hours"]
# %%
prepare = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["distance_km", "weight_kg"]),
    (OneHotEncoder(handle_unknown="ignore"), ["weekday"]),
    ("passthrough", ["rain"]))
model = make_pipeline(prepare, LinearRegression())
mae = -cross_val_score(model, X, y, cv=KFold(5, shuffle=True, random_state=0), scoring="neg_mean_absolute_error").mean()
model.fit(X, y)
new = pd.DataFrame([{"weekday": "Sat", "rain": 0, "distance_km": 18, "weight_kg": np.nan}])
hours_new = model.predict(new)[0]
C = pd.Series(model[-1].coef_, model[0].get_feature_names_out())
print(round(mae, 2), round(hours_new, 1))
C.round(2)`
    },
    {
      id: 'pipelines-2',
      title: 'In which order?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Decide who acts, and when the prediction is made', 'Put the test set aside', 'Calculate a simple guess', 'Build a pipeline with preparation and model', 'Compare versions with cross-validation on the training part', 'Test the chosen one once on the test set']
    }
  ],
  quiz: [
    { q: 'What is the main benefit of a pipeline?', options: ['The model gets more accurate', 'Preparation is learned only on the training part and repeated exactly in use', 'It is faster', 'It needs less data'], answer: 1, explain: 'One object for everything.' },
    { q: 'What does <code>handle_unknown="ignore"</code> do?', options: ['It deletes the row', 'An unknown category gets zeros in all its columns', 'It stops with an error', 'It guesses the category'], answer: 1, explain: 'So the model doesn\'t fail because of a new channel.' },
    { q: 'Which object do you save for use?', options: ['Only the coefficients', 'Only the scaler', 'The whole pipeline', 'The test set'], answer: 2, explain: 'Otherwise somebody has to repeat the preparation by hand.' }
  ],
  project:
  {
    id: 'pipelines-p',
    title: 'From start to finish',
    instructions: `<p>The whole chapter in one notebook: the subscribers.</p>
<ol><li><code>train</code>, <code>test</code>: <code>train_test_split(s, test_size=0.25, random_state=8, stratify=s["left"])</code>.</li><li><code>model</code>: a pipeline like the one in the lesson. Without <code>goodbye_email</code>, <code>customer</code> and <code>left</code>, of course.</li><li><code>cv_auc</code>: the mean AUC in 5-fold cross-validation, only on <code>train</code>.</li><li><code>test_auc</code>: fit on <code>train</code>, once on <code>test</code> (<code>roc_auc_score</code> with <code>predict_proba(...)[:, 1]</code>).</li><li><code>guess_auc</code>: the AUC of the simple rule "the more late deliveries, the riskier" on <code>test</code> (use the column itself as the score).</li><li><code>top</code>: of the 100 test customers with the highest chance: the share that left. <code>base</code>: the share among all test customers.</li><li><code>summary</code>: two sentences for Ida.</li></ol>`,
    kind: 'nb',
    data: ['subscribers'],
    cells: [`import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
s = pd.read_csv("data/subscribers.csv")`, ``, `summary = ""`],
    goals: [
    { t: 'The split', py: `A_, B_ = train_test_split(s, test_size=.25, random_state=8, stratify=s.left); assert list(test.index) == list(B_.index), "<code>stratify=s[\\"left\\"]</code> keeps the share of leavers equal on both sides."` },
    { t: 'A clean pipeline', py: `assert type(model).__name__ == "Pipeline" and "goodbye_email" not in str(list(model.feature_names_in_)) and "customer" not in list(model.feature_names_in_), "Check the list of columns, and call <code>fit</code>."` },
    { t: 'Two AUCs', py: `assert .68 < cv_auc < .8 and near(test_auc, roc_auc_score(test["left"], model.predict_proba(test[list(model.feature_names_in_)])[:, 1]), 1e-6), "First cross-validation on <code>train</code>, then <code>fit</code> on <code>train</code>, then once on <code>test</code>"` },
    { t: 'The simple rule', py: `assert near(guess_auc, roc_auc_score(test.left, test.late_deliveries)), "<code>roc_auc_score(test[\\"left\\"], test[\\"late_deliveries\\"])</code>"` },
    { t: 'A hundred calls', py: `p_ = pd.Series(model.predict_proba(test[list(model.feature_names_in_)])[:, 1], test.index); assert near(top, test.loc[p_.nlargest(100).index, "left"].mean(), .011) and near(base, test.left.mean()) and len(summary) > 80, "<code>p.nlargest(100).index</code>"` }
  ],
    hint: '<code>p = pd.Series(model.predict_proba(test[cols])[:, 1], test.index)</code>',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
s = pd.read_csv("data/subscribers.csv")
# %%
train, test = train_test_split(s, test_size=0.25, random_state=8, stratify=s["left"])
numbers = ["months", "skipped_boxes", "late_deliveries", "support_calls", "emails_opened"]
words = ["plan", "channel", "town"]
cols = numbers + words + ["gift"]
prepare = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numbers),
    (OneHotEncoder(handle_unknown="ignore"), words), ("passthrough", ["gift"]))
model = make_pipeline(prepare, LogisticRegression(max_iter=1000))
cv_auc = cross_val_score(model, train[cols], train["left"], cv=5, scoring="roc_auc").mean()
model.fit(train[cols], train["left"])
p = pd.Series(model.predict_proba(test[cols])[:, 1], test.index)
test_auc = roc_auc_score(test["left"], p)
guess_auc = roc_auc_score(test["left"], test["late_deliveries"])
top, base = test.loc[p.nlargest(100).index, "left"].mean(), test["left"].mean()
cv_auc, test_auc, guess_auc, top, base
# %%
summary = f"If you call the 100 customers with the highest risk out of 1,000, about {100 * top:.0f} of them really are about to leave, compared with {100 * base:.0f} if you pick at random. The model only uses what we know before anybody cancels."`
  }
});
