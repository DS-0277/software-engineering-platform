(function () {
  window.LESSONS.push({
    id: 'vram-and-graphics',
    title: 'VRAM, Integrated and Dedicated Graphics',
    summary: 'Where the GPU keeps its data: VRAM and why bandwidth matters, what fills it (frame buffers, textures, AI models), how much you need, integrated graphics versus a dedicated graphics card, unified memory on Apple Silicon and phones, and what is on a graphics card.',
    sections: [
      {
        heading: 'What VRAM is',
        html: `
          <p><b>VRAM</b> (video RAM) is the GPU's own memory. Thousands of cores working at once need a firehose of data, so VRAM is built for <b>bandwidth</b> (how many bytes per second) rather than size:</p>
          <table class="tbl">
            <tr><th>Memory</th><th>Typical bandwidth</th></tr>
            <tr><td>Laptop or desktop system RAM (DDR5, two channels)</td><td>about 60 to 120 GB/s</td></tr>
            <tr><td>A graphics card's GDDR6 or GDDR6X / GDDR7</td><td>about 300 GB/s to over 1 TB/s</td></tr>
            <tr><td>HBM stacked beside data-centre AI GPUs</td><td>several TB/s</td></tr>
          </table>
          <p>The extra speed comes from a very wide connection (a 256- or 384-bit bus instead of 128) and memory chips placed right around the GPU, or stacked next to it in the same package (<b>HBM</b>, high-bandwidth memory).</p>`
      },
      {
        heading: 'What fills VRAM',
        html: `
          <ul>
            <li><b>Frame buffers</b>: the images being drawn and shown. A 4K frame at 4 bytes per pixel is 3840 × 2160 × 4 ≈ 33 MB; games keep two or three, plus depth and effect buffers.</li>
            <li><b>Textures</b>: the images painted onto 3D surfaces. This is the big one: high-quality texture settings can need 6 to 12 GB or more.</li>
            <li><b>Geometry</b>: the vertices of every model in the scene.</li>
            <li><b>AI models</b>: a large language model's weights must fit in VRAM to run quickly. A model with 7 billion parameters at 2 bytes each needs about 14 GB.</li>
          </ul>
          <p>When VRAM runs out, data spills over to system RAM through the much slower PCIe connection. Frame rates drop sharply and stutter, so "not enough VRAM" is one of the main reasons games ask you to lower texture quality.</p>`
      },
      {
        heading: 'Integrated or dedicated graphics',
        html: `
          <table class="tbl">
            <tr><th></th><th><b>Integrated GPU</b> (iGPU)</th><th><b>Dedicated GPU</b> (graphics card, dGPU)</th></tr>
            <tr><td>Where</td><td>On the same chip as the CPU</td><td>A separate chip, on its own card (desktop) or its own area of the laptop board</td></tr>
            <tr><td>Memory</td><td>Shares system RAM</td><td>Its own VRAM</td></tr>
            <tr><td>Power</td><td>A few watts</td><td>50 to 450+ W</td></tr>
            <tr><td>Good for</td><td>Desktop, video, light games and editing</td><td>Modern games at high settings, 3D, heavy video work, AI</td></tr>
          </table>
          <p>Many gaming laptops have both and switch automatically: the iGPU for battery life, the dGPU when a game starts. On Windows you can pick per app in the graphics settings.</p>`
      },
      {
        heading: 'Unified memory',
        html: `
          <p>Phones and Apple Silicon Macs use <b>unified memory</b>: one pool of fast memory in the same package as the system on a chip, shared by the CPU, GPU and NPU. Nothing needs copying between "system RAM" and "VRAM", and the GPU can use most of the total. A Mac with 64 GB of unified memory can give its GPU far more memory than most graphics cards have, which is why such Macs are popular for running large AI models locally.</p>
          <p>The trade-off: the memory is soldered in and cannot be upgraded later, and its bandwidth, while high, is generally below a top graphics card's.</p>`
      },
      {
        heading: 'Anatomy of a graphics card',
        html: `
          <p>A desktop graphics card is almost a small computer of its own:</p>
          <ul>
            <li>The <b>GPU chip</b> in the middle, surrounded by <b>VRAM chips</b>.</li>
            <li><b>Voltage regulators</b> (VRMs) that turn 12 V into the low voltage the chip needs.</li>
            <li>A large <b>heatsink and fans</b>, often bigger than the card itself.</li>
            <li>A <b>PCIe x16</b> connector into the motherboard (Chapter 8), and extra <b>power connectors</b> from the power supply.</li>
            <li>Display outputs: <b>HDMI</b> and <b>DisplayPort</b>.</li>
          </ul>
          <p>Plug the monitor into the graphics card, not the motherboard, or the computer may quietly use the integrated GPU instead.</p>`
      }
    ],
    mistakes: [
      'Judging a graphics card only by VRAM size: the GPU chip and bandwidth matter as much.',
      'Plugging the monitor into the motherboard on a desktop with a graphics card.',
      'Thinking integrated graphics has its own memory: it shares system RAM.',
      'Expecting to upgrade unified memory later: it is part of the chip package.'
    ],
    recap: [
      'VRAM is the GPU\'s own memory, built for very high bandwidth (hundreds of GB/s to TB/s).',
      'Frame buffers, textures, geometry and AI model weights fill VRAM; running out causes stutter.',
      'Integrated GPUs share system RAM and save power; dedicated GPUs have their own VRAM and power.',
      'Unified memory lets CPU, GPU and NPU share one pool, without copying.',
      'A graphics card carries the GPU, VRAM, power regulation, cooling, a PCIe connector and display outputs.'
    ],
    exercises: [
      {
        id: 'vram-est',
        kind: 'estimate',
        title: 'Will the model fit?',
        instructions: '<p>An AI model has 13 billion parameters, stored at 2 bytes each. Roughly how many <b>GB</b> of VRAM do the weights alone need?</p>',
        answer: 26,
        range: [24, 28],
        unit: 'GB',
        steps: '13 billion × 2 bytes = 26 billion bytes ≈ <b>26 GB</b>. It would not fit on a 24 GB card without compression (quantisation, lesson 4).',
        hint: 'Parameters × bytes per parameter.'
      },
      {
        id: 'vram-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is the game stuttering?',
        instructions: '<p>A game runs smoothly on Medium textures but stutters badly on Ultra textures, even though the frame rate counter looks fine most of the time. The card has 6 GB of VRAM. What is the most likely cause?</p>',
        options: [
          { text: 'The CPU is too slow', why: 'Texture quality barely affects the CPU.' },
          { text: 'Ultra textures do not fit in 6 GB of VRAM, so data keeps spilling over PCIe to system RAM', why: 'Yes. Texture settings mainly cost VRAM.' },
          { text: 'The monitor is too small', why: 'Monitor size does not matter; resolution does.' },
          { text: 'The SSD is full', why: 'That affects loading, not steady stutter.' }
        ],
        answer: 1,
        hint: 'What does the texture setting mostly use?'
      },
      {
        id: 'vram-code',
        title: 'Frame buffer sizes',
        instructions: `<p>Write <code>frameBytes(width, height, bytesPerPixel = 4)</code> and <code>bufferMB(width, height, buffers, bytesPerPixel = 4)</code>, the memory in MB (1 MB = 1,000,000 bytes, rounded to one decimal place as a number) for <code>buffers</code> copies of the frame.</p>`,
        starter: `function frameBytes(width, height, bytesPerPixel = 4) {
}

function bufferMB(width, height, buffers, bytesPerPixel = 4) {
}

console.log(frameBytes(3840, 2160), bufferMB(3840, 2160, 3));`,
        solution: `function frameBytes(width, height, bytesPerPixel = 4) {
  return width * height * bytesPerPixel;
}

function bufferMB(width, height, buffers, bytesPerPixel = 4) {
  return Math.round(frameBytes(width, height, bytesPerPixel) * buffers / 1e5) / 10;
}

console.log(frameBytes(3840, 2160), bufferMB(3840, 2160, 3));`,
        tests: `
          test('4K frame', () => assertEqual(frameBytes(3840, 2160), 33177600));
          test('triple-buffered 4K', () => assertEqual(bufferMB(3840, 2160, 3), 99.5));
          test('HDR uses 8 bytes per pixel', () => assertEqual(frameBytes(1920, 1080, 8), 16588800));
          test('1080p double-buffered', () => assertEqual(bufferMB(1920, 1080, 2), 16.6));
        `,
        hint: 'width × height × bytes per pixel; divide by 1e6 for MB and round with Math.round(x * 10) / 10.'
      }
    ],
    quiz: [
      { q: 'VRAM is designed mainly for…', options: ['Huge capacity', 'Very high bandwidth', 'Keeping data with the power off', 'Low cost'], answer: 1, explain: 'Thousands of cores need data fast.' },
      { q: 'What usually takes the most VRAM in a game?', options: ['Textures', 'The sound', 'The save file', 'The menu'], answer: 0, explain: 'Texture quality is the main VRAM setting.' },
      { q: 'Integrated graphics…', options: ['Has its own GDDR memory', 'Shares system RAM and sits on the CPU chip', 'Needs a PCIe slot', 'Uses 300 W'], answer: 1, explain: 'Low power, shared memory.' },
      { q: 'What is unified memory?', options: ['One memory pool shared by CPU, GPU and NPU', 'Memory that never fails', 'A RAID setup', 'A type of SSD'], answer: 0, explain: 'Used in phones and Apple Silicon.' },
      { q: 'What happens when a game runs out of VRAM?', options: ['Nothing', 'Data spills to slower system RAM over PCIe, causing stutter', 'The screen turns off', 'The CPU takes over all graphics'], answer: 1, explain: 'Lower the texture setting.' },
      { q: 'On a desktop with a graphics card, the monitor should be plugged into…', options: ['The motherboard\'s video port', 'The graphics card', 'A USB port', 'Either; it makes no difference'], answer: 1, explain: 'Otherwise the iGPU may be used.' }
    ],
    project: {
      id: 'vram-project',
      title: 'A VRAM budget planner',
      instructions: `<p>Write <code>vramBudget(job)</code> for a job such as <code>{ width: 2560, height: 1440, buffers: 3, texturesGB: 5, modelParams: 0, bytesPerParam: 2, vramGB: 8 }</code>. Return <code>{ usedGB, freeGB, fits }</code>:</p>
        <ul>
          <li>frame buffers: width × height × 4 bytes × buffers</li>
          <li>textures: <code>texturesGB</code> × 1e9 bytes</li>
          <li>model: <code>modelParams</code> × <code>bytesPerParam</code> bytes</li>
          <li>plus a fixed 0.5 GB for the driver and system</li>
        </ul>
        <p>Use 1 GB = 1e9 bytes. Round <code>usedGB</code> and <code>freeGB</code> to two decimals (as numbers); <code>fits</code> is true when used ≤ available.</p>
        <p>Also write <code>maxTexturesGB(job)</code>: the largest whole number of GB of textures that still fits, with everything else unchanged (0 if nothing fits).</p>`,
      starter: `function vramBudget(job) {
}

function maxTexturesGB(job) {
}

const game = { width: 2560, height: 1440, buffers: 3, texturesGB: 5, modelParams: 0, bytesPerParam: 2, vramGB: 8 };
console.log(vramBudget(game), maxTexturesGB(game));`,
      solution: `const r2 = (x) => Math.round(x * 100) / 100;

function usedBytes(job) {
  const frames = job.width * job.height * 4 * job.buffers;
  return frames + job.texturesGB * 1e9 + job.modelParams * job.bytesPerParam + 0.5e9;
}

function vramBudget(job) {
  const used = usedBytes(job) / 1e9;
  return { usedGB: r2(used), freeGB: r2(job.vramGB - used), fits: used <= job.vramGB };
}

function maxTexturesGB(job) {
  const other = usedBytes({ ...job, texturesGB: 0 }) / 1e9;
  return Math.max(0, Math.floor(job.vramGB - other));
}

const game = { width: 2560, height: 1440, buffers: 3, texturesGB: 5, modelParams: 0, bytesPerParam: 2, vramGB: 8 };
console.log(vramBudget(game), maxTexturesGB(game));`,
      tests: `
        const game = { width: 2560, height: 1440, buffers: 3, texturesGB: 5, modelParams: 0, bytesPerParam: 2, vramGB: 8 };
        test('game budget', () => { const b = vramBudget(game); assertEqual(b.usedGB, 5.54); assertEqual(b.freeGB, 2.46); assertEqual(b.fits, true); });
        test('max textures', () => assertEqual(maxTexturesGB(game), 7));
        test('a 7B model in 12 GB fits', () => assertEqual(vramBudget({ width: 1920, height: 1080, buffers: 2, texturesGB: 0, modelParams: 7e9, bytesPerParam: 1, vramGB: 12 }).fits, true));
        test('a 13B model at 2 bytes does not fit in 24 GB', () => assertEqual(vramBudget({ width: 1920, height: 1080, buffers: 2, texturesGB: 0, modelParams: 13e9, bytesPerParam: 2, vramGB: 24 }).fits, false));
        test('nothing fits', () => assertEqual(maxTexturesGB({ ...game, vramGB: 0.4 }), 0));
      `,
      hint: 'Add up all the bytes, divide by 1e9. For maxTexturesGB, work out the usage with zero textures and floor what is left.'
    }
  });
})();
