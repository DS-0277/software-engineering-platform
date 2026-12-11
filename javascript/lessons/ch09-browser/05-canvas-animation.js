window.LESSONS.push({
  id: 'canvas-animation',
  title: 'Canvas & Animation',
  summary: 'Draw shapes on a canvas, animate them smoothly with requestAnimationFrame, move things by time instead of by frame, and handle simple collisions.',
  sections: [
    {
      heading: 'Drawing on a canvas',
      html: `
        <p>A <code>&lt;canvas&gt;</code> is a grid of pixels you paint with JavaScript. Get its 2D <b>context</b> with <code>canvas.getContext("2d")</code>, then call drawing methods on it.</p>
        <p>Coordinates start at the <b>top-left</b> corner: x grows to the right, y grows <b>downwards</b>.</p>
        <ul>
          <li>Rectangles: <code>fillRect(x, y, w, h)</code>, <code>strokeRect</code>, <code>clearRect</code>.</li>
          <li>Paths: <code>beginPath()</code>, <code>moveTo</code>, <code>lineTo</code>, <code>arc(x, y, r, start, end)</code>, then <code>fill()</code> or <code>stroke()</code>.</li>
          <li>Style: <code>fillStyle</code>, <code>strokeStyle</code>, <code>lineWidth</code>, <code>font</code> and <code>fillText</code>.</li>
        </ul>
        <p>A canvas does not remember shapes, only pixels. To "move" something you clear and draw everything again.</p>`,
      examples: [
        {
          preview: true,
          html: `<canvas id="c" width="300" height="150" style="border:1px solid #ccd"></canvas>`,
          code: `const ctx = document.getElementById("c").getContext("2d");
ctx.fillStyle = "#4f46e5";
ctx.fillRect(20, 20, 80, 50);           // x, y, width, height

ctx.beginPath();
ctx.arc(170, 60, 30, 0, Math.PI * 2);   // a full circle
ctx.fillStyle = "#0f7b55";
ctx.fill();

ctx.beginPath();
ctx.moveTo(220, 120);
ctx.lineTo(290, 20);
ctx.strokeStyle = "#c0352b";
ctx.lineWidth = 4;
ctx.stroke();

ctx.fillStyle = "#1d2233";
ctx.font = "16px sans-serif";
ctx.fillText("Hello, canvas", 20, 130);`
        }
      ]
    },
    {
      heading: 'The animation loop',
      html: `
        <p>Animation is drawing many frames per second. Use <code>requestAnimationFrame(callback)</code>: the browser calls your function just before the next repaint (usually 60 times a second, more on fast screens), and pauses it when the tab is hidden.</p>
        <p>Every frame does the same three things: <b>update</b> the state, <b>clear</b>, <b>draw</b>. Then it asks for the next frame.</p>
        <p>Do not use <code>setInterval</code> for animation: it is not synced with the screen, keeps running in hidden tabs, and causes stutter.</p>`,
      examples: [
        {
          preview: true,
          html: `<canvas id="c" width="300" height="120" style="border:1px solid #ccd"></canvas><br><button id="stop">Stop</button>`,
          code: `const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const ball = { x: 20, y: 60, vx: 2 };
let frameId;

function frame() {
  ball.x += ball.vx;                                     // update
  if (ball.x > canvas.width - 10 || ball.x < 10) ball.vx *= -1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);      // clear
  ctx.beginPath();                                       // draw
  ctx.arc(ball.x, ball.y, 10, 0, Math.PI * 2);
  ctx.fill();
  frameId = requestAnimationFrame(frame);                // next frame
}
frame();
document.getElementById("stop").onclick = () => cancelAnimationFrame(frameId);`
        }
      ]
    },
    {
      heading: 'Move by time, not by frame',
      html: `
        <p>Adding 2 pixels per frame moves twice as fast on a 120 Hz screen as on a 60 Hz one, and slows down when frames are dropped. Instead, store speeds <b>per second</b> and multiply by the time since the last frame, <code>dt</code>:</p>
        <pre>x = x + speed * dt</pre>
        <p><code>requestAnimationFrame</code> passes your callback a timestamp in milliseconds. Subtract the previous one and divide by 1000 to get <code>dt</code> in seconds. Cap it (for example at 0.1 s), so a long pause does not make things jump through walls.</p>`,
      examples: [
        {
          code: `// The same movement, simulated at two frame rates
function simulate(fps, seconds) {
  let x = 0;
  const speed = 120;          // pixels per SECOND
  const dt = 1 / fps;
  for (let t = 0; t < seconds; t += dt) x += speed * dt;
  return Math.round(x);
}
console.log("60 fps:", simulate(60, 2), "px");
console.log("144 fps:", simulate(144, 2), "px");
console.log("30 fps:", simulate(30, 2), "px  ← same distance, just fewer frames");`
        }
      ]
    },
    {
      heading: 'Collisions and input',
      html: `
        <p>Simple games check collisions with simple shapes:</p>
        <ul>
          <li><b>Two rectangles</b> (axis-aligned boxes) overlap when they overlap on <b>both</b> the x axis and the y axis.</li>
          <li><b>Two circles</b> overlap when the distance between their centres is less than the sum of their radii.</li>
        </ul>
        <p>For keyboard input, keep a Set of keys that are currently down (add on <code>keydown</code>, delete on <code>keyup</code>) and read it in the update step. That gives smooth movement and lets several keys work at once.</p>`,
      examples: [
        {
          code: `function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function circlesOverlap(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r;
}
console.log(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }));    // true
console.log(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 0, w: 5, h: 5 }));     // false
console.log(circlesOverlap({ x: 0, y: 0, r: 5 }, { x: 8, y: 0, r: 4 }));                 // true`
        }
      ],
      tip: 'Keep your game state in plain objects and your update logic in pure functions like step(state, dt). Then you can test the game logic without a canvas at all, and drawing is just a picture of the state.'
    }
  ],
  exercises: [
    {
      id: 'canvas-step',
      title: 'Move by time',
      instructions: `<p>Write <code>step(ball, dt, width)</code> that returns a <b>new</b> ball after <code>dt</code> seconds. The ball is <code>{ x, vx, r }</code> (<code>vx</code> in pixels per second). Move it by <code>vx * dt</code>. If it goes past the left wall (<code>x - r &lt; 0</code>) or the right wall (<code>x + r &gt; width</code>), put it back touching that wall and reverse <code>vx</code>.</p>`,
      starter: `function step(ball, dt, width) {
  return ball;
}`,
      hint: 'let x = ball.x + ball.vx * dt, vx = ball.vx; if (x - ball.r < 0) { x = ball.r; vx = -vx; } else if (x + ball.r > width) { x = width - ball.r; vx = -vx; } return { ...ball, x, vx };',
      solution: `function step(ball, dt, width) {
  let x = ball.x + ball.vx * dt;
  let vx = ball.vx;
  if (x - ball.r < 0) { x = ball.r; vx = -vx; }
  else if (x + ball.r > width) { x = width - ball.r; vx = -vx; }
  return { ...ball, x, vx };
}`,
      tests: `
        test('moves by time', () => assertEqual(step({ x: 50, vx: 100, r: 5 }, 0.5, 300), { x: 100, vx: 100, r: 5 }));
        test('bounces off the right wall', () => assertEqual(step({ x: 290, vx: 100, r: 5 }, 0.1, 300), { x: 295, vx: -100, r: 5 }));
        test('bounces off the left wall', () => assertEqual(step({ x: 8, vx: -100, r: 5 }, 0.1, 300), { x: 5, vx: 100, r: 5 }));
        test('returns a new object', () => { const b = { x: 50, vx: 10, r: 5 }; assert(step(b, 0.1, 300) !== b); assertEqual(b.x, 50); });
      `
    },
    {
      id: 'canvas-hit',
      title: 'Did they collide?',
      instructions: `<p>Write <code>rectsOverlap(a, b)</code> for boxes <code>{ x, y, w, h }</code>. Boxes that only touch at an edge do <b>not</b> count as overlapping.</p>`,
      starter: `function rectsOverlap(a, b) {

}`,
      hint: 'They overlap when a.x < b.x + b.w && a.x + a.w > b.x, and the same for y.',
      solution: `function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}`,
      tests: `
        test('overlap', () => assertEqual(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 }), true));
        test('apart', () => assertEqual(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 11, y: 0, w: 5, h: 5 }), false));
        test('touching edges only', () => assertEqual(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 5, h: 5 }), false));
        test('overlap on x but not y', () => assertEqual(rectsOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 2, y: 50, w: 5, h: 5 }), false));
      `
    },
    {
      id: 'canvas-draw',
      kind: 'dom',
      title: 'Draw a bar chart',
      instructions: `<p>Write <code>drawBars(canvas, values)</code> that clears the canvas and draws one bar per value with <code>fillRect</code>. Each bar is <code>30</code> px wide with <code>10</code> px between bars (the first starts at x = 10), and its height is the value in pixels, standing on the bottom of the canvas. The page then calls it with <code>[40, 90, 60]</code>.</p>`,
      html: `<canvas id="chart" width="200" height="100" style="border:1px solid #ccd"></canvas>`,
      starter: `function drawBars(canvas, values) {
  const ctx = canvas.getContext("2d");

}

drawBars(document.getElementById("chart"), [40, 90, 60]);`,
      hint: 'ctx.clearRect(0, 0, canvas.width, canvas.height); values.forEach((v, i) => ctx.fillRect(10 + i * 40, canvas.height - v, 30, v));',
      solution: `function drawBars(canvas, values) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#4f46e5";
  values.forEach((v, i) => ctx.fillRect(10 + i * 40, canvas.height - v, 30, v));
}

drawBars(document.getElementById("chart"), [40, 90, 60]);`,
      tests: `
        const ctx = doc.getElementById('chart').getContext('2d');
        const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
        test('first bar is 40 px tall', () => { assert(alpha(25, 99) > 0 && alpha(25, 61) > 0, 'No bar at x=25.'); assertEqual(alpha(25, 55), 0, 'The first bar is too tall.'); });
        test('second bar is 90 px tall', () => assert(alpha(65, 12) > 0 && alpha(65, 5) === 0, 'The second bar should start at y = 10.'));
        test('gaps between bars', () => { assertEqual(alpha(45, 99), 0, 'Leave 10 px between bars.'); assert(alpha(105, 99) > 0, 'Third bar missing.'); });
      `
    }
  ],
  mistakes: [
    'Forgetting beginPath(), so every new shape also redraws the old path.',
    'Not clearing the canvas each frame, leaving a smeared trail.',
    'Moving by a fixed amount per frame, so speed depends on the screen.',
    'Using setInterval instead of requestAnimationFrame for animation.'
  ],
  recap: [
    'getContext("2d") gives drawing methods; (0, 0) is the top-left and y grows down.',
    'Animation loop: update, clear, draw, then requestAnimationFrame(next).',
    'Use dt (seconds since the last frame) so speed is the same at any frame rate.',
    'Boxes overlap when they overlap on both axes; circles when centres are closer than r1 + r2.'
  ],
  project: {
    id: 'canvas-project',
    title: 'Project: Game logic for a catch game',
    instructions: `<p>Write the logic (no drawing) for a game where a basket at the bottom catches falling stars. <code>update(state, dt, input)</code> returns a <b>new</b> state:</p>
      <ul>
        <li><code>state</code> is <code>{ basket: { x, w }, stars: [{ x, y, vy }], score, lives, width, height }</code>. The basket's top is at <code>y = height - 20</code>.</li>
        <li><code>input</code> is <code>{ left, right }</code> (booleans). Move the basket 300 px per second, kept inside <code>0 .. width - w</code>.</li>
        <li>Move every star down by <code>vy * dt</code>.</li>
        <li>A star whose new <code>y</code> is at least <code>height - 20</code> is <b>caught</b> if its <code>x</code> is within the basket (<code>basket.x &lt;= x &lt;= basket.x + w</code>): score + 1. Otherwise it is <b>missed</b>: lives − 1. Either way it is removed.</li>
      </ul>`,
    starter: `function update(state, dt, input) {
  return state;
}`,
    hint: 'Compute the new basket x first. Then map stars to moved stars, and loop over them: landed ones change score or lives; the rest are kept.',
    solution: `function update(state, dt, input) {
  const speed = 300;
  let x = state.basket.x + ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * speed * dt;
  x = Math.max(0, Math.min(state.width - state.basket.w, x));
  const basket = { ...state.basket, x };
  const floor = state.height - 20;
  let score = state.score;
  let lives = state.lives;
  const stars = [];
  for (const star of state.stars) {
    const moved = { ...star, y: star.y + star.vy * dt };
    if (moved.y >= floor) {
      if (moved.x >= basket.x && moved.x <= basket.x + basket.w) score++;
      else lives--;
    } else {
      stars.push(moved);
    }
  }
  return { ...state, basket, stars, score, lives };
}`,
    tests: `
      const base = () => ({ basket: { x: 100, w: 60 }, stars: [], score: 0, lives: 3, width: 400, height: 300 });
      test('basket moves and stays inside', () => { assertEqual(update(base(), 0.1, { right: true }).basket.x, 130); assertEqual(update({ ...base(), basket: { x: 10, w: 60 } }, 0.1, { left: true }).basket.x, 0); assertEqual(update({ ...base(), basket: { x: 330, w: 60 } }, 0.5, { right: true }).basket.x, 340); });
      test('stars fall', () => { const s = update({ ...base(), stars: [{ x: 50, y: 0, vy: 100 }] }, 0.5, {}); assertEqual(s.stars, [{ x: 50, y: 50, vy: 100 }]); });
      test('catch and miss', () => { const s = update({ ...base(), stars: [{ x: 120, y: 275, vy: 100 }, { x: 10, y: 279, vy: 100 }, { x: 300, y: 10, vy: 100 }] }, 0.1, {}); assertEqual([s.score, s.lives, s.stars.length], [1, 2, 1]); });
      test('does not change the old state', () => { const old = { ...base(), stars: [{ x: 1, y: 1, vy: 10 }] }; update(old, 1, { right: true }); assertEqual(old.basket.x, 100); assertEqual(old.stars[0].y, 1); });
    `,
    stretch: ['Draw it: an animation loop that calls update with real dt and paints the basket and stars on a canvas.']
  },
  quiz: [
    { q: 'Where is (0, 0) on a canvas?', options: ['Bottom-left', 'Top-left', 'The centre', 'Top-right'], answer: 1, explain: 'y grows downwards.' },
    { q: 'Why use requestAnimationFrame instead of setInterval?', options: ['It is shorter to type', 'It syncs with the screen\'s repaint and pauses in hidden tabs', 'setInterval is deprecated', 'It runs faster than the screen'], answer: 1, explain: 'Smooth and efficient.' },
    { q: 'Why multiply speed by dt?', options: ['To slow things down', 'So movement is the same at any frame rate', 'It is required by canvas', 'To save memory'], answer: 1, explain: 'Speed per second, not per frame.' },
    { q: 'What must you do before drawing each new frame?', options: ['Create a new canvas', 'Clear the old frame', 'Reload the page', 'Call getContext again'], answer: 1, explain: 'Canvas keeps pixels, not shapes.' }
  ]
});
