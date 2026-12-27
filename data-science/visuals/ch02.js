/* Chapter 2: working in a notebook. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  function cell(x, n, tint, text) { return G.at('t_card', x, 0.9, tint, text, ['Cell ' + n, 'A piece of code on the page. It does nothing until you run it.'], { s: 1.15 }); }
  KT3D.lab('cells-3d', {
    set: 'pottingshed', view: { dist: 13.6, pitch: 0.5, y: 0.9, z: 0.3 },
    actors: G.mix({
      c1: cell(-3.2, 1, 'teal', 'cell 1: price = 20'), c2: cell(0, 2, 'persimmon', 'cell 2: price = price * 0.9'), c3: cell(3.2, 3, 'mustard', 'cell 3: price * 12'),
      mem: G.at('t_tank', 0, -1.7, 'lake', 'memory: empty', ['The memory', 'All variables live here, in the kernel. It doesn\'t know the page, only what was sent to it.'], { s: 1.1 }),
      you: ['bot', { x: -4.9, z: 2.6, s: 0.72, ry: 0.4, tag: 'you' }],
      msg: ['t_ball', { x: -3.2, z: 0.9, y: 0.6, s: 0.5, vis: 0, tint: 'gold' }],
      res: ['t_seal', { x: 5, z: 0.9, s: 0.9, tint: 'moss', vis: 0, tag: '' }]
    }),
    scenes: [
      { tab: 'In order', start: ['Three cells on the table', 'The table is the page. The tank behind it is the memory. It is still empty.'], steps: [
        { t: 'Run cell 1', p: 'The code goes to the memory. Now a <code>price</code> lives there.', do: { c1: { idle: 'glow' }, you: { x: -3.9 }, msg: { vis: 1, x: 0, z: -1.7, y: 1.2, hop: 1.2 }, mem: { tag: 'price = 20' } } },
        { t: 'Run cell 2', p: 'It reads the price, takes 10% off and stores the result under the <b>same name</b>.', do: { c1: { idle: '' }, c2: { idle: 'glow' }, you: { x: -0.7 }, msg: { vis: 1, x: 0, z: -1.7, y: 1.2, hop: 1.6 }, mem: { tag: 'price = 18' } } },
        { t: 'Run cell 3', p: '18 times 12 is 216. Everything is right, because you went from top to bottom, once.', do: { c2: { idle: '' }, c3: { idle: 'glow' }, you: { x: 2.5 }, res: { vis: 1, tag: '216' } } }
      ] },
      { tab: 'Cell 2 twice', start: ['A small accident', 'Cells 1 and 2 have run. The memory holds 18.'], set: { mem: { tag: 'price = 18' }, you: { x: -0.7 } }, steps: [
        { t: 'Run cell 2 once more', p: 'You only wanted to look at the result again. The memory takes another 10% off.', do: { c2: { idle: 'glow' }, mem: { tag: 'price = 16.2', tone: 'red', idle: 'shake' } } },
        { t: 'Run cell 3', p: '194.40 instead of 216. On the page, <b>nothing looks different</b>.', do: { c2: { idle: '' }, c3: { idle: 'glow' }, you: { x: 2.5 }, res: { vis: 1, tint: 'red', tag: '194.4', tone: 'red' } }, pop: ['red', 'Flow broken: a cell that can\'t be run twice', 'The cell changes the value that it starts from. Give the result its own name, such as sale_price, and nothing can happen.', 2, 'Restart and run all'] }
      ] },
      { tab: 'Restart', start: ['The cure', 'Whatever happened before: empty the memory, then run everything from the top.'], set: { mem: { tag: 'price = 16.2', tone: 'red' } }, steps: [
        { t: 'Restart', p: 'The memory is empty. Every ghost is gone, also the ones you didn\'t know about.', do: { mem: { tag: 'memory: empty', tone: 'dark', idle: 'bob' } } },
        { t: 'Run all', p: 'Cells 1, 2 and 3, each exactly once.', do: { mem: { tag: 'price = 18', idle: '' }, c1: { idle: 'glow' }, c2: { idle: 'glow' }, c3: { idle: 'glow' }, you: { x: 2.5 } } },
        { t: 'The proof', p: '216 again. Now you know that <b>the page alone</b> makes this result.', do: { c1: { idle: '' }, c2: { idle: '' }, c3: { idle: '' }, res: { vis: 1, tag: '216' } } }
      ] }
    ]
  });
  function err(code, last) { return '<pre style="margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.55">' + DESK.esc(code) + '</pre><p style="margin-top:10px"><b style="color:#a83422;overflow-wrap:anywhere">' + DESK.esc(last) + '</b></p>'; }
  BENCH.judge('error-clinic', { word: 'Patient', items: [
    { html: err('trial["Light"].value_counts()', "KeyError: 'Light'"), q: 'What is wrong?', options: [['The column is called <code>light</code>, with a small l', 'Upper and lower case count. <code>trial.columns</code> shows the real names.'], ['The file wasn\'t loaded', 'Then <code>trial</code> itself would be unknown: a NameError.'], ['<code>value_counts</code> doesn\'t exist', 'That would be an AttributeError.']], answer: 0 },
    { html: err('trial = trial.sort_values("height_cm", inplace=True)\ntrial.head()', "AttributeError: 'NoneType' object has no attribute 'head'"), q: 'Where did the table go?', options: [['It has no rows', 'An empty table still has a <code>head</code>.'], ['<code>inplace=True</code> changes the table and gives back nothing, and that nothing was stored in <code>trial</code>', 'Yes. Leave <code>inplace</code> out: <code>trial = trial.sort_values("height_cm")</code>.'], ['<code>head</code> needs a number', 'It has a default of 5.']], answer: 1 },
    { html: err('orders["total"] = orders["price"] + orders["shipping"]', 'TypeError: can only concatenate str (not "float") to str'), q: 'What does this say in plain words?', options: [['The columns have different lengths', 'Two columns of one table always have the same length.'], ['The column <code>total</code> exists already', 'Then it would just be replaced.'], ['One of the two columns holds text, not numbers', 'Look at <code>orders.dtypes</code>. A single "n/a" in the file is enough to turn a whole column into text.']], answer: 2 },
    { html: err('if trial["height_cm"] > 25:\n    print("tall")', 'ValueError: The truth value of a Series is ambiguous.'), q: 'Why ambiguous?', options: [['48 answers at once: some true, some false. <code>if</code> needs exactly one', 'Say what you mean: <code>.any()</code>, <code>.all()</code>, or use the condition to pick rows.'], ['25 should be 25.0', 'Python compares both without trouble.'], ['Some heights are missing', 'Missing values just count as false here.']], answer: 0 },
    { html: err('heights = np.array([21, 19, 24, 22])\ncorrection = np.array([0.5, 0.2, 0.1])\nheights + correction', 'ValueError: operands could not be broadcast together with shapes (4,) (3,)'), q: 'What do you look at first?', options: [['The version of NumPy', 'The message says exactly what is wrong. No update helps.'], ['Why there are four heights, but only three corrections', 'Yes. The numbers in brackets are the lengths. One value got lost earlier.'], ['Whether the values are whole numbers', 'That doesn\'t matter here.']], answer: 1 },
    { html: err('df = pd.read_csv("light_trial.csv")', "FileNotFoundError: [Errno 2] No such file or directory: 'light_trial.csv'"), q: 'The file is in the folder <code>data</code>. What helps?', options: [['Download the file again', 'It is there, only not where Python looks.'], ['Write the whole path from <code>C:\\</code> on', 'It would work on your computer, and only there.'], ['<code>pd.read_csv("data/light_trial.csv")</code>', 'The path starts at the folder where the notebook runs.']], answer: 2 }
  ], end: 'Last line first, then your own line. That solves nine errors out of ten.' });
  KTINFO.sheet('what-goes-where', { title: 'What goes where', sub: 'Three places on your computer, and what belongs into Git.', c: 'lake', blocks: [
    { title: 'Three places', n: 3, cards: [
      { op: 'the computer', title: 'uv', text: 'One small program. It fetches Python versions and packages and keeps them in one store, so ten projects don\'t need ten copies.', c: 'lake' },
      { op: 'the project folder', title: 'trial-garden/', text: 'Everything that belongs to one question: notebook, data, setup. You can send it or delete it as a whole.', c: 'persimmon' },
      { op: 'the environment', title: '.venv/', text: 'This project\'s own Python and packages. Never edit anything in it. If it breaks, delete it and type `uv sync`.', c: 'moss' }
    ] },
    { title: 'The files in the project folder', c: 'mustard', head: ['File', 'Holds', 'In Git?'], table: [['pyproject.toml', 'What you asked for: pandas 3 or newer', 'yes'], ['uv.lock', 'What was installed: pandas 3.0.2, numpy 2.4.6, and 40 more', 'yes'], ['analysis.ipynb', 'Your notebook', 'yes, without outputs that show personal data'], ['README.md', 'How to start, what should come out', 'yes'], ['data/', 'Small, harmless files. For large ones: a note where they come from', 'it depends'], ['.venv/', 'The installed packages', 'no'], ['.env', 'Passwords and keys', 'never']] },
    { title: 'Four commands for every day', c: 'teal', head: ['You want to', 'Type'], table: [['add a package', '`uv add seaborn`'], ['get the setup of a colleague', '`uv sync`'], ['start the notebook', '`uv run jupyter lab`'], ['update everything on purpose', '`uv lock --upgrade`, then `uv sync` and run all notebooks again']] },
    { note: 'The project folder must be enough. If something important only exists on your computer, it is missing for everybody else.' }
  ] });
})();
