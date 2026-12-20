(function () {
  window.LESSONS.push({
    id: 'power',
    title: 'Power: Supplies, Chargers and Batteries',
    summary: 'Where a computer\'s energy comes from: how a power supply turns mains AC into the DC voltages parts need, watts, volts and amps, sizing a PSU and the 80 Plus efficiency ratings, the connectors, laptop chargers and batteries (Wh versus mAh, battery health), and protecting against power cuts with a UPS.',
    sections: [
      {
        heading: 'Volts, amps and watts',
        html: `
          <ul>
            <li><b>Voltage</b> (volts, V) is the electrical "pressure".</li>
            <li><b>Current</b> (amps, A) is how much charge flows.</li>
            <li><b>Power</b> (watts, W) is the rate energy is used: <b>W = V × A</b>.</li>
            <li><b>Energy</b> is power over time: watt-hours (Wh). A 100 W computer running for 10 hours uses 1,000 Wh = 1 kWh, the unit on your electricity bill.</li>
          </ul>
          <p>Computer chips run on low DC voltages (around 1 V for a CPU core) but at high currents, while the wall socket supplies high-voltage AC (230 V in Europe, 120 V in North America). Something has to convert.</p>`
      },
      {
        heading: 'The power supply',
        html: `
          <p>A desktop\'s <b>power supply unit</b> (PSU) converts mains AC into steady DC:</p>
          <ul>
            <li><b>12 V</b>: the main rail, used by the CPU and graphics card (each has its own VRMs to step down further) and fans.</li>
            <li><b>5 V</b> and <b>3.3 V</b>: USB ports, SATA drives and some chips.</li>
          </ul>
          <p>Inside, it rectifies AC to DC, switches it at high frequency through a small transformer, and smooths the output. It also protects the computer: it shuts off on short circuits, over-voltage, overload and overheating.</p>
          <p><b>Connectors</b>: the 24-pin main motherboard plug, one or two 8-pin <b>EPS</b> CPU plugs, 8-pin <b>PCIe</b> plugs or the newer 16-pin <b>12V-2×6</b> (up to 600 W) for graphics cards, and SATA power for drives. <b>Modular</b> PSUs let you attach only the cables you need.</p>`
      },
      {
        heading: 'Sizing and efficiency',
        html: `
          <p>Add up the maximum power of the parts, then add headroom (about 30 to 50%), because PSUs are most efficient at around half load, run quieter, and modern graphics cards have brief power spikes:</p>
          <table class="tbl">
            <tr><th>Build</th><th>Typical peak draw</th><th>Sensible PSU</th></tr>
            <tr><td>Office PC, built-in graphics</td><td>~100 W</td><td>300 to 450 W</td></tr>
            <tr><td>Mid-range gaming PC</td><td>~400 W</td><td>650 W</td></tr>
            <tr><td>High-end GPU (~450 W) + fast CPU</td><td>~750 W</td><td>1,000 W or more</td></tr>
          </table>
          <p>No converter is perfect: some power becomes heat. The <b>80 Plus</b> ratings (White, Bronze, Silver, Gold, Platinum, Titanium) certify efficiency from at least 80% up to about 94%. At 400 W of output, a Bronze unit (~85%) draws about 470 W from the wall; a Platinum unit (~92%) about 435 W.</p>`,
        examples: [
          {
            code: `const parts = { cpu: 125, gpu: 285, motherboard: 50, ram: 10, ssd: 8, fans: 12 };
const load = Object.values(parts).reduce((a, b) => a + b, 0);
const recommended = Math.ceil(load * 1.4 / 50) * 50;     // 40% headroom, round up to 50 W
console.log('Peak load:', load, 'W  ->  choose about', recommended, 'W');
for (const [rating, eff] of [['Bronze', 0.85], ['Gold', 0.90], ['Platinum', 0.92]])
  console.log(rating.padEnd(9), 'draws', Math.round(load / eff), 'W from the wall');`
          }
        ]
      },
      {
        heading: 'Laptop chargers and batteries',
        html: `
          <p>A laptop charger is a power supply in a brick, usually USB-C PD today (lesson 4). Inside the laptop, a charging chip decides how much goes into the battery and how much runs the computer.</p>
          <p>Battery capacity is energy, best measured in <b>watt-hours</b>. Phones often quote <b>milliamp-hours</b>, which only make sense with the voltage: Wh = mAh × V ÷ 1000. A 5,000 mAh phone battery at 3.85 V holds about 19 Wh; a typical laptop battery holds 50 to 100 Wh. (Airlines allow batteries up to 100 Wh in cabin bags.)</p>
          <p><b>Battery life ≈ capacity (Wh) ÷ average power (W)</b>. A 60 Wh laptop using 6 W for writing lasts about 10 hours; gaming at 60 W, about 1 hour.</p>
          <p>Lithium-ion batteries wear out with <b>charge cycles</b> and heat, typically keeping about 80% of their capacity after 500 to 1,000 full cycles. Keeping them cool and avoiding sitting at 100% for long (many devices offer an 80% charge limit) helps them last.</p>`
      },
      {
        heading: 'Power cuts and surges',
        html: `
          <p>A sudden power cut can lose unsaved work and, in rare cases, corrupt files being written (journaling, Chapter 7, makes this much less likely). A <b>UPS</b> (uninterruptible power supply) has a battery that takes over instantly, giving a few minutes to save and shut down; it can signal the computer to shut down by itself. Network storage boxes and servers should always have one.</p>
          <p>A <b>surge protector</b> strip absorbs voltage spikes, for example from lightning nearby. Laptops are naturally protected from cuts by their own battery.</p>`
      }
    ],
    mistakes: [
      'Buying the cheapest, unbranded PSU: a failing PSU can damage other parts.',
      'Choosing a PSU with no headroom, so it runs hot and loud at full load or trips on GPU spikes.',
      'Comparing batteries by mAh across devices with different voltages: compare watt-hours.',
      'Not pushing the 16-pin GPU power plug fully in: a loose plug can overheat.'
    ],
    recap: [
      'W = V × A; energy is Wh. Chips need low DC voltage at high current.',
      'The PSU turns AC into 12 V, 5 V and 3.3 V DC and protects against faults.',
      'Size the PSU with 30 to 50% headroom; 80 Plus ratings measure efficiency.',
      'Battery life ≈ Wh ÷ W; Wh = mAh × V ÷ 1000; batteries wear with cycles and heat.',
      'A UPS keeps a computer running through short power cuts.'
    ],
    exercises: [
      {
        id: 'psu-est',
        kind: 'estimate',
        title: 'How long will it last?',
        instructions: '<p>A laptop has a 72 Wh battery. Watching video it draws about 8 W. About how many <b>hours</b> will it last?</p>',
        answer: 9,
        range: [8, 10],
        unit: 'hours',
        steps: '72 Wh ÷ 8 W = <b>9 hours</b>.',
        hint: 'Watt-hours divided by watts gives hours.'
      },
      {
        id: 'psu-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Pick a power supply',
        instructions: '<p>Omar\'s parts add up to a peak of about 480 W. Which power supply is the best choice?</p>',
        options: [
          { text: '750 W, 80 Plus Gold, from a known brand', why: 'About 55% headroom, efficient, and it will run quietly near half load.' },
          { text: '500 W, no efficiency rating, very cheap', why: 'Almost no headroom and unknown quality: a risk to every part.' },
          { text: '1,600 W Titanium', why: 'Works, but very expensive and less efficient at such a low load.' },
          { text: '450 W Platinum', why: 'Efficient, but below the peak draw.' }
        ],
        answer: 0,
        hint: 'Aim for 30 to 50% above the peak, from a reputable maker.'
      },
      {
        id: 'psu-code',
        title: 'Battery and PSU maths',
        instructions: `<p>Write three functions:</p>
          <ul>
            <li><code>wh(mAh, volts)</code>: watt-hours, rounded to one decimal.</li>
            <li><code>hours(whCap, watts)</code>: battery life in hours, rounded to one decimal.</li>
            <li><code>psuSize(parts)</code>: given an object of part names to peak watts, return the sum × 1.4 rounded <b>up</b> to the next multiple of 50.</li>
          </ul>`,
        starter: `function wh(mAh, volts) {
}

function hours(whCap, watts) {
}

function psuSize(parts) {
}

console.log(wh(5000, 3.85), hours(60, 7), psuSize({ cpu: 125, gpu: 285, rest: 80 }));`,
        solution: `function wh(mAh, volts) {
  return Math.round(mAh * volts / 1000 * 10) / 10;
}

function hours(whCap, watts) {
  return Math.round(whCap / watts * 10) / 10;
}

function psuSize(parts) {
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return Math.ceil(total * 1.4 / 50) * 50;
}

console.log(wh(5000, 3.85), hours(60, 7), psuSize({ cpu: 125, gpu: 285, rest: 80 }));`,
        tests: `
          test('phone battery', () => assertEqual(wh(5000, 3.85), 19.3));
          test('laptop hours', () => assertEqual(hours(60, 7), 8.6));
          test('PSU size', () => assertEqual(psuSize({ cpu: 125, gpu: 285, rest: 80 }), 700));
          test('exact multiple stays', () => assertEqual(psuSize({ a: 250 }), 350));
        `,
        hint: 'Wh = mAh × V ÷ 1000. For the PSU, Math.ceil(x / 50) * 50 rounds up.'
      }
    ],
    quiz: [
      { q: 'Power in watts equals…', options: ['Volts + amps', 'Volts × amps', 'Amps ÷ volts', 'Watt-hours × hours'], answer: 1, explain: 'W = V × A.' },
      { q: 'The main rail that feeds the CPU and graphics card is…', options: ['3.3 V', '5 V', '12 V', '230 V'], answer: 2, explain: 'VRMs then step it down.' },
      { q: 'An 80 Plus Gold rating describes…', options: ['How many watts it gives', 'How efficiently it converts power', 'The cable colour', 'The fan size'], answer: 1, explain: 'About 90% at typical loads.' },
      { q: 'Why choose a PSU bigger than the peak draw?', options: ['Headroom for spikes, efficiency near half load and quieter running', 'Bigger is always faster', 'To charge phones', 'It is required by law'], answer: 0, explain: '30 to 50% headroom.' },
      { q: 'A 4,000 mAh battery at 3.8 V holds about…', options: ['15 Wh', '4 Wh', '40 Wh', '152 Wh'], answer: 0, explain: '4000 × 3.8 ÷ 1000 = 15.2 Wh.' },
      { q: 'A UPS…', options: ['Speeds up the CPU', 'Keeps the computer powered for a few minutes during a power cut', 'Charges USB devices faster', 'Replaces the PSU'], answer: 1, explain: 'Time to save and shut down.' }
    ],
    project: {
      id: 'psu-project',
      title: 'Power budget planner',
      instructions: `<p>Write <code>plan(parts, ratingEff, hoursPerDay, pricePerKWh)</code>. <code>parts</code> is an array of <code>{ name, peak, typical }</code> watts. Return an object:</p>
        <ul>
          <li><code>peak</code>: total peak watts;</li>
          <li><code>psu</code>: peak × 1.4 rounded up to a multiple of 50;</li>
          <li><code>wall</code>: typical total ÷ efficiency, rounded to whole watts (what the computer draws from the socket in normal use);</li>
          <li><code>yearlyCost</code>: wall watts × hours per day × 365 ÷ 1000 × price per kWh, rounded to 2 decimals.</li>
        </ul>`,
      starter: `function plan(parts, ratingEff, hoursPerDay, pricePerKWh) {
}

console.log(plan([
  { name: 'cpu', peak: 125, typical: 40 },
  { name: 'gpu', peak: 285, typical: 60 },
  { name: 'rest', peak: 80, typical: 35 }
], 0.9, 6, 0.30));`,
      solution: `function plan(parts, ratingEff, hoursPerDay, pricePerKWh) {
  const sum = (k) => parts.reduce((a, p) => a + p[k], 0);
  const peak = sum('peak');
  const psu = Math.ceil(peak * 1.4 / 50) * 50;
  const wall = Math.round(sum('typical') / ratingEff);
  const yearlyCost = Math.round(wall * hoursPerDay * 365 / 1000 * pricePerKWh * 100) / 100;
  return { peak, psu, wall, yearlyCost };
}

console.log(plan([
  { name: 'cpu', peak: 125, typical: 40 },
  { name: 'gpu', peak: 285, typical: 60 },
  { name: 'rest', peak: 80, typical: 35 }
], 0.9, 6, 0.30));`,
      tests: `
        const parts = [{ name: 'cpu', peak: 125, typical: 40 }, { name: 'gpu', peak: 285, typical: 60 }, { name: 'rest', peak: 80, typical: 35 }];
        const r = plan(parts, 0.9, 6, 0.30);
        test('peak', () => assertEqual(r.peak, 490));
        test('psu', () => assertEqual(r.psu, 700));
        test('wall', () => assertEqual(r.wall, 150));
        test('yearly cost', () => assertEqual(r.yearlyCost, 98.55));
      `,
      hint: 'Write a small sum helper for a field, then follow the four formulas.'
    }
  });
})();
