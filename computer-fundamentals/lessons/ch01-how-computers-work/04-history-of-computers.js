(function () {
  var moore = `// Moore's law: the count doubles every \`years\` years
function mooreEstimate(startCount, startYear, year, years) {
  return startCount * Math.pow(2, (year - startYear) / years);
}`;

  window.LESSONS.push({
    id: 'history-of-computers',
    title: 'A Short History of Computing',
    summary: 'From the abacus and punched cards to Babbage, Lovelace and Turing, the first electronic computers, transistors and chips, personal computers, the web and smartphones. Moore\'s law, why it turned computers into multi-core machines, and where it stands today.',
    sections: [
      {
        heading: 'Before electronics',
        html: `
          <p>People have built tools to help with counting for thousands of years:</p>
          <ul>
            <li>The <b>abacus</b> (used for over 2,000 years) stores numbers as bead positions.</li>
            <li>In 1642 Blaise Pascal built a <b>mechanical calculator</b> with gears that could add and subtract.</li>
            <li>In 1804 Joseph-Marie Jacquard made a <b>loom controlled by punched cards</b>: change the cards and the loom weaves a different pattern. A program, made of holes.</li>
            <li>In the 1830s Charles Babbage designed the <b>Analytical Engine</b>: a steam-powered, general-purpose computer with a "mill" (a processor), a "store" (memory) and punched-card programs. It was never finished.</li>
            <li>In 1843 <b>Ada Lovelace</b> published a method for the Analytical Engine to compute Bernoulli numbers, often called the first computer program, and saw that such a machine could work on music or symbols, not only numbers.</li>
            <li>In 1890 Herman Hollerith's <b>punched-card tabulators</b> counted the US census in a fraction of the usual time. His company later became IBM.</li>
          </ul>`
      },
      {
        heading: 'The first electronic computers',
        html: `
          <p>In 1936 <b>Alan Turing</b> described a simple imaginary machine (now called a <i>Turing machine</i>) and showed that one machine could carry out any procedure that can be written as steps. Every computer you use is, in this sense, a Turing machine with a finite memory.</p>
          <p>The Second World War turned the theory into hardware:</p>
          <ul>
            <li><b>Colossus</b> (1943 to 1944, Britain) used about 2,000 vacuum tubes to help break German codes.</li>
            <li><b>ENIAC</b> (1945, USA) filled a room, used about 18,000 vacuum tubes, and was programmed by rewiring.</li>
            <li>The <b>Manchester Baby</b> (1948) was the first to run a program stored in its own memory, followed by EDSAC (1949) and many others.</li>
          </ul>
          <p>Vacuum tubes were glass bulbs that acted as electronic switches. They were hot, power-hungry and burned out often. Something better was needed.</p>`
      },
      {
        heading: 'Transistors and chips',
        html: `
          <ul>
            <li>In 1947, at Bell Labs, John Bardeen, Walter Brattain and William Shockley built the first <b>transistor</b>: a tiny switch made of a semiconductor, with no glass and no heated filament.</li>
            <li>In 1958 and 1959, Jack Kilby and Robert Noyce independently invented the <b>integrated circuit</b> (the "chip"): many transistors and their wiring made together on one piece of silicon.</li>
            <li>In 1971 Intel released the <b>4004</b>, the first commercial microprocessor: a whole CPU on one chip, with about 2,300 transistors.</li>
          </ul>
          <p>Chapter 3 shows how transistors, used as switches, build logic gates, adders and memory. Everything after this point in history is, at heart, more transistors on each chip.</p>`
      },
      {
        heading: 'Personal computers to smartphones',
        html: `
          <p>Cheap microprocessors moved computers from rooms to desks to pockets. Click through the timeline below for the milestones, including:</p>
          <ul>
            <li>1975 Altair 8800, 1977 Apple II, 1981 IBM PC: computers for homes and offices.</li>
            <li>1984 Apple Macintosh and 1985 Windows 1.0: windows, icons and a mouse for everyone.</li>
            <li>1991 Linux and the World Wide Web.</li>
            <li>2007 iPhone and 2008 Android: the computer in your pocket.</li>
            <li>2006 onwards: cloud computing; 2020 Apple M1 brings phone-style chips to laptops; the 2020s: chips built for AI.</li>
          </ul>`
      },
      {
        heading: "Moore's law and its limits",
        html: `
          <p>In 1965 Gordon Moore (later a co-founder of Intel) noticed that the number of transistors on a chip was doubling every year, and in 1975 revised it to <b>every two years</b>. This became known as <b>Moore's law</b>. It is an observation about industry progress, not a law of physics, but it held remarkably well for about 50 years:</p>
          <pre class="code-block">count in a later year ≈ starting count × 2 ^ ((years passed) ÷ 2)</pre>
          <p>From 2,300 transistors in 1971, 25 doublings (50 years) gives about <b>77 billion</b>, which is close to the largest chips around 2021. Explore the real numbers in the 3D chart below, and try the linear scale to see why such charts always use a logarithmic one.</p>
          <p>Two big changes came from the limits of this progress:</p>
          <ul>
            <li>Until about 2005, smaller transistors also used less power each (<b>Dennard scaling</b>), so clock speeds climbed every year. Then leakage and heat stopped that. Clock speeds have stayed around 3 to 5 GHz since, and designers spent the extra transistors on <b>more cores</b> (Chapter 4) instead.</li>
            <li>Today transistors are only a few dozen atoms across in places. Progress continues more slowly, by stacking chips in 3D, joining several smaller dies ("chiplets"), and building <b>specialised processors</b> such as GPUs and AI accelerators (Chapter 5).</li>
          </ul>`,
        examples: [
          {
            code: moore + `

console.log('1981:', Math.round(mooreEstimate(2300, 1971, 1981, 2)));
console.log('2001:', Math.round(mooreEstimate(2300, 1971, 2001, 2)).toLocaleString());
console.log('2021:', (mooreEstimate(2300, 1971, 2021, 2) / 1e9).toFixed(1), 'billion');`
          }
        ]
      }
    ],
    mistakes: [
      'Thinking Moore\'s law is about speed: it is about the number of transistors on a chip.',
      'Believing clock speeds still double: they stalled around 2005; the extra transistors went into cores and specialised units.',
      'Plotting fast-growing numbers on a linear scale: everything before the last few years looks like zero.',
      'Thinking the first computers were stored-program machines: ENIAC was programmed by rewiring.'
    ],
    recap: [
      'Punched cards (Jacquard, Hollerith) and Babbage\'s Analytical Engine came long before electronics; Ada Lovelace wrote the first published program.',
      'Turing (1936) described the universal machine; Colossus, ENIAC and the Manchester Baby made it real in the 1940s.',
      'The transistor (1947), the integrated circuit (1958 to 1959) and the microprocessor (1971) made computers small and cheap.',
      'PCs, graphical interfaces, the web and smartphones followed as chips got cheaper.',
      'Moore\'s law: transistor counts doubled about every two years. When clock speeds stalled, the extra transistors went into more cores and specialised chips.'
    ],
    exercises: [
      {
        id: 'hist-order',
        kind: 'scenario',
        type: 'order',
        title: 'Put history in order',
        instructions: '<p>Order these milestones from earliest to latest.</p>',
        items: ['Jacquard\'s punched-card loom', 'Ada Lovelace\'s program for the Analytical Engine', 'Turing\'s universal machine paper', 'ENIAC', 'The first transistor', 'The Intel 4004 microprocessor', 'The IBM PC', 'The first iPhone'],
        hint: '1804, 1843, 1936, 1945, 1947, 1971, 1981, 2007.'
      },
      {
        id: 'hist-estimate',
        kind: 'estimate',
        title: 'Forty years of doubling',
        instructions: '<p>A chip from 1980 has <b>30,000</b> transistors. If the count doubles every 2 years, about how many <b>millions</b> of transistors would a chip have in 2020?</p>',
        answer: 31457,
        range: [28000, 35000],
        unit: 'million',
        steps: '40 years ÷ 2 = 20 doublings. 2^20 ≈ 1,048,576. 30,000 × 1,048,576 ≈ 31.5 billion = about <b>31,000 million</b>. Real chips in 2020 ranged from a few billion to about 50 billion, so the rule was close.',
        hint: 'Count the doublings first, then multiply.'
      },
      {
        id: 'hist-why',
        kind: 'scenario',
        type: 'choice',
        title: 'Why so many cores?',
        instructions: '<p>Around 2005, chip makers stopped raising clock speeds much and started putting several cores on each chip. Why?</p>',
        options: [
          { text: 'Moore\'s law stopped completely', why: 'Transistor counts kept growing; that is what paid for the extra cores.' },
          { text: 'Faster clocks made chips too hot and power-hungry, so extra transistors went into more cores instead', why: 'Yes. Dennard scaling ended, so higher clocks meant too much heat.' },
          { text: 'Software could not use faster clocks', why: 'All software benefits from a faster clock; the problem was heat.' },
          { text: 'Customers asked for more cores', why: 'It was a physics and power limit, not marketing.' }
        ],
        answer: 1,
        hint: 'Think about power and heat.'
      }
    ],
    quiz: [
      { q: 'Who wrote what is often called the first computer program?', options: ['Alan Turing', 'Ada Lovelace', 'Charles Babbage', 'Grace Hopper'], answer: 1, explain: 'In 1843, for the Analytical Engine.' },
      { q: 'What replaced vacuum tubes as electronic switches?', options: ['Gears', 'Transistors', 'Punched cards', 'Relays'], answer: 1, explain: 'Invented at Bell Labs in 1947.' },
      { q: 'The Intel 4004 (1971) was the first commercial…', options: ['Microprocessor', 'Hard drive', 'Smartphone', 'Web browser'], answer: 0, explain: 'A whole CPU on one chip, about 2,300 transistors.' },
      { q: 'Moore\'s law describes…', options: ['Clock speed doubling yearly', 'Transistor counts doubling about every two years', 'Prices halving every month', 'Screens getting bigger'], answer: 1, explain: 'An industry trend, not a law of physics.' },
      { q: 'Why do charts of transistor counts use a logarithmic scale?', options: ['It looks nicer', 'The numbers grow so fast that early values would look like zero on a linear scale', 'Transistors are small', 'It is required by law'], answer: 1, explain: 'Each step up the axis is ×10.' },
      { q: 'Which machine first ran a program stored in its own memory?', options: ['ENIAC', 'Colossus', 'The Manchester Baby', 'The Altair 8800'], answer: 2, explain: 'In June 1948.' }
    ],
    project: {
      id: 'hist-project',
      title: 'Test Moore\'s law against real chips',
      instructions: `<p>You have the real transistor counts of some famous chips in <code>CHIPS</code>. Write two functions:</p>
        <ul>
          <li><code>mooreEstimate(startCount, startYear, year, years)</code>: the count predicted for <code>year</code>, starting from <code>startCount</code> in <code>startYear</code> and doubling every <code>years</code> years.</li>
          <li><code>compare(chips)</code>: using the <b>first</b> chip in the list as the start and doubling every 2 years, return one object per chip: <code>{ name, ratio }</code>, where <code>ratio</code> is the real count divided by the estimate, <b>rounded to 2 decimal places</b> (use <code>Math.round(x * 100) / 100</code>).</li>
        </ul>
        <p>A ratio near 1 means Moore's law predicted that chip well.</p>`,
      starter: `const CHIPS = [
  { name: 'Intel 4004', year: 1971, count: 2300 },
  { name: 'Intel 8086', year: 1978, count: 29000 },
  { name: 'Intel Pentium', year: 1993, count: 3100000 },
  { name: 'Core 2 Duo', year: 2006, count: 291000000 },
  { name: 'Apple M1', year: 2020, count: 16000000000 }
];

function mooreEstimate(startCount, startYear, year, years) {
}

function compare(chips) {
}

console.log(compare(CHIPS));`,
      solution: `const CHIPS = [
  { name: 'Intel 4004', year: 1971, count: 2300 },
  { name: 'Intel 8086', year: 1978, count: 29000 },
  { name: 'Intel Pentium', year: 1993, count: 3100000 },
  { name: 'Core 2 Duo', year: 2006, count: 291000000 },
  { name: 'Apple M1', year: 2020, count: 16000000000 }
];

${moore}

function compare(chips) {
  const first = chips[0];
  return chips.map((c) => ({
    name: c.name,
    ratio: Math.round(c.count / mooreEstimate(first.count, first.year, c.year, 2) * 100) / 100
  }));
}

console.log(compare(CHIPS));`,
      tests: `
        test('no years passed, no change', () => assertEqual(mooreEstimate(100, 2000, 2000, 2), 100));
        test('one doubling', () => assertEqual(mooreEstimate(100, 2000, 2002, 2), 200));
        test('ten years of yearly doubling', () => assertEqual(mooreEstimate(1, 2000, 2010, 1), 1024));
        test('the first chip has ratio 1', () => assertEqual(compare(CHIPS)[0].ratio, 1));
        test('the 8086 beat the trend', () => assertEqual(compare(CHIPS)[1].ratio, 1.11));
        test('the M1', () => assertEqual(compare(CHIPS)[4].ratio, 0.29));
        test('one result per chip, with names', () => { const r = compare(CHIPS); assertEqual(r.length, 5); assertEqual(r[3].name, 'Core 2 Duo'); });
      `,
      hint: 'Math.pow(2, (year - startYear) / years). In compare, use chips[0] for the start values.'
    }
  });
})();
