window.LESSONS.push({
  id: 'text-columns',
  title: 'Text columns',
  summary: 'Splitting, extracting, categories.',
  sections: [
    {
      heading: 'Clean first, then compare',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>A space at the end is invisible, and it makes two equal names different. <code>str.strip()</code>, <code>str.lower()</code> and a look at <code>value_counts()</code> belong to every text column. Everything for text stands behind <code>.str</code>.</p>
`,
      examples: [
        { caption: 'What hides in the names?', kind: 'cell', lang: 'python', code: `import pandas as pd
g = pd.read_csv("data/plant_names.csv")
print(g["name"].str.len().max(), (g["name"] != g["name"].str.strip()).sum(), "names with spaces around them")
g["name"] = g["name"].str.strip()
print(g["care"].str.lower().str.replace(" ;", ";").value_counts().head(3))`, out: [{"k":"text","v":"33 3 names with spaces around them\ncare\nshade; water weekly              11\nfull sun; water every 10 days     7\nfull sun; water weekly            7\nName: count, dtype: int64\n"}] }
      ]
    },
    {
      heading: 'Split and extract',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>extract</code> takes a pattern (a <b>regular expression</b>). What stands in round brackets is taken out. The most useful pieces:</p>
<div class="tbl"><table><tr><th>Pattern</th><th>Means</th></tr><tr><td><code>\\d+</code></td><td>one or more digits</td></tr><tr><td><code>[\\d.]+</code></td><td>digits and dots</td></tr><tr><td><code>.+</code></td><td>one or more of anything</td></tr><tr><td><code>^</code> and <code>$</code></td><td>the start and the end</td></tr><tr><td><code>\\s*</code></td><td>spaces, or none</td></tr><tr><td>\`(cm</td><td>l)\`</td><td>cm or l</td></tr></table></div>
<div class="ds-slot" data-i="1"></div>
<p>What doesn't fit the pattern becomes a gap. Always count them.</p>
`,
      examples: [
        { caption: 'Genus and species, and the name of the variety', kind: 'cell', lang: 'python', code: `parts = g["name"].str.split(" ", n=1, expand=True)
g["genus"] = parts[0]
g["variety"] = g["name"].str.extract(r"'(.+)'")
g[["name", "genus", "variety"]].iloc[1:4]`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>name</th><th>genus</th><th>variety</th></tr></thead><tbody><tr><th>1</th><td>Ficus lyrata</td><td>Ficus</td><td>NaN</td></tr><tr><th>2</th><td>Ficus elastica 'Robusta'</td><td>Ficus</td><td>Robusta</td></tr><tr><th>3</th><td>Calathea orbifolia</td><td>Calathea</td><td>NaN</td></tr></tbody></table><small>3 rows × 3 columns</small>"}] },
        { caption: 'Number and unit from one text', kind: 'cell', lang: 'python', code: `size = g["size"].str.extract(r"^([\\d.]+)\\s*(cm|l)$")
size.columns = ["number", "unit"]
size["number"] = size["number"].astype(float)
print(size.head(3), "\\n", size["unit"].isna().sum(), "could not be read")`, out: [{"k":"text","v":"   number unit\n0    17.0   cm\n1     9.0   cm\n2    21.0   cm \n 0 could not be read\n"}] }
      ]
    },
    {
      heading: 'Dictionaries and categories',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>For a small number of fixed values, <code>astype("category")</code> saves memory and gives an order that <code>sort_values</code> and charts respect.</p>
`,
      examples: [
        { caption: 'One list to make different spellings equal', kind: 'cell', lang: 'python', code: `towns = pd.Series(["oakford", "Oakford ", "OAK FORD", "Westbury", "Wstbury"])
clean = towns.str.strip().str.lower().replace({"oak ford": "oakford", "wstbury": "westbury"}).str.title()
print(clean.value_counts())`, out: [{"k":"text","v":"Oakford     3\nWestbury    2\nName: count, dtype: int64\n"}] }
      ],
      tip: 'Test a pattern on five difficult cases before you let it loose on 50,000 rows. And keep the original column.'
    }
  ],
  exercises: [
    {
      id: 'text-columns-1',
      title: 'Order in the catalogue',
      instructions: `<ol><li><code>g["price_n"]</code>: the price as a number.</li><li><code>g["genus"]</code>: the first word of the name. Watch out for spaces at the front.</li><li><code>g["pot_cm"]</code>: the size in cm as a number. Sizes in litres become a gap.</li><li><code>g["light"]</code> and <code>g["water"]</code>: the two parts of <code>care</code>, without spaces around them, in small letters.</li><li><code>lights</code>: how often each kind of light appears. There should be three kinds.</li></ol>`,
      kind: 'nb',
      data: ['plant_names'],
      cells: [`import pandas as pd
g = pd.read_csv("data/plant_names.csv")
g.head()`, ``],
      goals: [
      { t: 'Prices as numbers', py: `T = pd.read_csv("data/plant_names.csv"); assert near(g["price_n"], T.price.str.replace("$", "", regex=False).astype(float)), "<code>str.replace(\\"$\\", \\"\\")</code>, then <code>astype(float)</code>"` },
      { t: 'The genus', py: `T = pd.read_csv("data/plant_names.csv"); assert list(g["genus"]) == list(T.name.str.strip().str.split().str[0]), "Strip first, then the first word: <code>.str.split().str[0]</code>"` },
      { t: 'Pot sizes in cm', py: `T = pd.read_csv("data/plant_names.csv"); assert near(g["pot_cm"], T["size"].str.extract(r"^(\\d+)\\s*cm$")[0].astype(float)), "<code>str.extract(r\\"^(\\\\d+)\\\\s*cm$\\")</code>, then a number."` },
      { t: 'Light and water', py: `T = pd.read_csv("data/plant_names.csv").care.str.lower().str.split(";", expand=True)
assert list(g["light"]) == list(T[0].str.strip()) and list(g["water"]) == list(T[1].str.strip()), "Split at the semicolon with <code>expand=True</code>, then strip and lower."` },
      { t: 'Three kinds of light', py: `assert len(lights) == 3 and lights.sum() == 30, "If there are more than three, spaces or capitals are still in the way."` }
    ],
      hint: '<code>g["size"].str.extract(r"^(\\d+)\\s*cm$")[0].astype(float)</code>',
      solution: `# %%
import pandas as pd
g = pd.read_csv("data/plant_names.csv")
# %%
g["price_n"] = g["price"].str.replace("$", "", regex=False).astype(float)
g["genus"] = g["name"].str.split().str[0]
g["pot_cm"] = g["size"].str.extract(r"^(\\d+)\\s*cm$")[0].astype(float)
care = g["care"].str.lower().str.split(";", expand=True)
g["light"], g["water"] = care[0].str.strip(), care[1].str.strip()
lights = g["light"].value_counts()
lights`
    },
    {
      id: 'text-columns-2',
      title: 'The pattern that finds everything',
      instructions: `<p>Your pattern takes a number out of every one of 20,000 texts, without a single gap. Are you done?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'No, a pattern must always leave gaps.', why: 'There is no such rule.' },
      { text: 'Yes, no gaps means no mistakes.', why: 'It found something everywhere. Whether it is the right thing is another question.' },
      { text: 'No. Look at 20 random rows and at the smallest and largest results.', why: 'Yes. From "pack of 6, 1.5 l" a careless pattern takes the 6.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Two names look the same but <code>==</code> says no. What do you check first?', options: ['Spaces at the front or the end, and capitals', 'The font', 'The number of rows', 'The colour'], answer: 0, explain: '<code>str.strip()</code> and <code>str.lower()</code> solve most such cases.' },
    { q: 'What does <code>str.extract(r"(\\d+)")</code> give for "no size"?', options: ['0', 'An empty text', 'A gap', 'An error'], answer: 2, explain: 'Count the gaps after each extract.' },
    { q: 'What does <code>\\D</code> stand for in a pattern?', options: ['A digit', 'Anything that is not a digit', 'A dollar sign', 'A date'], answer: 1, explain: 'Capital letters mean the opposite: <code>\\d</code> digit, <code>\\D</code> not a digit.' }
  ],
  project:
  {
    id: 'text-columns-p',
    title: 'Two lists, one customer',
    instructions: `<p>Two shops kept their own lists of regular customers. Find out who is on both.</p>
<ol><li>A function <code>tidy(s)</code>: takes a Series of names and gives it back without spaces around it, with only one space between the words, in small letters, and without dots.</li><li>A column <code>key</code> in both tables, made with <code>tidy</code>.</li><li><code>both</code>: the names (keys) that are on both lists, sorted.</li><li><code>phones</code>: in <code>b</code>, a new column <code>digits</code> that holds only the digits of <code>phone</code>.</li><li><code>long_ago</code>: the number of customers on list <code>a</code> whose note contains a year before 2020.</li></ol>`,
    kind: 'nb',
    setup: `import pandas as _p
a = _p.DataFrame({"name": ["Ada Berg", " Ben  Cole", "Dr. Eva Holm", "Finn Ito", "GRACE KIM", "Hugo Lang"], "note": ["since 2018", "knows Rosa", "customer since 2021, roses", "2016, large garden", "", "since 2019?"]})
b = _p.DataFrame({"name": ["ben cole", "Grace Kim ", "Ida Moss", "Dr Eva Holm", "Ada  Berg", "Finn Ita"], "phone": ["(030) 555-0141", "030 5550 172", "+49 30 5550199", "030-5550123", "5550111", "030/5550160"]})`,
    cells: [`import pandas as pd
display(a, b)`, ``],
    goals: [
    { t: 'The function tidies up', py: `assert list(tidy(pd.Series([" Dr.  Eva   HOLM "]))) == ["dr eva holm"], "<code>.str.replace(\\".\\", \\"\\", regex=False)</code>, <code>.str.split().str.join(\\" \\")</code> puts single spaces, and <code>.str.lower()</code>."` },
    { t: 'A key in both tables', py: `assert list(a["key"]) == ["ada berg", "ben cole", "dr eva holm", "finn ito", "grace kim", "hugo lang"] and "key" in b, "<code>a[\\"key\\"] = tidy(a[\\"name\\"])</code>"` },
    { t: 'Who is on both lists', py: `assert list(both) == ["ada berg", "ben cole", "dr eva holm", "grace kim"], "Merge on <code>key</code>, or use <code>isin</code>. Then sort."` },
    { t: 'Only digits', py: `assert list(b["digits"]) == ["0305550141", "0305550172", "49305550199", "0305550123", "5550111", "0305550160"], "<code>str.replace(r\\"\\\\D\\", \\"\\", regex=True)</code>: \\\\D is everything that is not a digit."` },
    { t: 'Customers from before 2020', py: `assert long_ago == 3, "Take out the year with <code>str.extract(r\\"(\\\\d{4})\\")</code>, make it a number, then compare."` }
  ],
    hint: 'Finn Ito and Finn Ita may be the same person. A computer can only suggest that. A person has to decide.',
    solution: `# %%
import pandas as pd

def tidy(s):
    """Names in a form in which equal people look equal."""
    return s.str.replace(".", "", regex=False).str.split().str.join(" ").str.lower()
# %%
a["key"], b["key"] = tidy(a["name"]), tidy(b["name"])
both = sorted(a.loc[a["key"].isin(b["key"]), "key"])
b["digits"] = b["phone"].str.replace(r"\\D", "", regex=True)
long_ago = (a["note"].str.extract(r"(\\d{4})")[0].astype(float) < 2020).sum()
both, long_ago`
  }
});
