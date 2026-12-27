window.LESSONS.push({
  id: 'packages-versions',
  title: 'Packages and versions',
  summary: 'Environments, uv, pip and conda, and locking versions on your own computer.',
  sections: [
    {
      heading: 'Why "it works on my computer" happens',
      html: `
<p>Your notebook needs pandas. But which one? Version 3 came out in January 2026 and changed how text columns work. Code from 2023 may behave differently today, and code from today won't run in a pandas from 2023.</p>
<p>So a project needs three things: <b>a Python version</b>, <b>a list of packages with their versions</b>, and <b>a place of its own</b>, so that two projects don't get in each other's way. This place is called a <b>virtual environment</b>.</p>
`
    },
    {
      heading: 'The quick way: uv',
      html: `
<p><code>uv</code> is a newer tool that does all of it: it gets Python, makes the environment, installs packages, and writes down the exact versions.</p>
<div class="ds-slot" data-i="0"></div>
<p>Two files appear. <code>pyproject.toml</code> holds what <b>you</b> asked for: "pandas, at least 3.0". <code>uv.lock</code> holds what was <b>really installed</b>: every package down to the last digit, including the ones pandas needs itself. Put both into Git. A colleague types <code>uv sync</code> and has the same setup.</p>
`,
      examples: [
        { caption: 'A new project in four lines', kind: 'cell', lang: 'console', code: `uv init trial-garden
cd trial-garden
uv add pandas scipy statsmodels scikit-learn matplotlib jupyterlab
uv run jupyter lab` }
      ]
    },
    {
      heading: 'The other two you will meet',
      html: `
<div class="tbl"><table><tr><th>Tool</th><th>How</th><th>Good for</th></tr><tr><td><code>pip</code> and <code>venv</code></td><td>Come with Python. <code>python -m venv .venv</code>, then <code>pip install -r requirements.txt</code></td><td>Everywhere, always there</td></tr><tr><td><code>conda</code></td><td>Its own world of packages, also for things that aren't Python</td><td>Laboratories, special hardware</td></tr><tr><td><code>uv</code></td><td>One quick tool for all of it</td><td>New projects</td></tr></table></div>
<p>Don't mix them in one project. And never install into the Python that came with your computer: other programs depend on it.</p>
<div class="ds-slot" data-i="0"></div>
<p>Put such a cell at the end of a notebook that you send around. It answers the first question before anyone has to ask.</p>
`,
      examples: [
        { caption: 'What is running here?', kind: 'cell', lang: 'python', code: `import sys, numpy, pandas, scipy, sklearn, statsmodels
print("Python", sys.version.split()[0])
for m in (numpy, pandas, scipy, sklearn, statsmodels):
    print(m.__name__, m.__version__)`, out: [{"k":"text","v":"Python 3.14.2\nnumpy 2.4.6\npandas 3.0.2\nscipy 1.18.0\nsklearn 1.8.0\nstatsmodels 0.14.6\n"}] }
      ],
      tip: 'Version numbers read as major.minor.patch. If the first number changes, expect that something old has stopped working, and read the release notes.'
    }
  ],
  exercises: [
    {
      id: 'packages-versions-1',
      title: 'Where does it belong?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['In the project folder and in Git', 'In the project folder, not in Git'],
      items: [
      { text: 'pyproject.toml', bucket: 'In the project folder and in Git', why: 'What you asked for.' },
      { text: 'uv.lock', bucket: 'In the project folder and in Git', why: 'What was really installed. It makes the setup repeatable.' },
      { text: '.venv', bucket: 'In the project folder, not in Git', why: 'Hundreds of megabytes that <code>uv sync</code> can make again.' },
      { text: '.env with a password', bucket: 'In the project folder, not in Git', why: 'Secrets never go into Git.' },
      { text: 'analysis.ipynb', bucket: 'In the project folder and in Git', why: 'Your work.' },
      { text: 'a 4 GB export of all orders', bucket: 'In the project folder, not in Git', why: 'Too large, and full of personal data. Write down where it comes from.' }
    ]
    },
    {
      id: 'packages-versions-2',
      title: 'The old notebook',
      instructions: `<p>A notebook from 2023 gives other numbers today. Nobody changed the code. What is the most likely reason?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Random numbers.', why: 'Only if the seed is missing. That would be the second thing to check.' },
      { text: 'The computer has become slower.', why: 'Slower, perhaps. Not different.' },
      { text: 'Another version of a library, and nobody wrote down which one it was.', why: 'Right. With a lock file you could go back.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is a virtual environment for?', options: ['To run Python in the browser', 'To give each project its own packages and versions', 'To make code faster', 'To hide the code'], answer: 1, explain: 'Two projects can then use two versions of pandas on the same computer.' },
    { q: 'What does a lock file hold?', options: ['Your passwords', 'The code of all packages', 'The exact versions of everything that was installed', 'Only the packages you named'], answer: 2, explain: 'Also the ones that your packages need. That\'s what makes the setup repeatable.' },
    { q: 'pandas goes from 2.3 to 3.0. What should you expect?', options: ['Only repaired mistakes', 'Nothing', 'Some old code may behave differently or stop', 'A higher price'], answer: 2, explain: 'The first number stands for changes that can break things.' }
  ],
  project:
  {
    id: 'packages-versions-p',
    title: 'A README that saves an hour',
    instructions: `<p>Write the first lines of a README for the project "Which lamp grows taller seedlings?". A colleague should get your notebook running on an empty computer, without asking you.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is this?', placeholder: 'One sentence.', rows: 4 }, { label: 'Setup', placeholder: 'The commands, one per line.', rows: 4 }, { label: 'How to run it', placeholder: '...', rows: 4 }, { label: 'Where the data comes from', placeholder: '...', rows: 4 }],
    checklist: ['The commands work on an empty computer: install, sync, start', 'It is clear which notebook to open and what should come out', 'The source of the data is named, with its date', 'No password and no path such as `C:\\Users\\me` appears'],
    model: `<p><b>What.</b> Compares seedlings under two lamps. Result: the new lamp gives about 2 cm more (trial of May 2026).</p>
<p><b>Setup.</b> Install uv (docs.astral.sh/uv), then <code>uv sync</code>.</p>
<p><b>Run.</b> <code>uv run jupyter lab</code>, open <code>light_trial.ipynb</code>, "Run All Cells". It takes about ten seconds. The last cell should print a gap of 2.09 cm.</p>
<p><b>Data.</b> <code>data/light_trial.csv</code>, measured by Juno on 14 May 2026. One row is one seedling. Ask Juno before changing it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
