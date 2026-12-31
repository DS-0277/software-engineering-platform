/* Tools inside the lessons of chapter 29 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('first-page', {
    kind: 'live',
    files: {
      'index.html': `<div>Ferry to Tern</div>
<div>75 minutes, 18 dollars</div>
<div>Sailings</div>
<div>10:15</div>
<div>14:00</div>
<div>Buy ticket</div>`,
      'style.css': `body { font-size: 17px; }`
    },
    show: ['index.html'], tree: true, w: 340, h: 330,
    goals: [
      { t: 'The title "Ferry to Tern" is an <code>h1</code>', js: `return !!q('h1') && /Tern/.test(q('h1').textContent);` },
      { t: '"Sailings" is an <code>h2</code>', js: `return !!q('h2') && /Sailings/.test(q('h2').textContent);` },
      { t: 'The two times are in a list: <code>ul</code> with two <code>li</code>', js: `return all('ul > li').length === 2;` },
      { t: '"Buy ticket" is a real <code>button</code>', js: `return !!q('button') && /Buy/.test(q('button').textContent);` }
    ],
    hint: '<code>&lt;h1&gt;Ferry to Tern&lt;/h1&gt;</code>. A list: <code>&lt;ul&gt;</code>, inside it <code>&lt;li&gt;10:15&lt;/li&gt;</code>, at the end <code>&lt;/ul&gt;</code>.',
    solution: `=== index.html
<h1>Ferry to Tern</h1>
<p>75 minutes, 18 dollars</p>
<h2>Sailings</h2>
<ul>
  <li>10:15</li>
  <li>14:00</li>
</ul>
<button>Buy ticket</button>`
  });

  DESK.lab('first-css', {
    kind: 'live',
    files: {
      'index.html': `<h1>Ferry to Tern</h1>
<p class="facts">75 minutes, 18 dollars</p>
<p>A small island with a café, sheep and a lot of wind. The last ferry back leaves at 17:20.</p>
<button>Buy ticket</button>`,
      'style.css': `h1 {
}

.facts {
}

button {
  font: inherit;
}`
    },
    show: ['style.css'], w: 340, h: 330,
    goals: [
      { t: 'The heading is 28 to 36 pixels large', js: `var n = num('h1', 'font-size'); return n >= 28 && n <= 36 && /h1\\s*\\{[^}]*font-size/.test(src('style.css'));` },
      { t: 'The facts are bold and teal (contrast at least 4.5)', js: `return num('.facts', 'font-weight') >= 600 && con('.facts') >= 4.5 && css('.facts', 'color') !== css('h1', 'color');` },
      { t: 'The button has a colour of its own, and its text can be read', js: `return !/240, 240, 240|239, 239, 239|rgba\\(0, 0, 0, 0\\)/.test(css('button', 'background-color')) && con('button') >= 4.5;` },
      { t: 'The button is at least 44 high, with round corners', js: `return box('button').h >= 44 && num('button', 'border-top-left-radius') >= 6;` }
    ],
    hint: '<code>h1 { font-size: 32px; }</code> <code>.facts { font-weight: 700; color: #17695f; }</code> For the button: <code>background</code>, <code>color</code>, <code>padding: 12px 20px</code>, <code>border: 0</code>, <code>border-radius: 10px</code>.',
    solution: `=== style.css
h1 {
  font-size: 32px;
}

.facts {
  font-weight: 700;
  color: #17695f;
}

button {
  font: inherit;
  background: #17695f;
  color: white;
  border: 0;
  border-radius: 10px;
  padding: 12px 20px;
}`
  });

  DESK.lab('drag-edge', {
    kind: 'live',
    files: {
      'index.html': `<h1>The last ferry leaves at 17:20</h1>
<div class="two">
  <article>Tern, 10:15<br>9 places free</article>
  <article>Tern, 14:00<br>41 places free</article>
</div>`,
      'style.css': `* { box-sizing: border-box; }
h1 { font-size: 24px; line-height: 1.15; }
.two { display: grid; gap: 12px; }
article { background: #e8d9ba; padding: 16px; border-radius: 12px; }

@media (min-width: 600px) {
  .two { grid-template-columns: 1fr 1fr; }
}`
    },
    show: ['style.css'], lock: ['index.html'], widths: [280, 900], w: 480, h: 300,
    goals: [
      { t: 'At 480, there are already two columns, at 400 still one', js: `var f = function () { return Math.abs(box(all('article')[0]).y - box(all('article')[1]).y) < 1; }; return at(480, f) && !at(400, f);` },
      { t: 'The heading grows: at 900 at least 8 larger than at 300', js: `return at(900, function () { return num('h1', 'font-size'); }) - at(300, function () { return num('h1', 'font-size'); }) >= 8;` },
      { t: 'It never gets smaller than 24 or larger than 48', js: `return [280, 900, 2000].every(function (w) { return at(w, function () { var n = num('h1', 'font-size'); return n >= 24 && n <= 48; }); }) && has(/clamp/);` }
    ],
    hint: '<code>font-size: clamp(1.5rem, 1rem + 2.5vw, 3rem);</code> means: at least 1.5rem, at most 3rem, in between it grows with the screen.',
    solution: `=== style.css
* { box-sizing: border-box; }
h1 { font-size: clamp(1.5rem, 1rem + 2.5vw, 3rem); line-height: 1.15; }
.two { display: grid; gap: 12px; }
article { background: #e8d9ba; padding: 16px; border-radius: 12px; }

@media (min-width: 450px) {
  .two { grid-template-columns: 1fr 1fr; }
}`
  });
})();
