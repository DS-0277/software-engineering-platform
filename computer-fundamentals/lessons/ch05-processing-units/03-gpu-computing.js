(function () {
  window.LESSONS.push({
    id: 'gpu-computing',
    title: 'GPUs Beyond Graphics',
    summary: 'How GPUs became general-purpose parallel computers: GPGPU, the programming platforms (CUDA, Metal, OpenCL, Vulkan, DirectX, WebGPU), why AI training runs on GPUs, matrix and tensor cores, dedicated video encode and decode engines, and when sending work to the GPU is not worth it.',
    sections: [
      {
        heading: 'General-purpose GPU computing',
        html: `
          <p>Around 2006 people noticed that the GPU's thousands of cores could do any maths that splits into many independent pieces, not just pixels. This became <b>GPGPU</b> (general-purpose computing on GPUs). Today GPUs run:</p>
          <ul>
            <li><b>AI</b>: training and running neural networks, which are mostly giant matrix multiplications.</li>
            <li><b>Science</b>: weather, molecules, physics simulations.</li>
            <li><b>Media</b>: photo and video filters, 3D rendering, effects.</li>
            <li>Data processing, password cracking, and (formerly) cryptocurrency mining.</li>
          </ul>
          <p>The world's fastest supercomputers and the data centres that train AI models are filled with GPUs, tens of thousands at a time.</p>`
      },
      {
        heading: 'How programs talk to the GPU',
        html: `
          <p>Programs do not send machine code straight to the GPU. They go through a platform and the GPU driver:</p>
          <table class="tbl">
            <tr><th>Platform</th><th>Used for</th></tr>
            <tr><td><b>CUDA</b></td><td>NVIDIA's platform for general computing; the default for AI work. Only runs on NVIDIA GPUs.</td></tr>
            <tr><td><b>ROCm</b></td><td>AMD's answer to CUDA.</td></tr>
            <tr><td><b>Metal</b></td><td>Apple's graphics and compute API for Macs, iPhones and iPads.</td></tr>
            <tr><td><b>DirectX</b> (Direct3D 12)</td><td>Microsoft's graphics API for Windows and Xbox games.</td></tr>
            <tr><td><b>Vulkan</b> and <b>OpenGL</b>, <b>OpenCL</b></td><td>Cross-platform graphics and compute standards.</td></tr>
            <tr><td><b>WebGL</b> and <b>WebGPU</b></td><td>GPU access from a web page. The 3D widgets in this course use WebGL.</td></tr>
          </table>
          <p>The pattern is always similar: copy the data to the GPU, launch a small function called a <b>kernel</b> on thousands or millions of threads, then copy the results back. AI libraries such as PyTorch hide all this behind one line.</p>`
      },
      {
        heading: 'Why AI runs on GPUs',
        html: `
          <p>A neural network layer multiplies a big matrix of inputs by a big matrix of weights. Multiplying two 4096 × 4096 matrices takes about 69 billion multiply-adds, and every output cell can be computed independently: a perfect GPU job.</p>
          <p>Modern GPUs add <b>tensor cores</b> (NVIDIA) or <b>matrix units</b>: hardware that multiplies small blocks of numbers in one step, often in lower precision (16-bit or 8-bit numbers instead of 32-bit). Their speed is quoted in <b>FLOPS</b>, floating-point operations per second; a top data-centre GPU reaches well over a thousand trillion (a petaFLOP) in low precision.</p>
          <p>For training huge models, memory matters as much as maths: the weights must fit in VRAM and be read every step, which is why AI GPUs carry 80 GB or more of HBM.</p>`,
        examples: [
          {
            code: `// Each output cell is independent: a GPU gives each one its own thread.
function matmul(A, B) {
  const n = A.length, m = B[0].length, k = B.length;
  const C = Array.from({ length: n }, () => new Array(m).fill(0));
  for (let i = 0; i < n; i++)          // on a GPU: these two loops become
    for (let j = 0; j < m; j++)        // n × m threads running at once
      for (let t = 0; t < k; t++) C[i][j] += A[i][t] * B[t][j];
  return C;
}
console.log(matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]));
const n = 4096;
console.log('multiply-adds for 4096 × 4096:', (n ** 3 / 1e9).toFixed(1), 'billion');`
          }
        ]
      },
      {
        heading: 'Video engines',
        html: `
          <p>Besides its shader cores, a GPU (and most phone and laptop chips) has small fixed-function blocks for <b>video</b>:</p>
          <ul>
            <li>A <b>decoder</b> that plays H.264, HEVC (H.265), VP9 and AV1 video using a tiny fraction of the power the CPU would need. That is why a laptop can play video for many hours.</li>
            <li>An <b>encoder</b> (NVIDIA NVENC, AMD AMF, Intel Quick Sync, Apple's media engine) that compresses video in real time for streaming, screen recording and video calls.</li>
          </ul>
          <p>If a video plays smoothly at low power on one laptop but makes another spin its fans, often the second one lacks hardware decoding for that format (for example AV1 on older chips) and is decoding on the CPU instead.</p>`
      },
      {
        heading: 'When the GPU is not worth it',
        html: `
          <p>Sending work to the GPU has a cost: data must be copied over PCIe (on a dedicated card) and a kernel must be launched. For small jobs, the CPU finishes before the GPU has even started. The GPU wins when:</p>
          <ul>
            <li>the job is <b>big</b> (millions of items),</li>
            <li>it is <b>parallel</b> (items are independent),</li>
            <li>it is <b>regular</b> (every item does the same steps, with few branches), and</li>
            <li>the data can <b>stay on the GPU</b> across many steps.</li>
          </ul>
          <p>Unified memory (previous lesson) removes the copying cost, which is one reason phones and Apple Silicon hand small jobs to the GPU more freely.</p>`
      }
    ],
    mistakes: [
      'Thinking GPUs only do graphics: most of the world\'s AI computing runs on them.',
      'Sending tiny jobs to the GPU: copying and launch overheads make them slower than on the CPU.',
      'Assuming CUDA code runs on any GPU: CUDA is NVIDIA-only.',
      'Blaming a slow CPU for choppy video when the real issue is a missing hardware decoder.'
    ],
    recap: [
      'GPGPU uses the GPU for any big, parallel, regular maths: AI, science, media.',
      'Programs reach the GPU through platforms such as CUDA, Metal, DirectX, Vulkan and WebGPU, launching kernels on many threads.',
      'AI is matrix multiplication; tensor cores and HBM make GPUs the standard AI hardware.',
      'Fixed-function video engines decode and encode video at very low power.',
      'The GPU pays off only for large, parallel jobs whose data can stay on it.'
    ],
    exercises: [
      {
        id: 'gpgpu-est',
        kind: 'estimate',
        title: 'Copy cost',
        instructions: '<p>A job needs 8 GB of data copied to a graphics card over a PCIe link that moves about 25 GB/s. Roughly how many <b>milliseconds</b> does the copy alone take?</p>',
        answer: 320,
        range: [300, 340],
        unit: 'ms',
        steps: '8 ÷ 25 = 0.32 s = <b>320 ms</b>. If the GPU then finishes the maths in 50 ms, most of the time is copying.',
        hint: 'Time = size ÷ bandwidth.'
      },
      {
        id: 'gpgpu-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Worth sending to the GPU?',
        instructions: '<p>Would each job be faster on the GPU or should it stay on the CPU?</p>',
        buckets: ['GPU', 'Stay on the CPU'],
        items: [
          { text: 'Adding up 10 numbers', bucket: 'Stay on the CPU', why: 'Far too small to pay for the copy.' },
          { text: 'Training a neural network on a million images', bucket: 'GPU', why: 'Huge, parallel matrix maths.' },
          { text: 'Checking a password against a rule with many ifs', bucket: 'Stay on the CPU', why: 'Small and branching.' },
          { text: 'Rendering every frame of a 3D animation', bucket: 'GPU', why: 'Millions of independent pixels.' },
          { text: 'Encoding a live stream of your screen', bucket: 'GPU', why: 'The video encoder engine does it at low power.' },
          { text: 'Reading a configuration file at start-up', bucket: 'Stay on the CPU', why: 'Sequential, tiny, mostly waiting on storage.' }
        ],
        hint: 'Big, parallel, regular, and data that can stay there.'
      },
      {
        id: 'gpgpu-code',
        title: 'CPU or GPU?',
        instructions: `<p>Write <code>bestDevice(job)</code> for <code>{ items, cpuNsPerItem, gpuNsPerItem, copyMs, launchMs }</code>. CPU time = items × cpuNsPerItem; GPU time = copyMs + launchMs + items × gpuNsPerItem (convert everything to milliseconds; 1 ms = 1e6 ns). Return <code>{ device, cpuMs, gpuMs }</code> with device <code>'cpu'</code> or <code>'gpu'</code> (CPU wins a tie).</p>`,
        starter: `function bestDevice(job) {
}

console.log(bestDevice({ items: 1000, cpuNsPerItem: 5, gpuNsPerItem: 0.01, copyMs: 2, launchMs: 0.02 }));
console.log(bestDevice({ items: 1e9, cpuNsPerItem: 5, gpuNsPerItem: 0.01, copyMs: 200, launchMs: 0.02 }));`,
        solution: `function bestDevice(job) {
  const cpuMs = job.items * job.cpuNsPerItem / 1e6;
  const gpuMs = job.copyMs + job.launchMs + job.items * job.gpuNsPerItem / 1e6;
  return { device: gpuMs < cpuMs ? 'gpu' : 'cpu', cpuMs, gpuMs };
}

console.log(bestDevice({ items: 1000, cpuNsPerItem: 5, gpuNsPerItem: 0.01, copyMs: 2, launchMs: 0.02 }));
console.log(bestDevice({ items: 1e9, cpuNsPerItem: 5, gpuNsPerItem: 0.01, copyMs: 200, launchMs: 0.02 }));`,
        tests: `
          test('small job stays on the CPU', () => assertEqual(bestDevice({ items: 1000, cpuNsPerItem: 5, gpuNsPerItem: 0.01, copyMs: 2, launchMs: 0.02 }).device, 'cpu'));
          test('big job goes to the GPU', () => assertEqual(bestDevice({ items: 1e9, cpuNsPerItem: 5, gpuNsPerItem: 0.01, copyMs: 200, launchMs: 0.02 }).device, 'gpu'));
          test('times in ms', () => { const r = bestDevice({ items: 1e6, cpuNsPerItem: 2, gpuNsPerItem: 1, copyMs: 1, launchMs: 0 }); assertEqual(r.cpuMs, 2); assertEqual(r.gpuMs, 2); assertEqual(r.device, 'cpu'); });
        `,
        hint: 'Divide nanoseconds by 1e6 to get milliseconds, then compare.'
      }
    ],
    quiz: [
      { q: 'GPGPU means…', options: ['Using the GPU for general parallel computing, not only graphics', 'A graphics card with two GPUs', 'A GPU benchmark', 'A type of VRAM'], answer: 0, explain: 'AI, science, media.' },
      { q: 'CUDA is…', options: ['NVIDIA\'s platform for programming its GPUs', 'A web standard', 'A video format', 'An Apple chip'], answer: 0, explain: 'It only runs on NVIDIA hardware.' },
      { q: 'Why is AI work suited to GPUs?', options: ['It is mostly huge matrix multiplications with independent outputs', 'It needs lots of branching', 'It runs on one thread', 'It stores files'], answer: 0, explain: 'Perfectly parallel maths.' },
      { q: 'What does a hardware video decoder do?', options: ['Plays compressed video using far less power than the CPU', 'Records audio', 'Speeds up the SSD', 'Draws 3D scenes'], answer: 0, explain: 'H.264, HEVC, AV1 and so on.' },
      { q: 'A small job of 100 items runs slower on the GPU than the CPU because…', options: ['Copying data and launching the kernel cost more than the work', 'GPUs cannot add', 'The GPU is turned off', 'The CPU has more cores'], answer: 0, explain: 'Overheads dominate small jobs.' },
      { q: 'The 3D widgets in this course draw using…', options: ['WebGL', 'CUDA', 'NVENC', 'ROCm'], answer: 0, explain: 'The browser\'s GPU API.' }
    ],
    project: {
      id: 'gpgpu-project',
      title: 'A kernel launcher',
      instructions: `<p>GPU programs launch a <b>kernel</b> over a grid of threads, organised in blocks. Write <code>launch(totalThreads, blockSize, kernel)</code>. It must call <code>kernel(globalId, blockId, threadInBlock)</code> once for every thread from 0 to <code>totalThreads − 1</code>, where <code>blockId = Math.floor(globalId / blockSize)</code> and <code>threadInBlock = globalId % blockSize</code>. Return the number of blocks launched (rounded up).</p>
        <p>Then use it to write <code>vectorAdd(a, b)</code> (output[i] = a[i] + b[i]) and <code>brighten(pixels, amount)</code> (add <code>amount</code> to each value, clamped to 0..255), each launching one thread per element with a block size of 256.</p>`,
      starter: `function launch(totalThreads, blockSize, kernel) {
}

function vectorAdd(a, b) {
}

function brighten(pixels, amount) {
}

console.log(vectorAdd([1, 2, 3], [10, 20, 30]), brighten([0, 100, 250], 10), launch(1000, 256, () => {}));`,
      solution: `function launch(totalThreads, blockSize, kernel) {
  for (let id = 0; id < totalThreads; id++) {      // a GPU runs these all at once
    kernel(id, Math.floor(id / blockSize), id % blockSize);
  }
  return Math.ceil(totalThreads / blockSize);
}

function vectorAdd(a, b) {
  const out = new Array(a.length);
  launch(a.length, 256, (i) => { out[i] = a[i] + b[i]; });
  return out;
}

function brighten(pixels, amount) {
  const out = new Array(pixels.length);
  launch(pixels.length, 256, (i) => { out[i] = Math.max(0, Math.min(255, pixels[i] + amount)); });
  return out;
}

console.log(vectorAdd([1, 2, 3], [10, 20, 30]), brighten([0, 100, 250], 10), launch(1000, 256, () => {}));`,
      tests: `
        test('blocks rounded up', () => assertEqual(launch(1000, 256, () => {}), 4));
        test('every thread runs once', () => { let n = 0; launch(700, 128, () => n++); assertEqual(n, 700); });
        test('block and thread ids', () => { const seen = []; launch(5, 2, (g, b, t) => seen.push(g + ':' + b + ':' + t)); assertEqual(seen.join(' '), '0:0:0 1:0:1 2:1:0 3:1:1 4:2:0'); });
        test('vector add', () => assertEqual(vectorAdd([1, 2, 3], [10, 20, 30]).join(), '11,22,33'));
        test('brighten clamps', () => assertEqual(brighten([0, 100, 250], 10).join(), '10,110,255'));
        test('darken clamps', () => assertEqual(brighten([5, 200], -10).join(), '0,190'));
      `,
      hint: 'launch is one loop over ids. vectorAdd and brighten create an output array and pass a small arrow function as the kernel.'
    }
  });
})();
