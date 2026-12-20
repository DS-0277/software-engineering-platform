(function () {
  window.LESSONS.push({
    id: 'the-gpu',
    title: 'The GPU: Thousands of Small Cores',
    summary: 'Why computers have a second kind of processor: CPU versus GPU design, why drawing a screen is a massively parallel job, the graphics pipeline from triangles to pixels, shaders, frame rate and resolution arithmetic, and what makes a game stutter.',
    sections: [
      {
        heading: 'Why a second processor?',
        html: `
          <p>A 4K screen has about 8.3 million pixels. To show a game at 60 frames per second, every pixel's colour must be worked out 60 times a second: about <b>500 million pixel calculations per second</b>, each involving lighting, textures and shadows. A CPU with 8 cores, each handling one pixel at a time, cannot keep up.</p>
          <p>The good news: each pixel can be calculated <b>independently</b> of the others. That is the perfect job for a processor with thousands of simple cores working side by side. This is the <b>GPU</b> (graphics processing unit).</p>`
      },
      {
        heading: 'CPU versus GPU',
        html: `
          <table class="tbl">
            <tr><th></th><th>CPU</th><th>GPU</th></tr>
            <tr><td>Cores</td><td>A few (4 to 24 in a PC), each large and clever</td><td>Thousands of small, simple cores</td></tr>
            <tr><td>Good at</td><td>Complicated, branching work one step after another: running the OS, app logic, game rules</td><td>The same simple calculation on huge amounts of data at once: pixels, vertices, matrices</td></tr>
            <tr><td>Tricks</td><td>Branch prediction, out-of-order execution, big caches, high clock</td><td>Run groups of 32 or so threads in lock-step on the same instruction (SIMT); hide memory waits by switching between thousands of threads</td></tr>
            <tr><td>Optimised for</td><td><b>Latency</b>: finish one task fast</td><td><b>Throughput</b>: finish a huge batch fast</td></tr>
          </table>
          <p>An analogy: a CPU is a handful of expert chefs who can cook anything; a GPU is a stadium of helpers who can each only chop, but all chop at once. For 10,000 onions, the stadium wins easily. For one complicated soufflé, you want the chef.</p>`
      },
      {
        heading: 'The graphics pipeline',
        html: `
          <p>A 3D scene, like the widgets in this course, is made of <b>triangles</b>. Each frame the GPU runs them through a pipeline:</p>
          <ol>
            <li><b>Vertex stage:</b> move each corner (vertex) of every triangle to where the camera sees it. Matrix maths, millions of vertices in parallel.</li>
            <li><b>Rasterisation:</b> work out which screen pixels each triangle covers.</li>
            <li><b>Fragment (pixel) stage:</b> for each covered pixel, calculate its colour from textures, lights and shadows.</li>
            <li><b>Output:</b> keep the nearest surface for each pixel (the depth test), blend transparent ones, and write the finished image to the <b>frame buffer</b>.</li>
          </ol>
          <p>The small programs that run at the vertex and fragment stages are called <b>shaders</b>. Game developers write them; the GPU runs a copy for every vertex or pixel at once. Newer GPUs add <b>ray tracing</b> units, which follow rays of light for realistic reflections and shadows.</p>`
      },
      {
        heading: 'Frame rate and resolution',
        html: `
          <p>Two numbers set how hard the GPU works:</p>
          <ul>
            <li><b>Resolution</b>: pixels per frame. 1080p = 1920 × 1080 ≈ 2.1 million; 1440p ≈ 3.7 million; 4K = 3840 × 2160 ≈ 8.3 million (four times 1080p).</li>
            <li><b>Frame rate</b>: frames per second (fps). 30 fps looks acceptable, 60 fps smooth, and 120 to 240 fps is prized for fast games on high-refresh monitors.</li>
          </ul>
          <p>At 60 fps the GPU has <b>16.7 milliseconds</b> per frame (1000 ÷ 60). If a frame takes longer, it misses the screen's refresh and you see a <b>stutter</b>. That is why lowering the resolution or the detail settings raises the frame rate: less work per frame.</p>`,
        examples: [
          {
            code: `const modes = { '1080p': [1920, 1080], '1440p': [2560, 1440], '4K': [3840, 2160] };
for (const [name, [w, h]] of Object.entries(modes)) {
  const pixels = w * h;
  console.log(name.padEnd(6), (pixels / 1e6).toFixed(1) + ' M pixels',
    ' at 60 fps:', (pixels * 60 / 1e6).toFixed(0) + ' M pixels/s',
    ' frame budget:', (1000 / 60).toFixed(1) + ' ms');
}`
          }
        ]
      }
    ],
    mistakes: [
      'Thinking a GPU is just a faster CPU: it is built for many simple parallel tasks, and is slow at branching, step-by-step work.',
      'Comparing GPU "cores" with CPU cores: GPU cores are far simpler; counts are not comparable.',
      'Forgetting that 4K is four times the pixels of 1080p, not twice.',
      'Blaming the CPU for every low frame rate: at high resolutions the GPU is usually the limit.'
    ],
    recap: [
      'GPUs have thousands of simple cores for huge, independent, parallel jobs; CPUs have a few clever cores.',
      'CPUs optimise latency, GPUs optimise throughput.',
      'Graphics pipeline: vertices, rasterisation, fragment shading, output to the frame buffer.',
      'Shaders are small programs the GPU runs once per vertex or pixel.',
      'At 60 fps each frame has 16.7 ms; 4K has four times the pixels of 1080p.'
    ],
    exercises: [
      {
        id: 'gpu-est',
        kind: 'estimate',
        title: 'Frame budget',
        instructions: '<p>A game targets <b>144 fps</b>. How many milliseconds does the GPU have for each frame? (one decimal place)</p>',
        answer: 6.9,
        range: [6.9, 7.0],
        unit: 'ms',
        steps: '1000 ÷ 144 ≈ <b>6.9 ms</b>. Less than half the 16.7 ms of 60 fps.',
        hint: '1000 milliseconds ÷ frames per second.'
      },
      {
        id: 'gpu-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'CPU or GPU?',
        instructions: '<p>Which processor is the better fit for each job?</p>',
        buckets: ['CPU', 'GPU'],
        items: [
          { text: 'Shading 8 million pixels with the same lighting formula', bucket: 'GPU', why: 'Same simple work on lots of independent data.' },
          { text: 'Running the operating system\'s scheduler', bucket: 'CPU', why: 'Branching, step-by-step logic.' },
          { text: 'Deciding what an enemy character does next in a game', bucket: 'CPU', why: 'Game logic is full of ifs.' },
          { text: 'Multiplying two huge matrices for an AI model', bucket: 'GPU', why: 'Millions of independent multiply-adds.' },
          { text: 'Applying a blur filter to a 50-megapixel photo', bucket: 'GPU', why: 'Every pixel can be done in parallel.' },
          { text: 'Parsing a complicated spreadsheet formula', bucket: 'CPU', why: 'Sequential and branching.' }
        ],
        hint: 'Is it the same simple step on many independent pieces of data?'
      },
      {
        id: 'gpu-code',
        title: 'Pixel throughput',
        instructions: `<p>Write <code>pixelsPerSecond(width, height, fps)</code> and <code>frameBudgetMs(fps)</code>. Then write <code>maxFps(width, height, gpuPixelsPerSecond)</code>: the highest whole frame rate a GPU that can shade <code>gpuPixelsPerSecond</code> pixels a second can reach at that resolution (round down).</p>`,
        starter: `function pixelsPerSecond(width, height, fps) {
}

function frameBudgetMs(fps) {
}

function maxFps(width, height, gpuPixelsPerSecond) {
}

console.log(pixelsPerSecond(1920, 1080, 60), frameBudgetMs(60), maxFps(3840, 2160, 1e9));`,
        solution: `function pixelsPerSecond(width, height, fps) {
  return width * height * fps;
}

function frameBudgetMs(fps) {
  return 1000 / fps;
}

function maxFps(width, height, gpuPixelsPerSecond) {
  return Math.floor(gpuPixelsPerSecond / (width * height));
}

console.log(pixelsPerSecond(1920, 1080, 60), frameBudgetMs(60), maxFps(3840, 2160, 1e9));`,
        tests: `
          test('1080p at 60', () => assertEqual(pixelsPerSecond(1920, 1080, 60), 124416000));
          test('60 fps budget', () => assert(Math.abs(frameBudgetMs(60) - 16.6667) < 0.001));
          test('4K on a 1 G pixel/s GPU', () => assertEqual(maxFps(3840, 2160, 1e9), 120));
          test('1080p is 4× easier than 4K', () => assertEqual(maxFps(1920, 1080, 1e9), 482));
        `,
        hint: 'Pixels per frame = width × height. Frames per second = GPU pixels per second ÷ pixels per frame.'
      }
    ],
    quiz: [
      { q: 'Why are GPUs good at graphics?', options: ['Each pixel can be calculated independently, in parallel', 'They have higher clock speeds than CPUs', 'They have bigger caches', 'They run the operating system'], answer: 0, explain: 'Thousands of simple cores work at once.' },
      { q: 'A CPU is optimised for…', options: ['Throughput of huge batches', 'Latency: finishing one complicated task quickly', 'Drawing triangles', 'Storing files'], answer: 1, explain: 'GPUs optimise throughput.' },
      { q: 'A shader is…', options: ['A cooling fan', 'A small program the GPU runs for every vertex or pixel', 'A type of monitor', 'A cache level'], answer: 1, explain: 'Vertex and fragment shaders.' },
      { q: 'Rasterisation means…', options: ['Working out which pixels each triangle covers', 'Compressing video', 'Cooling the GPU', 'Loading textures from disk'], answer: 0, explain: 'Between the vertex and fragment stages.' },
      { q: 'How many times more pixels does 4K have than 1080p?', options: ['2', '4', '8', '1.5'], answer: 1, explain: 'Twice as wide and twice as tall.' },
      { q: 'At 60 fps, each frame must be ready within about…', options: ['60 ms', '16.7 ms', '1 ms', '1 second'], answer: 1, explain: '1000 ÷ 60.' }
    ],
    project: {
      id: 'gpu-project',
      title: 'Shade pixels in parallel',
      instructions: `<p>A GPU runs the same small function on every pixel. Write <code>shade(width, height, fn)</code> that calls <code>fn(x, y)</code> for every pixel and returns an array of rows of results (row <code>y</code> is an array of <code>width</code> values).</p>
        <p>Then write <code>gradient(x, y, width)</code> returning a grey level from 0 at the left edge to 255 at the right (<code>Math.round(255 * x / (width - 1))</code>), and <code>circle(x, y, cx, cy, r)</code> returning 1 inside or on the circle and 0 outside.</p>
        <p>Finally, <code>gpuTime(width, height, cores, nsPerPixel)</code>: if each core shades one pixel at a time, taking <code>nsPerPixel</code> nanoseconds, how many nanoseconds does the whole image take? (Pixels are split evenly; a partly used final round still costs a full round.)</p>`,
      starter: `function shade(width, height, fn) {
}

function gradient(x, y, width) {
}

function circle(x, y, cx, cy, r) {
}

function gpuTime(width, height, cores, nsPerPixel) {
}

console.log(shade(5, 2, (x, y) => gradient(x, y, 5)));
console.log(shade(7, 7, (x, y) => circle(x, y, 3, 3, 2)).map((r) => r.join('')).join('\\n'));
console.log(gpuTime(1920, 1080, 8, 10), gpuTime(1920, 1080, 8192, 10));`,
      solution: `function shade(width, height, fn) {
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = [];
    for (let x = 0; x < width; x++) row.push(fn(x, y));   // on a GPU, all at once
    rows.push(row);
  }
  return rows;
}

function gradient(x, y, width) {
  return Math.round(255 * x / (width - 1));
}

function circle(x, y, cx, cy, r) {
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r ? 1 : 0;
}

function gpuTime(width, height, cores, nsPerPixel) {
  return Math.ceil(width * height / cores) * nsPerPixel;
}

console.log(shade(5, 2, (x, y) => gradient(x, y, 5)));
console.log(shade(7, 7, (x, y) => circle(x, y, 3, 3, 2)).map((r) => r.join('')).join('\\n'));
console.log(gpuTime(1920, 1080, 8, 10), gpuTime(1920, 1080, 8192, 10));`,
      tests: `
        test('gradient row', () => assertEqual(shade(5, 2, (x, y) => gradient(x, y, 5))[1].join(','), '0,64,128,191,255'));
        test('shape of the result', () => { const r = shade(4, 3, () => 0); assertEqual(r.length, 3); assertEqual(r[0].length, 4); });
        test('fn gets x and y', () => assertEqual(shade(3, 2, (x, y) => x + 10 * y)[1][2], 12));
        test('circle centre and edge', () => { assertEqual(circle(3, 3, 3, 3, 2), 1); assertEqual(circle(5, 3, 3, 3, 2), 1); assertEqual(circle(5, 5, 3, 3, 2), 0); });
        test('8 CPU-like cores', () => assertEqual(gpuTime(1920, 1080, 8, 10), 2592000));
        test('8192 GPU cores', () => assertEqual(gpuTime(1920, 1080, 8192, 10), 2540));
      `,
      hint: 'Two nested loops, y outside and x inside. For gpuTime, rounds = Math.ceil(pixels ÷ cores).'
    }
  });
})();
