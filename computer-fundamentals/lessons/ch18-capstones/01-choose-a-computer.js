(function () {
  window.LESSONS.push({
    id: 'choose-a-computer',
    title: 'Capstone: Choose the Right Computer',
    summary: 'Put the hardware chapters to work: turn what a person actually does into a specification (CPU, memory, storage, graphics, screen, ports, battery), read a real spec sheet without being fooled by marketing, and justify a choice within a budget.',
    sections: [
      {
        heading: 'Start from the person, not the parts',
        html: `
          <p>The right computer depends on <b>what it will be used for</b>. Before looking at any product, write down:</p>
          <ul>
            <li>The main tasks and the heaviest one (email and web? photo editing? games? programming with VMs and containers?).</li>
            <li>Where it is used: one desk, or carried every day (weight, battery, screen size)?</li>
            <li>Which operating system and which must-have apps (Chapter 11).</li>
            <li>What it must connect to: monitors, cameras, drives, a dock (Chapter 8).</li>
            <li>The budget, and how many years it should last.</li>
          </ul>
          <p>Then map each need to the part that serves it, using what you know about bottlenecks (Chapter 17).</p>`
      },
      {
        heading: 'From needs to a specification',
        html: `
          <table class="tbl">
            <tr><th>Part</th><th>What to look for</th><th>Chapters</th></tr>
            <tr><td><b>CPU</b></td><td>Recent generation matters more than GHz. More cores for video export, compiling and VMs; strong single-core speed for everyday snappiness.</td><td>4</td></tr>
            <tr><td><b>Memory</b></td><td>8 GB for light use, 16 GB as a comfortable default, 32 GB+ for VMs, big projects and heavy creative work. Check whether it can be upgraded later.</td><td>6</td></tr>
            <tr><td><b>Storage</b></td><td>Always an SSD (NVMe if possible). 256 GB fills up fast; 512 GB to 1 TB is safer. Plus a backup drive or cloud backup.</td><td>7</td></tr>
            <tr><td><b>Graphics</b></td><td>Integrated is fine for most people. A dedicated GPU (with enough VRAM) for games, 3D, and local AI models.</td><td>5</td></tr>
            <tr><td><b>Screen</b></td><td>Size, resolution, brightness and panel type; refresh rate for games.</td><td>9</td></tr>
            <tr><td><b>Ports and wireless</b></td><td>USB-C with display and charging support, Thunderbolt for docks, Wi-Fi 6 or newer.</td><td>8, 15</td></tr>
            <tr><td><b>Battery and weight</b></td><td>Real-world hours from reviews, not the box. Efficient chips (ARM SoCs) often last much longer.</td><td>5</td></tr>
          </table>`
      },
      {
        heading: 'Reading a spec sheet honestly',
        html: `
          <ul>
            <li><b>"Up to"</b> means best case. "Up to 5 GHz" is a short boost on one core; "up to 18 hours" is a dim screen playing video.</li>
            <li><b>Model numbers matter more than brand names.</b> Two "Core i7" laptops from different years can differ by 2×.</li>
            <li><b>Storage in GB</b> is decimal, so a "512 GB" SSD shows about 476 GB in Windows (Chapter 2).</li>
            <li><b>"16 GB total, 8 GB soldered"</b> and single-channel memory can be slower than it sounds.</li>
            <li><b>A cheap laptop with a big number in one place</b> (e.g. 1 TB hard drive) often hides a weak part elsewhere (a slow hard drive instead of an SSD).</li>
            <li>Read two or three independent reviews and look for measured results: benchmarks, battery tests, temperatures and fan noise.</li>
          </ul>`
      },
      {
        heading: 'Making the trade-off',
        html: `
          <p>Budgets force choices. Spend first on the part that matches the person\'s <b>bottleneck</b>, then on what cannot be upgraded later (CPU, soldered RAM, screen, build quality). Storage can be extended with external drives; RAM often cannot on modern laptops.</p>
          <p>Write the decision down as a short recommendation: the choice, the two or three reasons, what you traded away, and what to buy later if needed. That is exactly the kind of reasoning an IT professional is paid for.</p>`
      }
    ],
    mistakes: [
      'Choosing by brand or "i7" label instead of the actual model and year.',
      'Buying 8 GB of soldered RAM for someone who runs VMs.',
      'Trusting "up to" battery and clock numbers.',
      'Spending on a big hard drive instead of an SSD.',
      'Ignoring ports and then needing a pile of adapters.'
    ],
    recap: [
      'Start from tasks, place, OS, connections, budget and lifespan.',
      'Map needs to parts: CPU, RAM, SSD, GPU, screen, ports, battery.',
      'Be sceptical of "up to" numbers; read measured reviews.',
      'Spend on the bottleneck and on what cannot be upgraded.',
      'Write a short, reasoned recommendation.'
    ],
    exercises: [
      {
        id: 'cbuy-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which part matters most?',
        instructions: '<p>For each person, which part deserves the biggest share of the budget?</p>',
        buckets: ['CPU cores', 'Lots of RAM', 'Dedicated GPU', 'Battery and weight'],
        items: [
          { text: 'A YouTuber exporting 4K videos daily', bucket: 'CPU cores', why: 'Exporting is CPU-heavy (plus hardware encoders).' },
          { text: 'A developer running three VMs and many containers', bucket: 'Lots of RAM', why: 'Each VM needs its own memory.' },
          { text: 'A student who games in the evenings', bucket: 'Dedicated GPU', why: 'Games are GPU-bound.' },
          { text: 'A sales rep on trains all day, using email and slides', bucket: 'Battery and weight', why: 'The workload is light; mobility matters.' },
          { text: 'A designer who runs local AI image models', bucket: 'Dedicated GPU', why: 'Needs a GPU with plenty of VRAM.' },
          { text: 'A data analyst with huge spreadsheets and 60 tabs', bucket: 'Lots of RAM', why: 'Memory pressure is the bottleneck.' }
        ],
        hint: 'What is each person\'s heaviest task, and what limits it?'
      },
      {
        id: 'cbuy-code',
        title: 'Score the laptops',
        instructions: `<p>Laptops are <code>{ name, price, ramGB, ssdGB, gpu, batteryH }</code>. A person\'s needs are <code>{ budget, minRam, minSsd, needGpu, minBattery }</code>. Write <code>fits(laptop, needs)</code> returning true when the laptop meets every need (price ≤ budget, RAM and SSD at least the minimum, a GPU if needed, battery at least the minimum). Then write <code>pick(laptops, needs)</code> returning the name of the <b>cheapest</b> laptop that fits, or <code>null</code>.</p>`,
        starter: `function fits(laptop, needs) {
}

function pick(laptops, needs) {
}

const shop = [
  { name: 'Air 13', price: 999, ramGB: 16, ssdGB: 512, gpu: false, batteryH: 15 },
  { name: 'Gamer 15', price: 1299, ramGB: 16, ssdGB: 1000, gpu: true, batteryH: 5 },
  { name: 'Budget 14', price: 449, ramGB: 8, ssdGB: 256, gpu: false, batteryH: 8 }
];
console.log(pick(shop, { budget: 1100, minRam: 16, minSsd: 512, needGpu: false, minBattery: 10 }));`,
        solution: `function fits(laptop, needs) {
  return laptop.price <= needs.budget
    && laptop.ramGB >= needs.minRam
    && laptop.ssdGB >= needs.minSsd
    && (!needs.needGpu || laptop.gpu)
    && laptop.batteryH >= needs.minBattery;
}

function pick(laptops, needs) {
  let best = null;
  for (const l of laptops) {
    if (fits(l, needs) && (!best || l.price < best.price)) best = l;
  }
  return best ? best.name : null;
}

const shop = [
  { name: 'Air 13', price: 999, ramGB: 16, ssdGB: 512, gpu: false, batteryH: 15 },
  { name: 'Gamer 15', price: 1299, ramGB: 16, ssdGB: 1000, gpu: true, batteryH: 5 },
  { name: 'Budget 14', price: 449, ramGB: 8, ssdGB: 256, gpu: false, batteryH: 8 }
];
console.log(pick(shop, { budget: 1100, minRam: 16, minSsd: 512, needGpu: false, minBattery: 10 }));`,
        tests: `
          const shop = [{ name: 'Air 13', price: 999, ramGB: 16, ssdGB: 512, gpu: false, batteryH: 15 }, { name: 'Gamer 15', price: 1299, ramGB: 16, ssdGB: 1000, gpu: true, batteryH: 5 }, { name: 'Budget 14', price: 449, ramGB: 8, ssdGB: 256, gpu: false, batteryH: 8 }];
          test('traveller', () => assertEqual(pick(shop, { budget: 1100, minRam: 16, minSsd: 512, needGpu: false, minBattery: 10 }), 'Air 13'));
          test('gamer', () => assertEqual(pick(shop, { budget: 1500, minRam: 16, minSsd: 512, needGpu: true, minBattery: 0 }), 'Gamer 15'));
          test('cheapest that fits', () => assertEqual(pick(shop, { budget: 2000, minRam: 8, minSsd: 256, needGpu: false, minBattery: 0 }), 'Budget 14'));
          test('nothing fits', () => assertEqual(pick(shop, { budget: 400, minRam: 8, minSsd: 128, needGpu: false, minBattery: 0 }), null));
          test('fits', () => assertEqual(fits(shop[2], { budget: 500, minRam: 16, minSsd: 128, needGpu: false, minBattery: 0 }), false));
        `,
        hint: 'fits is one big AND; pick keeps the cheapest fitting laptop.'
      }
    ],
    quiz: [
      { q: 'What should you decide first when choosing a computer?', options: ['The brand', 'What the person will use it for', 'The colour', 'The CPU\'s GHz'], answer: 1, explain: 'Needs first, then parts.' },
      { q: 'A developer runs several VMs. Which matters most?', options: ['Screen brightness', 'Plenty of RAM', 'A big hard drive', 'Speakers'], answer: 1, explain: 'Each VM needs its own memory.' },
      { q: '"Battery: up to 18 hours" means…', options: ['Guaranteed 18 hours', 'Best case under light, ideal conditions', '18 hours of gaming', 'Nothing'], answer: 1, explain: 'Check measured reviews.' },
      { q: 'Which is harder to upgrade later on most modern laptops?', options: ['External storage', 'Soldered RAM', 'A USB mouse', 'Cloud storage'], answer: 1, explain: 'Choose enough RAM at purchase.' },
      { q: 'Why can two "Core i7" laptops perform very differently?', options: ['They cannot', 'Different generations and models share the same label', 'Different colours', 'Different keyboards'], answer: 1, explain: 'Check the exact model and year.' }
    ],
    project: {
      id: 'cbuy-project',
      kind: 'decision',
      title: 'Three recommendations',
      instructions: '<p>Recommend a computer specification (not a brand) for each person, within budget, with reasons and what you traded away:<br>1. A retired teacher: video calls, photos of grandchildren, email. £500.<br>2. A computer science student: programming, Linux VMs, Docker, some gaming. £1,200.<br>3. A small architecture office PC for 3D models and rendering. £2,000.</p>',
      prompts: [
        { label: 'Retired teacher', rows: 3 },
        { label: 'CS student', rows: 3 },
        { label: 'Architecture office', rows: 3 }
      ],
      checklist: [
        'Each spec covers CPU, RAM, storage, GPU, screen and ports',
        'Specs match each person\'s bottleneck',
        'Within budget',
        'Names what was traded away',
        'Mentions backup and anything to add later'
      ],
      model: '<p><b>Teacher (£500):</b> recent efficient CPU, 8 GB RAM, 256 to 512 GB SSD, good 1080p webcam and microphone, bright 14 to 15 inch screen. Traded: no GPU, modest CPU. Add cloud photo backup.</p><p><b>Student (£1,200):</b> 8-core CPU, 32 GB RAM (VMs and containers), 1 TB NVMe SSD, a mid-range dedicated GPU, Wi-Fi 6E, USB-C with display output. Traded: weight and battery life. Linux-friendly hardware.</p><p><b>Architecture (£2,000):</b> desktop tower: 12+ core CPU, 64 GB RAM, 2 TB NVMe plus a backup drive, a strong GPU with 12+ GB VRAM, 27 inch colour-accurate monitor. Traded: portability. Upgradeable later.</p>',
      hint: 'For each, name the heaviest task first.'
    }
  });
})();
