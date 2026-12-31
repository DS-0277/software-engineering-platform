/* Tools inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('rem-px', {
    kind: 'live',
    files: {
      'index.html': `<div class="px"><b>10:15 to Tern</b><p>Pier 1, arrives 11:30</p></div>
<div class="rem"><b>10:15 to Tern</b><p>Pier 1, arrives 11:30</p></div>`,
      'style.css': `html { font-size: 100%; }

.px  { font-size: 16px; height: 80px; padding: 16px; }
.rem { font-size: 1rem; padding: 1rem; }

div { background: #e8d9ba; border-radius: 10px; margin-bottom: 12px; }
p { margin: 0; }`
    },
    lock: ['index.html'], show: ['style.css'], w: 340, h: 300
  });
})();
