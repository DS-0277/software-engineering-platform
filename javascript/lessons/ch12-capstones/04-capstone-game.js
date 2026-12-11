window.LESSONS.push({
  id: 'capstone-game',
  title: 'Capstone 4: A Snake Game',
  summary: 'Build the complete logic of a snake game as pure functions on a game state, test it without a screen, then draw it on a canvas with an animation loop and keyboard controls.',
  sections: [
    {
      heading: 'The challenge',
      html: `
        <p>Games look like they are all graphics, but the heart of a good game is a small, careful <b>state machine</b>. In this capstone you build snake: a line of squares that moves around a grid, grows when it eats food, and dies when it hits a wall or itself.</p>
        <p>You will use:</p>
        <ul>
          <li><b>Immutable state</b> and pure functions: <code>step(state)</code> returns the next state.</li>
          <li><b>Arrays</b> as a queue: the snake's head is added at the front, the tail removed at the back.</li>
          <li><b>Dependency injection</b> for randomness, so tests are repeatable.</li>
          <li><b>Canvas</b>, <b>requestAnimationFrame</b> and <b>keyboard events</b> for the playable version.</li>
        </ul>`
    },
    {
      heading: 'Design: state in, state out',
      html: `
        <p>Everything about one moment of the game fits in a plain object:</p>
        <pre>{
  width: 10, height: 10,
  snake: [{ x: 4, y: 5 }, { x: 3, y: 5 }, { x: 2, y: 5 }],   // head first
  dir: "right", nextDir: "right",
  food: { x: 7, y: 5 },
  score: 0, status: "playing"                               // or "over"
}</pre>
        <p>The game is then three pure functions: <code>turn(state, dir)</code> (remember the player's choice), <code>step(state, random)</code> (move one square), and <code>placeFood(state, random)</code>. Drawing is a separate function that only <b>reads</b> the state. You can test the whole game without a canvas.</p>
        <p>Why <code>nextDir</code>? If the player presses two keys within one tick (up then left), applying them immediately could turn the snake back into itself. Storing the wish and applying it at the start of the next step avoids that.</p>`
    },
    {
      heading: 'Moving the snake',
      html: `
        <p>Each step:</p>
        <ol>
          <li>Apply <code>nextDir</code> (unless it is the exact opposite of the current direction).</li>
          <li>Compute the new head: one square from the old head in that direction.</li>
          <li>If the new head is outside the grid, or on the snake's body, the game is over.</li>
          <li>Otherwise add the new head at the front. If it is on the food, keep the tail (the snake grows), add a point and place new food. If not, remove the last segment.</li>
        </ol>
        <p>A subtle rule: moving into the square the tail is just leaving is allowed, because the tail moves away in the same step. Check the collision against the body <b>without</b> its last segment (unless the snake is eating).</p>`,
      examples: [
        {
          code: `const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const head = { x: 4, y: 5 };
for (const [name, [dx, dy]] of Object.entries(DIRS)) {
  console.log(name.padEnd(5), "→", { x: head.x + dx, y: head.y + dy });
}`
        }
      ]
    },
    {
      heading: 'Playing it',
      html: `
        <p>Once the logic passes its tests, the playable version is a thin shell: a timer that calls <code>step</code> every 150 ms, a <code>keydown</code> listener that calls <code>turn</code>, and a <code>draw</code> function. Run the example and use the arrow keys (click the preview first).</p>`,
      examples: [
        {
          caption: 'Click the board, then use the arrow keys.',
          preview: true,
          html: `<canvas id="board" width="240" height="240" tabindex="0" style="border:1px solid #ccd;outline:none"></canvas>
<p id="score">Score: 0</p>`,
          code: `const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: "down", down: "up", left: "right", right: "left" };
let state = { width: 12, height: 12, snake: [{ x: 4, y: 6 }, { x: 3, y: 6 }, { x: 2, y: 6 }], dir: "right", nextDir: "right", food: { x: 8, y: 6 }, score: 0, status: "playing" };

function step(s) {
  if (s.status !== "playing") return s;
  const dir = s.nextDir !== OPP[s.dir] ? s.nextDir : s.dir;
  const [dx, dy] = DIRS[dir];
  const head = { x: s.snake[0].x + dx, y: s.snake[0].y + dy };
  const eating = head.x === s.food.x && head.y === s.food.y;
  const body = eating ? s.snake : s.snake.slice(0, -1);
  if (head.x < 0 || head.y < 0 || head.x >= s.width || head.y >= s.height || body.some((p) => p.x === head.x && p.y === head.y)) return { ...s, status: "over" };
  const snake = [head, ...body];
  let food = s.food;
  if (eating) do { food = { x: Math.floor(Math.random() * s.width), y: Math.floor(Math.random() * s.height) }; } while (snake.some((p) => p.x === food.x && p.y === food.y));
  return { ...s, dir, snake, food, score: s.score + (eating ? 1 : 0) };
}

const canvas = document.getElementById("board"), ctx = canvas.getContext("2d"), size = 20;
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#c0352b"; ctx.fillRect(state.food.x * size, state.food.y * size, size - 2, size - 2);
  state.snake.forEach((p, i) => { ctx.fillStyle = i ? "#0f7b55" : "#0b5b40"; ctx.fillRect(p.x * size, p.y * size, size - 2, size - 2); });
  document.getElementById("score").textContent = state.status === "over" ? "Game over! Score: " + state.score : "Score: " + state.score;
}
canvas.addEventListener("keydown", (e) => {
  const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  if (map[e.key]) { e.preventDefault(); state = { ...state, nextDir: map[e.key] }; }
});
setInterval(() => { state = step(state); draw(); }, 150);
canvas.focus();
draw();`
        }
      ],
      tip: 'Separate "what is true" (the state) from "what it looks like" (draw). You can then change the graphics completely, or add a 3D view, without touching one line of game logic.'
    }
  ],
  exercises: [
    {
      id: 'game-next-head',
      title: 'Where does the head go?',
      instructions: `<p>Write <code>nextHead(head, dir)</code> that returns a new <code>{ x, y }</code> one square from <code>head</code> in the direction <code>"up"</code>, <code>"down"</code>, <code>"left"</code> or <code>"right"</code>. Remember: y grows <b>downwards</b>.</p>`,
      starter: `function nextHead(head, dir) {

}`,
      hint: 'const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }; const [dx, dy] = DIRS[dir]; return { x: head.x + dx, y: head.y + dy };',
      solution: `const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function nextHead(head, dir) {
  const [dx, dy] = DIRS[dir];
  return { x: head.x + dx, y: head.y + dy };
}`,
      tests: `
        test('all directions', () => { const h = { x: 3, y: 3 }; assertEqual([nextHead(h, 'up'), nextHead(h, 'down'), nextHead(h, 'left'), nextHead(h, 'right')], [{ x: 3, y: 2 }, { x: 3, y: 4 }, { x: 2, y: 3 }, { x: 4, y: 3 }]); });
        test('does not change the old head', () => { const h = { x: 0, y: 0 }; nextHead(h, 'right'); assertEqual(h, { x: 0, y: 0 }); });
      `
    }
  ],
  quiz: [
    { q: 'Why is step(state) written as a pure function?', options: ['It runs faster', 'It can be tested without a screen and gives repeatable results', 'Canvas requires it', 'To use less memory'], answer: 1, explain: 'Pure logic is easy to test and reason about.' },
    { q: 'Why is randomness passed into placeFood?', options: ['Math.random is slow', 'So tests can use a predictable "random" function', 'It is required by JavaScript', 'To make food appear faster'], answer: 1, explain: 'Dependency injection makes the test repeatable.' },
    { q: 'The snake moves into the square its tail is just leaving. What should happen?', options: ['Game over', 'Allowed, because the tail moves away in the same step', 'The snake grows', 'It reverses'], answer: 1, explain: 'Check against the body without the tail, unless it is eating.' }
  ],
  project: {
    id: 'capstone-game-project',
    title: 'Capstone: Snake game logic',
    instructions: `<p>Write the game logic. All functions are <b>pure</b>: they return new state objects and never change the ones they are given.</p>
      <ol>
        <li><code>createGame(width, height)</code>: a snake of length 3 in the middle row (<code>y = Math.floor(height / 2)</code>), head at <code>x = 2</code>, then <code>x = 1</code>, <code>x = 0</code>, moving <code>"right"</code> (both <code>dir</code> and <code>nextDir</code>), <code>score: 0</code>, <code>status: "playing"</code>, and <code>food: null</code>.</li>
        <li><code>placeFood(state, random)</code>: <code>random()</code> returns a number in [0, 1) like <code>Math.random</code>. List every <b>free</b> square (not on the snake) row by row (y, then x), pick <code>free[Math.floor(random() * free.length)]</code>, and return the state with that food. If there is no free square, set <code>status: "won"</code>.</li>
        <li><code>turn(state, dir)</code>: sets <code>nextDir</code>, unless <code>dir</code> is the opposite of the current <code>dir</code> (then the state is returned unchanged).</li>
        <li><code>step(state, random)</code>: does nothing unless <code>status</code> is <code>"playing"</code>. Otherwise: apply <code>nextDir</code>, move the head, and set <code>status: "over"</code> if it hits a wall or the body (the tail square counts as free unless the snake is eating). When eating: grow, <code>score + 1</code>, and place new food with <code>placeFood</code>. Otherwise drop the tail.</li>
      </ol>`,
    starter: `const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

function createGame(width, height) {

}

function placeFood(state, random) {

}

function turn(state, dir) {

}

function step(state, random) {

}`,
    hint: 'In step: const dir = state.nextDir; const head = { x: old.x + DIRS[dir][0], y: ... }; const eating = state.food && head.x === state.food.x && head.y === state.food.y; const body = eating ? state.snake : state.snake.slice(0, -1); then check walls and body.some(...).',
    solution: `const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

function createGame(width, height) {
  const y = Math.floor(height / 2);
  return {
    width,
    height,
    snake: [{ x: 2, y }, { x: 1, y }, { x: 0, y }],
    dir: "right",
    nextDir: "right",
    food: null,
    score: 0,
    status: "playing"
  };
}

function placeFood(state, random) {
  const free = [];
  for (let y = 0; y < state.height; y++) {
    for (let x = 0; x < state.width; x++) {
      if (!state.snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { ...state, food: null, status: "won" };
  return { ...state, food: free[Math.floor(random() * free.length)] };
}

function turn(state, dir) {
  if (dir === OPPOSITE[state.dir]) return state;
  return { ...state, nextDir: dir };
}

function step(state, random) {
  if (state.status !== "playing") return state;
  const dir = state.nextDir;
  const [dx, dy] = DIRS[dir];
  const head = { x: state.snake[0].x + dx, y: state.snake[0].y + dy };
  const eating = state.food !== null && head.x === state.food.x && head.y === state.food.y;
  const body = eating ? state.snake : state.snake.slice(0, -1);
  const hitWall = head.x < 0 || head.y < 0 || head.x >= state.width || head.y >= state.height;
  const hitSelf = body.some((p) => p.x === head.x && p.y === head.y);
  if (hitWall || hitSelf) return { ...state, dir, status: "over" };
  const moved = { ...state, dir, snake: [head, ...body] };
  if (!eating) return moved;
  return placeFood({ ...moved, score: state.score + 1 }, random);
}`,
    tests: `
      const fixed = (v) => () => v;
      test('createGame', () => assertEqual(createGame(10, 7), { width: 10, height: 7, snake: [{ x: 2, y: 3 }, { x: 1, y: 3 }, { x: 0, y: 3 }], dir: 'right', nextDir: 'right', food: null, score: 0, status: 'playing' }));
      test('placeFood picks a free square', () => { const g = placeFood(createGame(4, 2), fixed(0)); assertEqual(g.food, { x: 0, y: 0 }); const g2 = placeFood(createGame(4, 2), fixed(0.99)); assertEqual(g2.food, { x: 3, y: 1 }); const g3 = placeFood(createGame(4, 2), fixed(0.5)); assertEqual(g3.food, { x: 2, y: 0 }); });
      test('moves right and keeps length', () => { const g = step({ ...createGame(10, 10), food: { x: 9, y: 9 } }, fixed(0)); assertEqual(g.snake, [{ x: 3, y: 5 }, { x: 2, y: 5 }, { x: 1, y: 5 }]); });
      test('cannot reverse', () => { const g = createGame(10, 10); assertEqual(turn(g, 'left'), g); assertEqual(turn(g, 'up').nextDir, 'up'); });
      test('eats, grows and scores', () => { const g = step({ ...createGame(10, 10), food: { x: 3, y: 5 } }, fixed(0)); assertEqual(g.snake.length, 4); assertEqual(g.score, 1); assertEqual(g.food, { x: 0, y: 0 }); });
      test('wall ends the game', () => { let g = { ...createGame(4, 4), food: { x: 0, y: 0 } }; g = step(g, fixed(0)); assertEqual(g.status, 'playing'); g = step(g, fixed(0)); assertEqual(g.status, 'over'); assertEqual(step(g, fixed(0)), g); });
      test('hitting itself ends the game', () => { let g = { width: 6, height: 6, snake: [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 }, { x: 1, y: 3 }], dir: 'left', nextDir: 'down', food: { x: 5, y: 5 }, score: 0, status: 'playing' }; assertEqual(step(g, fixed(0)).status, 'over'); });
      test('chasing the tail is allowed', () => { let g = { width: 6, height: 6, snake: [{ x: 2, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 2, y: 3 }], dir: 'left', nextDir: 'down', food: { x: 5, y: 5 }, score: 0, status: 'playing' }; const n = step(g, fixed(0)); assertEqual(n.status, 'playing'); assertEqual(n.snake[0], { x: 2, y: 3 }); });
      test('pure: old state untouched', () => { const g = { ...createGame(10, 10), food: { x: 3, y: 5 } }; const copy = JSON.parse(JSON.stringify(g)); step(g, fixed(0)); turn(g, 'up'); assertEqual(g, copy); });
    `,
    stretch: ['Speed the game up every 5 points, and add a high score saved in localStorage.']
  }
});
