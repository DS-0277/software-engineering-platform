(function () {
  var ff = `// a D flip-flop: copies D to Q only when the clock goes from 0 to 1 (a rising edge)
function makeFlipFlop() {
  let q = 0, lastClk = 0;
  return {
    tick(d, clk) {
      if (clk === 1 && lastClk === 0) q = d;   // rising edge: capture D
      lastClk = clk;
      return q;
    },
    get q() { return q; }
  };
}`;

  window.LESSONS.push({
    id: 'memory-circuits',
    title: 'Circuits That Remember',
    summary: 'How gates wired in a loop can remember a bit. The SR latch, the D latch and the edge-triggered flip-flop, the clock that keeps everything in step, registers and counters built from flip-flops, and how this leads to SRAM, DRAM and the memory chips of Chapter 6.',
    sections: [
      {
        heading: 'Feedback: a circuit that remembers',
        html: `
          <p>The gates so far are <b>combinational</b>: the output depends only on the inputs right now. Change the inputs and the old answer is gone. To build memory, you need a circuit whose output also depends on its <b>past</b>.</p>
          <p>The trick is <b>feedback</b>: wire the outputs of two gates back into each other's inputs. Take two NOR gates, cross-coupled. This is the <b>SR latch</b> (set-reset):</p>
          <ul>
            <li>Pulse <b>S</b> (set) to 1: the output Q becomes 1, and the loop keeps it at 1 after S goes back to 0.</li>
            <li>Pulse <b>R</b> (reset) to 1: Q becomes 0, and stays 0.</li>
            <li>With both inputs at 0, Q simply <b>holds</b> whatever it was. That is one bit of memory.</li>
            <li>S and R both at 1 is "forbidden": both outputs are forced to 0, and what happens when they are released is unpredictable.</li>
          </ul>
          <p>Try it in the latch widget: set, release, reset, release, and watch the value stay put.</p>`
      },
      {
        heading: 'The D latch and the clock',
        html: `
          <p>The SR latch is awkward to use. The <b>D latch</b> ("data") adds two gates in front so it has a single data input <b>D</b> and an <b>enable</b> input:</p>
          <ul>
            <li>While enable is 1, Q follows D.</li>
            <li>While enable is 0, Q holds its last value, whatever D does.</li>
          </ul>
          <p>Inside a computer, the "enable" signal comes from the <b>clock</b>: a signal that flips between 0 and 1 billions of times a second (a 4 GHz clock ticks 4 billion times a second). The clock is the drumbeat that keeps billions of transistors in step: on each beat, every storage element takes in its new value at the same moment, and the gates between them then have until the next beat to work out the following values.</p>`
      },
      {
        heading: 'Flip-flops',
        html: `
          <p>A latch that is open for the whole time the clock is 1 can let a value race through several stages in one beat. So CPUs use <b>edge-triggered D flip-flops</b>, made from two latches back to back. A flip-flop copies D to Q only at the instant the clock <b>rises</b> from 0 to 1, and ignores D the rest of the time.</p>
          <p>Think of a camera: a latch is a video (it shows whatever is happening while it records), a flip-flop is a photo taken exactly on the beat.</p>`,
        examples: [
          {
            code: ff + `

const f = makeFlipFlop();
const D   = [1, 1, 0, 0, 1, 0, 0, 1];
const CLK = [0, 1, 1, 0, 0, 1, 0, 1];
console.log(D.map((d, i) => f.tick(d, CLK[i])).join(' '));   // Q only changes on rising edges`
          }
        ]
      },
      {
        heading: 'Registers and counters',
        html: `
          <p>Put 64 flip-flops side by side, all on the same clock, and you have a <b>64-bit register</b>: one of the tiny, ultra-fast storage slots inside the CPU, like the toy computer's PC, IR and ACC.</p>
          <p>Connect a register's output through an adder that adds 1, and back into its input, and you get a <b>counter</b>: each clock tick, it stores its old value plus one. The CPU's program counter is exactly this (with a way to load a new value for jumps).</p>
          <p>This is the general pattern of all digital hardware: <b>registers</b> hold the current state, <b>combinational logic</b> (gates, adders) computes the next state, and the <b>clock</b> says when to move to it. Engineers call it synchronous logic, and it is how a CPU steps through fetch, decode and execute.</p>`
      },
      {
        heading: 'From one bit to gigabytes',
        html: `
          <p>Flip-flops are fast but big (20 or more transistors each). Memory chips use smaller cells:</p>
          <table class="tbl">
            <tr><th></th><th>SRAM (static)</th><th>DRAM (dynamic)</th></tr>
            <tr><td><b>One bit is</b></td><td>a latch of 6 transistors</td><td>1 transistor + 1 tiny capacitor (a bucket of charge)</td></tr>
            <tr><td><b>Speed</b></td><td>very fast</td><td>slower</td></tr>
            <tr><td><b>Density and cost</b></td><td>big, expensive per bit</td><td>small, cheap per bit</td></tr>
            <tr><td><b>Needs refreshing?</b></td><td>No, holds while powered</td><td>Yes: the charge leaks, so every cell is re-written about every 64 ms</td></tr>
            <tr><td><b>Used for</b></td><td>CPU caches and registers</td><td>main memory (RAM sticks)</td></tr>
          </table>
          <p>Both forget everything when the power goes off. Flash memory in SSDs keeps bits by trapping charge behind an insulating layer, so it survives power-off (Chapter 7). Chapter 6 explains how gigabytes of DRAM are organised and addressed.</p>`
      }
    ],
    mistakes: [
      'Thinking memory needs a special material: the simplest memory is just two gates in a loop.',
      'Confusing a latch (transparent while enabled) with a flip-flop (captures only on the clock edge).',
      'Setting S and R to 1 together on an SR latch: the result is undefined.',
      'Thinking RAM keeps data without power: SRAM and DRAM both forget; DRAM even forgets with power unless refreshed.'
    ],
    recap: [
      'Feedback (outputs wired back into inputs) lets a circuit remember a bit.',
      'An SR latch sets, resets and holds; a D latch follows D while enabled and holds otherwise.',
      'A D flip-flop captures D only on the clock\'s rising edge; the clock keeps the whole chip in step.',
      'Registers are rows of flip-flops; a register plus an adder makes a counter.',
      'SRAM (6 transistors per bit) is fast cache; DRAM (1 transistor + capacitor) is dense main memory that needs refreshing.'
    ],
    exercises: [
      {
        id: 'mc-latch',
        kind: 'scenario',
        type: 'order',
        title: 'Set, hold, reset',
        instructions: '<p>An SR latch starts with Q = 0. Put these events in the order that gives the outputs Q = 1, 1, 0, 0.</p>',
        items: ['S = 1 (set)', 'S = 0, R = 0 (hold)', 'R = 1 (reset)', 'R = 0 again (hold)'],
        hint: 'Set, keep, reset, keep.'
      },
      {
        id: 'mc-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'SRAM, DRAM or flip-flop?',
        instructions: '<p>Where would each be used?</p>',
        buckets: ['Flip-flop', 'SRAM', 'DRAM'],
        items: [
          { text: 'The program counter inside the CPU', bucket: 'Flip-flop', why: 'A clocked register.' },
          { text: 'The CPU\'s 32 MB level-3 cache', bucket: 'SRAM', why: 'Fast, no refresh, worth the cost.' },
          { text: 'The 16 GB of RAM in a laptop', bucket: 'DRAM', why: 'Dense and cheap per bit.' },
          { text: 'The accumulator register', bucket: 'Flip-flop', why: 'A register built from flip-flops.' },
          { text: 'A level-1 cache next to each core', bucket: 'SRAM', why: 'The fastest memory after registers.' },
          { text: 'Memory that is refreshed every 64 ms', bucket: 'DRAM', why: 'Its capacitors leak.' }
        ],
        hint: 'Registers, caches, main memory.'
      },
      {
        id: 'mc-code',
        title: 'A clocked counter',
        instructions: `<p>Write <code>makeCounter(bits)</code> that returns an object with a method <code>tick(clk)</code>. The counter starts at 0. On every <b>rising edge</b> (clk goes from 0 to 1) it adds 1, wrapping around to 0 when it passes the largest value <code>bits</code> bits can hold. <code>tick</code> returns the current value.</p>`,
        starter: `function makeCounter(bits) {
  return {
    tick(clk) {
    }
  };
}

const c = makeCounter(2);
console.log([0, 1, 0, 1, 1, 0, 1, 0, 1].map((k) => c.tick(k)).join(' '));`,
        solution: `function makeCounter(bits) {
  let value = 0, last = 0;
  return {
    tick(clk) {
      if (clk === 1 && last === 0) value = (value + 1) % (2 ** bits);
      last = clk;
      return value;
    }
  };
}

const c = makeCounter(2);
console.log([0, 1, 0, 1, 1, 0, 1, 0, 1].map((k) => c.tick(k)).join(' '));`,
        tests: `
          test('counts rising edges only', () => { const c = makeCounter(4); assertEqual([0, 1, 1, 1, 0, 1].map((k) => c.tick(k)).join(''), '011112'); });
          test('2-bit counter wraps', () => { const c = makeCounter(2); assertEqual([0, 1, 0, 1, 1, 0, 1, 0, 1].map((k) => c.tick(k)).join(' '), '0 1 1 2 2 2 3 3 0'); });
          test('starts at 0', () => assertEqual(makeCounter(8).tick(0), 0));
          test('8-bit wraps after 256 edges', () => { const c = makeCounter(8); let v; for (let i = 0; i < 256; i++) { c.tick(0); v = c.tick(1); } assertEqual(v, 0); });
        `,
        hint: 'Remember the previous clock value. Count only when last was 0 and clk is 1.'
      }
    ],
    quiz: [
      { q: 'What lets an SR latch remember?', options: ['A battery', 'Feedback: the gates\' outputs feed each other\'s inputs', 'A capacitor', 'The clock'], answer: 1, explain: 'Cross-coupled NOR gates.' },
      { q: 'With S = 0 and R = 0, an SR latch…', options: ['Resets', 'Sets', 'Holds its value', 'Oscillates'], answer: 2, explain: 'That is the memory.' },
      { q: 'An edge-triggered D flip-flop changes its output…', options: ['Whenever D changes', 'Only when the clock rises from 0 to 1', 'Only when power turns on', 'Randomly'], answer: 1, explain: 'Like a photo on the beat.' },
      { q: 'A 64-bit register is…', options: ['64 flip-flops sharing a clock', '64 bytes of DRAM', 'A cache', 'An adder'], answer: 0, explain: 'One flip-flop per bit.' },
      { q: 'Why must DRAM be refreshed?', options: ['Its capacitors slowly leak their charge', 'It overheats', 'To save power', 'It does not need refreshing'], answer: 0, explain: 'About every 64 milliseconds.' },
      { q: 'CPU caches are made of…', options: ['DRAM', 'SRAM', 'Flash', 'Hard disks'], answer: 1, explain: 'Fast latch cells, no refresh.' }
    ],
    project: {
      id: 'mc-project',
      title: 'Simulate an SR latch from NOR gates',
      instructions: `<p>Simulate the real feedback loop. The latch has two outputs, <code>q</code> and <code>qn</code> (Q and not-Q), with:</p>
        <pre class="code-block">q  = NOR(R, qn)
qn = NOR(S, q)</pre>
        <p>Write <code>makeLatch()</code> that returns <code>{ apply(S, R) }</code>. <code>apply</code> must recompute both outputs from the equations <b>repeatedly</b> (using the newest values) until neither changes (at most 10 rounds), then return <code>q</code>. Start with <code>q = 0, qn = 1</code>.</p>
        <p>Your latch should set, hold, reset and hold, just like the widget. With S = R = 1 both outputs become 0.</p>`,
      starter: `const nor = (a, b) => (a | b) ? 0 : 1;

function makeLatch() {
  let q = 0, qn = 1;
  return {
    apply(S, R) {
      // repeat the two equations until nothing changes
      return q;
    },
    get qn() { return qn; }
  };
}

const L = makeLatch();
console.log(L.apply(1, 0), L.apply(0, 0), L.apply(0, 1), L.apply(0, 0));`,
      solution: `const nor = (a, b) => (a | b) ? 0 : 1;

function makeLatch() {
  let q = 0, qn = 1;
  return {
    apply(S, R) {
      for (let round = 0; round < 10; round++) {
        const nq = nor(R, qn);
        const nqn = nor(S, nq);
        if (nq === q && nqn === qn) break;
        q = nq; qn = nqn;
      }
      return q;
    },
    get qn() { return qn; }
  };
}

const L = makeLatch();
console.log(L.apply(1, 0), L.apply(0, 0), L.apply(0, 1), L.apply(0, 0));`,
      tests: `
        test('set then hold', () => { const L = makeLatch(); assertEqual(L.apply(1, 0), 1); assertEqual(L.apply(0, 0), 1); });
        test('reset then hold', () => { const L = makeLatch(); L.apply(1, 0); assertEqual(L.apply(0, 1), 0); assertEqual(L.apply(0, 0), 0); });
        test('starts at 0 and holds', () => assertEqual(makeLatch().apply(0, 0), 0));
        test('qn is the opposite after a set', () => { const L = makeLatch(); L.apply(1, 0); assertEqual(L.qn, 0); });
        test('both inputs on forces both outputs to 0', () => { const L = makeLatch(); L.apply(1, 0); assertEqual(L.apply(1, 1), 0); assertEqual(L.qn, 0); });
        test('a long sequence', () => { const L = makeLatch(); assertEqual([[0,0],[1,0],[0,0],[0,0],[0,1],[0,0],[1,0]].map(([s, r]) => L.apply(s, r)).join(''), '0111001'); });
      `,
      hint: 'In a loop: compute the new q from R and qn, then the new qn from S and that new q; stop when both stay the same.'
    }
  });
})();
