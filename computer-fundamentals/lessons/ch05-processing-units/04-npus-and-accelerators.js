(function () {
  window.LESSONS.push({
    id: 'npus-and-accelerators',
    title: 'NPUs, TPUs and AI Accelerators',
    summary: 'Chips built only for AI: what an NPU does on a phone or laptop, TOPS and what they mean, why AI hardware uses low-precision numbers (INT8, FP16) and quantisation, Google\'s TPUs and other data-centre accelerators, and how to tell when a task runs on the CPU, GPU or NPU.',
    sections: [
      {
        heading: 'What an NPU is',
        html: `
          <p>An <b>NPU</b> (neural processing unit) is a block on a chip designed for one job: running neural networks. Apple calls theirs the Neural Engine; Qualcomm, Intel, AMD, Google and Samsung all have their own. It is built from large arrays of <b>multiply-accumulate</b> units wired to pass numbers directly to each other, with memory right next to them.</p>
          <p>Compared with the GPU, an NPU is less flexible but uses much less power for the same AI work. That makes it ideal for features that run constantly or on battery:</p>
          <ul>
            <li>Face unlock, and recognising people and objects in your photo library.</li>
            <li>Blurring the background or cleaning up noise in a video call.</li>
            <li>Voice dictation, live captions and translation on the device.</li>
            <li>Small language models that run locally, without sending your data to a server.</li>
          </ul>`
      },
      {
        heading: 'TOPS',
        html: `
          <p>NPU speed is usually quoted in <b>TOPS</b>: trillions of operations per second, normally counted with 8-bit integer (INT8) maths. Recent phone and laptop NPUs are rated somewhere in the tens of TOPS; Microsoft set 40 TOPS as the bar for its "Copilot+ PC" AI features.</p>
          <p>Treat TOPS like gigahertz: a rough guide, not a verdict. Real speed also depends on memory bandwidth, which number format is used, and whether the software actually uses the NPU. Two chips with the same TOPS can differ a lot in practice.</p>`
      },
      {
        heading: 'Low precision and quantisation',
        html: `
          <p>Neural networks do not need many digits of accuracy. AI hardware therefore uses smaller number formats:</p>
          <table class="tbl">
            <tr><th>Format</th><th>Bytes per number</th><th>Typical use</th></tr>
            <tr><td>FP32 (32-bit float, Chapter 2)</td><td>4</td><td>classic training</td></tr>
            <tr><td>FP16 / BF16</td><td>2</td><td>modern training and running</td></tr>
            <tr><td>INT8 / FP8</td><td>1</td><td>running models (inference), NPUs</td></tr>
            <tr><td>INT4</td><td>0.5</td><td>squeezing big models onto phones and laptops</td></tr>
          </table>
          <p><b>Quantisation</b> converts a trained model's weights to a smaller format. A 7-billion-parameter model shrinks from 28 GB in FP32 to about 3.5 GB in INT4, so it fits in a laptop's memory and runs faster, because fewer bytes need moving. The cost is a small loss of accuracy. Smaller numbers also need smaller multiplier circuits, so a chip can fit many more of them.</p>`,
        examples: [
          {
            code: `// Quantise weights to 8-bit integers with one scale factor
const weights = [0.82, -1.37, 0.05, 2.4, -0.66];
const scale = Math.max(...weights.map(Math.abs)) / 127;
const q = weights.map((w) => Math.round(w / scale));          // stored as -127..127
const back = q.map((v) => +(v * scale).toFixed(3));             // what the NPU "sees"
console.log('int8:', q.join(' '));
console.log('restored:', back.join(' '));
console.log('largest error:', Math.max(...weights.map((w, i) => Math.abs(w - back[i]))).toFixed(4));`
          }
        ]
      },
      {
        heading: 'Data-centre accelerators',
        html: `
          <p>At the other end of the scale, cloud companies build huge AI accelerators:</p>
          <ul>
            <li><b>TPUs</b> (tensor processing units) are Google's own chips, first used in 2015, built around a large <b>systolic array</b>: a grid of multiply-add cells where numbers flow through like a wave, each cell passing its result to the next. Thousands of TPUs are linked into "pods" to train models such as Gemini.</li>
            <li>Data-centre GPUs from NVIDIA and AMD remain the most common choice, because of their flexibility and software (CUDA).</li>
            <li>Amazon (Trainium and Inferentia), Microsoft, Meta and several start-ups make their own AI chips too.</li>
          </ul>
          <p>All of them chase the same three things: more multiply-adds per second, more memory bandwidth (HBM), and less energy per operation.</p>`
      },
      {
        heading: 'CPU, GPU or NPU?',
        html: `
          <p>A modern chip can run an AI model on any of its three processors. Roughly:</p>
          <ul>
            <li><b>CPU</b>: works for anything, but is the slowest and least efficient for big models.</li>
            <li><b>GPU</b>: fastest for large models and bursts of heavy work, at higher power.</li>
            <li><b>NPU</b>: most efficient for steady, supported models; the best choice on battery.</li>
          </ul>
          <p>The operating system and AI frameworks (Core ML on Apple devices, Windows ML / DirectML or ONNX Runtime on Windows, Android's NNAPI) decide where to run each model. On Windows, Task Manager shows an NPU graph on supported laptops; on a Mac, Activity Monitor shows CPU and GPU use.</p>`
      }
    ],
    mistakes: [
      'Thinking an NPU replaces the GPU: it is efficient for supported models, but less flexible and usually less powerful.',
      'Comparing chips by TOPS alone: memory, number format and software support matter.',
      'Thinking AI needs maximum precision: 8-bit and even 4-bit numbers usually work well for running models.',
      'Assuming every AI app uses the NPU: many still run on the CPU or GPU.'
    ],
    recap: [
      'NPUs are AI-only blocks of multiply-accumulate units, very power-efficient; found in phones and new laptops.',
      'TOPS counts trillions of (usually INT8) operations per second: a rough guide only.',
      'Low-precision formats (FP16, INT8, INT4) and quantisation make models smaller and faster at a small accuracy cost.',
      'TPUs and data-centre GPUs train the largest models, using systolic arrays, tensor cores and HBM.',
      'Frameworks pick the CPU, GPU or NPU; the NPU is best on battery for supported models.'
    ],
    exercises: [
      {
        id: 'npu-est',
        kind: 'estimate',
        title: 'Quantised size',
        instructions: '<p>A model has 3 billion parameters. How many <b>GB</b> does it take in INT4 (half a byte per parameter)?</p>',
        answer: 1.5,
        range: [1.5, 1.5],
        unit: 'GB',
        steps: '3 billion × 0.5 bytes = <b>1.5 GB</b>, against 12 GB in FP32.',
        hint: 'Parameters × bytes per parameter.'
      },
      {
        id: 'npu-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which processor would you use?',
        instructions: '<p>For each task on a laptop, which processor is the best fit?</p>',
        buckets: ['CPU', 'GPU', 'NPU'],
        items: [
          { text: 'Blurring your background during a two-hour video call on battery', bucket: 'NPU', why: 'Steady AI work where efficiency matters most.' },
          { text: 'Training a new image model overnight', bucket: 'GPU', why: 'Heavy, flexible maths at full power.' },
          { text: 'Running the spreadsheet app\'s formulas', bucket: 'CPU', why: 'Not AI, and full of branches.' },
          { text: 'Live captions for everything you hear', bucket: 'NPU', why: 'Always-on, small model, battery.' },
          { text: 'Generating a high-resolution image with a big model as fast as possible', bucket: 'GPU', why: 'Big burst of heavy compute.' }
        ],
        hint: 'Steady and efficient, heavy and fast, or general logic?'
      },
      {
        id: 'npu-code',
        title: 'Quantise and restore',
        instructions: `<p>Write <code>quantize(weights, bits)</code> returning <code>{ q, scale }</code>: <code>max = 2^(bits−1) − 1</code> (127 for 8 bits), <code>scale = largest |weight| ÷ max</code>, and each <code>q[i] = Math.round(w / scale)</code>. Write <code>dequantize(q, scale)</code> (each value × scale) and <code>maxError(weights, bits)</code>: the largest absolute difference between the originals and the restored values.</p>`,
        starter: `function quantize(weights, bits) {
}

function dequantize(q, scale) {
}

function maxError(weights, bits) {
}

const w = [0.82, -1.37, 0.05, 2.4, -0.66];
console.log(quantize(w, 8), maxError(w, 8), maxError(w, 4));`,
        solution: `function quantize(weights, bits) {
  const max = 2 ** (bits - 1) - 1;
  const scale = Math.max(...weights.map(Math.abs)) / max;
  return { q: weights.map((w) => Math.round(w / scale)), scale };
}

function dequantize(q, scale) {
  return q.map((v) => v * scale);
}

function maxError(weights, bits) {
  const { q, scale } = quantize(weights, bits);
  const back = dequantize(q, scale);
  return Math.max(...weights.map((w, i) => Math.abs(w - back[i])));
}

const w = [0.82, -1.37, 0.05, 2.4, -0.66];
console.log(quantize(w, 8), maxError(w, 8), maxError(w, 4));`,
        tests: `
          const w = [0.82, -1.37, 0.05, 2.4, -0.66];
          test('8-bit values', () => assertEqual(quantize(w, 8).q.join(), '43,-72,3,127,-35'));
          test('largest maps to the max', () => assertEqual(Math.max(...quantize(w, 4).q), 7));
          test('round trip is close', () => assert(maxError(w, 8) < 0.01));
          test('fewer bits, more error', () => assert(maxError(w, 4) > maxError(w, 8)));
          test('dequantize', () => assertEqual(dequantize([2, -3], 0.5).join(), '1,-1.5'));
        `,
        hint: 'Find the largest absolute weight with Math.max(...weights.map(Math.abs)).'
      }
    ],
    quiz: [
      { q: 'An NPU is designed for…', options: ['Running neural networks efficiently', 'Storing files', 'Drawing the desktop', 'Charging the battery'], answer: 0, explain: 'Multiply-accumulate arrays for AI.' },
      { q: 'TOPS measures…', options: ['Trillions of operations per second, usually INT8', 'Temperature', 'Storage speed', 'Screen brightness'], answer: 0, explain: 'A rough guide to NPU speed.' },
      { q: 'Quantisation…', options: ['Stores model weights in fewer bits, making the model smaller and faster', 'Makes models more accurate', 'Encrypts the model', 'Splits a model across GPUs'], answer: 0, explain: 'At a small accuracy cost.' },
      { q: 'A 7-billion-parameter model in INT8 needs roughly…', options: ['7 GB', '28 GB', '700 MB', '70 GB'], answer: 0, explain: '1 byte per parameter.' },
      { q: 'Google\'s TPUs are built around…', options: ['A systolic array of multiply-add cells', 'Hard drives', 'Many x86 cores', 'Vacuum tubes'], answer: 0, explain: 'Numbers flow through a grid.' },
      { q: 'On battery, a steady AI feature such as live captions is best run on…', options: ['The NPU', 'The CPU', 'The hard drive', 'The network card'], answer: 0, explain: 'Most efficient for supported models.' }
    ],
    project: {
      id: 'npu-project',
      title: 'Where should the model run?',
      instructions: `<p>Write <code>plan(model, devices)</code>. <code>model</code> is <code>{ params, bytesPerParam, opsPerToken }</code>. <code>devices</code> is a list like <code>{ name: 'NPU', tops: 40, memGB: 16, watts: 5, supports: ['int8', 'int4'] }</code>.</p>
        <p>The model's format is <code>'fp16'</code> for 2 bytes, <code>'int8'</code> for 1, <code>'int4'</code> for 0.5. A device can run the model if it supports that format and the model's size (params × bytesPerParam ÷ 1e9 GB) fits in <code>memGB</code>.</p>
        <p>For each device that can run it, work out <code>tokensPerSec = tops × 1e12 ÷ opsPerToken</code> and <code>joulesPerToken = watts ÷ tokensPerSec</code>. Return the runnable devices as <code>{ name, tokensPerSec, joulesPerToken }</code>, sorted by joulesPerToken (most efficient first). Also write <code>fastest(model, devices)</code> returning the name of the device with the most tokens per second, or <code>null</code> if none can run it.</p>`,
      starter: `function plan(model, devices) {
}

function fastest(model, devices) {
}

const devices = [
  { name: 'CPU', tops: 2, memGB: 16, watts: 25, supports: ['fp16', 'int8', 'int4'] },
  { name: 'GPU', tops: 30, memGB: 16, watts: 40, supports: ['fp16', 'int8', 'int4'] },
  { name: 'NPU', tops: 40, memGB: 16, watts: 5, supports: ['int8', 'int4'] }
];
const model = { params: 3e9, bytesPerParam: 0.5, opsPerToken: 6e9 };
console.log(plan(model, devices), fastest(model, devices));`,
      solution: `const FORMAT = { 2: 'fp16', 1: 'int8', 0.5: 'int4' };

function plan(model, devices) {
  const fmt = FORMAT[model.bytesPerParam];
  const sizeGB = model.params * model.bytesPerParam / 1e9;
  return devices
    .filter((d) => d.supports.includes(fmt) && sizeGB <= d.memGB)
    .map((d) => {
      const tokensPerSec = d.tops * 1e12 / model.opsPerToken;
      return { name: d.name, tokensPerSec, joulesPerToken: d.watts / tokensPerSec };
    })
    .sort((a, b) => a.joulesPerToken - b.joulesPerToken);
}

function fastest(model, devices) {
  const p = plan(model, devices);
  if (!p.length) return null;
  return p.reduce((best, d) => (d.tokensPerSec > best.tokensPerSec ? d : best)).name;
}

const devices = [
  { name: 'CPU', tops: 2, memGB: 16, watts: 25, supports: ['fp16', 'int8', 'int4'] },
  { name: 'GPU', tops: 30, memGB: 16, watts: 40, supports: ['fp16', 'int8', 'int4'] },
  { name: 'NPU', tops: 40, memGB: 16, watts: 5, supports: ['int8', 'int4'] }
];
const model = { params: 3e9, bytesPerParam: 0.5, opsPerToken: 6e9 };
console.log(plan(model, devices), fastest(model, devices));`,
      tests: `
        const devices = [
          { name: 'CPU', tops: 2, memGB: 16, watts: 25, supports: ['fp16', 'int8', 'int4'] },
          { name: 'GPU', tops: 30, memGB: 16, watts: 40, supports: ['fp16', 'int8', 'int4'] },
          { name: 'NPU', tops: 40, memGB: 16, watts: 5, supports: ['int8', 'int4'] }
        ];
        test('efficiency order', () => assertEqual(plan({ params: 3e9, bytesPerParam: 0.5, opsPerToken: 6e9 }, devices).map((d) => d.name).join(), 'NPU,GPU,CPU'));
        test('tokens per second', () => assert(Math.abs(plan({ params: 3e9, bytesPerParam: 0.5, opsPerToken: 6e9 }, devices)[0].tokensPerSec - 6666.667) < 0.01));
        test('fp16 skips the NPU', () => assertEqual(plan({ params: 3e9, bytesPerParam: 2, opsPerToken: 6e9 }, devices).map((d) => d.name).join(), 'GPU,CPU'));
        test('too big for memory', () => assertEqual(plan({ params: 20e9, bytesPerParam: 1, opsPerToken: 40e9 }, devices).length, 0));
        test('fastest', () => assertEqual(fastest({ params: 3e9, bytesPerParam: 2, opsPerToken: 6e9 }, devices), 'GPU'));
        test('none', () => assertEqual(fastest({ params: 20e9, bytesPerParam: 1, opsPerToken: 40e9 }, devices), null));
      `,
      hint: 'Filter by format and size, map to the numbers, then sort by joulesPerToken. fastest can reuse plan.'
    }
  });
})();
