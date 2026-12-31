/* Tools inside the lessons of chapter 34 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('lost-page', {
    kind: 'live',
    files: {
      'index.html': `<div class="top">Lost property</div>
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 40'%3E%3Cpath fill='%23cfe0ea' d='M0 0h280v40H0z'/%3E%3Cpath fill='%2317695f' d='M90 22h100l-14 12h-72z'/%3E%3C/svg%3E" width="280" height="40">
<div>What did you lose?</div>
<input class="f">
<div>On which ferry?</div>
<select class="f"><option>Heron</option><option>Puffin</option><option>Curlew</option></select>
<div class="go">Report</div>`,
      'style.css': `.top { font-size: 26px; font-weight: 700; }
.f { font: inherit; padding: 10px; margin: 4px 0 14px; }
.go { background: #17695f; color: white; display: inline-block; padding: 13px 20px; border-radius: 10px; }`
    },
    show: ['index.html'], tree: true, w: 340, h: 330,
    goals: [
      { t: 'There\'s a real heading <code>h1</code>', js: `return !!q('h1') && /lost/i.test(name('h1'));` },
      { t: 'Both fields have a name that\'s read out', js: `return /lose/i.test(name('input')) && /ferry/i.test(name('select'));` },
      { t: '"Report" is a button that can be reached with Tab', js: `return !!q('button') && tabs().length >= 3 && /report/i.test(name('button'));` },
      { t: 'The picture has an <code>alt</code> (empty, because it\'s only decoration)', js: `return q('img').hasAttribute('alt');` }
    ],
    solution: `=== index.html
<h1 class="top">Lost property</h1>
<img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 40'%3E%3Cpath fill='%23cfe0ea' d='M0 0h280v40H0z'/%3E%3Cpath fill='%2317695f' d='M90 22h100l-14 12h-72z'/%3E%3C/svg%3E" width="280" height="40">
<label for="what">What did you lose?</label><br>
<input class="f" id="what"><br>
<label for="boat">On which ferry?</label><br>
<select class="f" id="boat"><option>Heron</option><option>Puffin</option><option>Curlew</option></select><br>
<button class="go">Report</button>`
  });

  DESK.lab('token-base', {
    kind: 'frame',
    design: `var ground #f6ecd8 dark:#f6ecd8
var surface #e8d9ba dark:#e8d9ba
var text #2e241b dark:#2e241b
var accent #17695f dark:#17695f
var onaccent #fff6e6 dark:#fff6e6
s frame w=380 pad=20 gap=14 fill=$ground title="The six"
  h text "Sailing to Tern" size=24 weight=700 color=$text
  c frame fill=$surface pad=14 radius=12 gap=4 w=fill
    c1 text "10:15, pier 1" weight=700 color=$text
    c2 text "9 places free" color=$text
  b frame fill=$accent pad=14 radius=10 w=fill align=center
    b1 text "Buy ticket" weight=700 color=$onaccent
  k text "Other sailings" color=$accent weight=600`,
    can: {}, vars: ['ground', 'surface', 'text', 'accent', 'onaccent'], modes: ['base', 'dark'], check: ['contrast'],
    goals: [
      { t: 'At night, the ground is really dark', f: function (s, h) { return (SCREEN.lum(SCREEN.rgb(String(h.v('ground', 'dark')))) < 0.05); } },
      { t: 'The card stands out a little from the ground', f: function (s, h) { return (String(h.v('surface', 'dark')) !== String(h.v('ground', 'dark')) && SCREEN.lum(SCREEN.rgb(String(h.v('surface', 'dark')))) < 0.12); } },
      { t: 'All the text can be read at night (4.5), on dark', f: function (s, h) { return (SCREEN.lum(SCREEN.rgb(String(h.v('ground', 'dark')))) < 0.05 && ['h', 'c1', 'c2', 'b1', 'k'].every(function (x) { return h.in('dark').con(x) >= 4.5; })); } },
      { t: 'The day stays as it is', f: function (s, h) { return (['h', 'c1', 'c2', 'b1', 'k'].every(function (x) { return h.in('base').con(x) >= 4.5; }) && String(h.v('ground')) === '#f6ecd8'); }, keep: true }
    ],
    solution: `var ground #1d1914 dark
var surface #322a21 dark
var text #f1e4cb dark
var accent #7cc7b8 dark
var onaccent #1d1914 dark`
  });
})();
