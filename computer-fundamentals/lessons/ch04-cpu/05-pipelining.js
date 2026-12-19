(function () {
  window.LESSONS.push({
    id: 'pipelining',
    title: 'Pipelining, Branch Prediction and Out-of-Order',
    summary: 'How a core works on many instructions at once: the laundry analogy, a five-stage pipeline, throughput versus latency, hazards and stalls, branch prediction and the cost of a wrong guess, superscalar and out-of-order execution, and speculative execution with the Spectre warning.',
    sections: [
      {
        heading: 'The laundry idea',
        html: `
          <p>Doing laundry has stages: wash (30 min), dry (30 min), fold (30 min). Four loads one after the other take 6 hours. But as soon as load 1 moves to the dryer, load 2 can go in the washer. With every stage busy, four loads take only 3 hours: after the first load comes out, a new one finishes every 30 minutes.</p>
          <p>A CPU core does the same with instructions. This is called <b>pipelining</b>. Each instruction still takes the same time from start to finish (its <b>latency</b>), but far more instructions finish per second (the <b>throughput</b>).</p>`
      },
      {
        heading: 'A five-stage pipeline',
        html: `
          <p>The classic textbook pipeline has five stages, each taking one clock cycle:</p>
          <table class="tbl">
            <tr><th>Stage</th><th>Job</th></tr>
            <tr><td><b>IF</b> instruction fetch</td><td>read the instruction at the PC</td></tr>
            <tr><td><b>ID</b> instruction decode</td><td>work out what it is, read its registers</td></tr>
            <tr><td><b>EX</b> execute</td><td>the ALU does the work</td></tr>
            <tr><td><b>MEM</b> memory</td><td>load or store data, if needed</td></tr>
            <tr><td><b>WB</b> write back</td><td>write the result into a register</td></tr>
          </table>
          <p>Without pipelining, 100 instructions take 5 × 100 = 500 cycles. With it, the first finishes after 5 cycles and then one finishes every cycle: 5 + 99 = <b>104 cycles</b>. In general, <code>cycles = stages + instructions − 1</code>, if nothing goes wrong. Real cores have 10 to 20 stages, which also lets each stage be simpler and the clock faster.</p>`
      },
      {
        heading: 'Hazards and stalls',
        html: `
          <p>The pipeline only flows smoothly when instructions are independent. Problems are called <b>hazards</b>:</p>
          <ul>
            <li><b>Data hazard:</b> <code>ADD r1, r2, r3</code> then <code>SUB r4, r1, r5</code>. The SUB needs r1 before the ADD has written it back. The pipeline must <b>stall</b> (insert empty "bubbles") or use <b>forwarding</b>: a short-cut wire that passes the ALU result straight to the next instruction.</li>
            <li><b>Structural hazard:</b> two instructions need the same unit at the same time.</li>
            <li><b>Control hazard:</b> a branch (an <code>if</code> or loop jump). The CPU does not know which instruction comes next until the branch is decided, several stages in.</li>
          </ul>
          <p>Every stall cycle is a cycle where nothing finishes, so cycles = stages + instructions − 1 + stalls.</p>`
      },
      {
        heading: 'Branch prediction',
        html: `
          <p>About one instruction in five or six is a branch. Waiting for each one would empty the pipeline constantly. So the CPU <b>guesses</b>: a <b>branch predictor</b> remembers how each branch went recently and predicts the same again. It keeps fetching and executing along the guessed path.</p>
          <ul>
            <li>If the guess was right (often 95 to 99% of the time), no time is lost.</li>
            <li>If it was wrong, all the work done on the wrong path is thrown away (a <b>flush</b>), costing roughly 15 to 20 cycles on a modern core.</li>
          </ul>
          <p>A simple predictor uses a <b>2-bit counter</b> per branch: states "strongly not taken", "weakly not taken", "weakly taken", "strongly taken". One surprise only moves it one step, so a loop that runs 100 times and exits once is predicted wrongly only once. This is why sorted data can make an <code>if</code>-heavy loop several times faster: its branches become predictable.</p>`
      },
      {
        heading: 'Superscalar and out-of-order',
        html: `
          <p>Modern cores go much further than one simple pipeline:</p>
          <ul>
            <li><b>Superscalar:</b> several pipelines side by side, so 4 to 10 instructions can start every cycle. This is where an IPC above 1 comes from.</li>
            <li><b>Out-of-order execution:</b> the core looks ahead through a window of hundreds of instructions, and runs any whose inputs are ready, even if earlier ones are stuck waiting for memory. A <b>reorder buffer</b> then commits the results in the original order, so the program never notices.</li>
            <li><b>Speculative execution:</b> combined with branch prediction, the core runs instructions it is not yet sure it needs.</li>
          </ul>
          <p>Speculation is invisible to the program's results, but not always to its timing. In 2018 the <b>Spectre</b> and <b>Meltdown</b> attacks showed that wrongly speculated instructions leave traces in the cache, which a malicious program can measure to read secret data. Operating systems, browsers and chips added defences, some of which cost a little speed. It is a famous example of a hardware detail leaking through every layer of abstraction.</p>`
      }
    ],
    mistakes: [
      'Thinking pipelining makes each instruction faster: it raises throughput, not latency.',
      'Forgetting the fill time: n instructions take stages + n − 1 cycles, not n.',
      'Thinking a wrong branch guess gives a wrong answer: the work is thrown away; only time is lost.',
      'Thinking out-of-order execution changes results: results are committed in program order.'
    ],
    recap: [
      'Pipelining overlaps the stages of many instructions, like laundry.',
      'A k-stage pipeline runs n instructions in k + n − 1 cycles, plus stalls.',
      'Data, structural and control hazards cause stalls; forwarding reduces them.',
      'Branch predictors guess the path; a miss flushes the pipeline (about 15 to 20 cycles).',
      'Superscalar, out-of-order and speculative execution give IPCs well above 1, and opened the door to Spectre.'
    ],
    exercises: [
      {
        id: 'pipe-est',
        kind: 'estimate',
        title: 'Count the cycles',
        instructions: '<p>A 5-stage pipeline runs 1,000 instructions with no stalls. How many <b>cycles</b> does it take?</p>',
        answer: 1004,
        range: [1004, 1004],
        unit: 'cycles',
        steps: 'stages + instructions − 1 = 5 + 1000 − 1 = <b>1004</b>. Without pipelining it would be 5000.',
        hint: 'The first one takes 5 cycles, then one finishes every cycle.'
      },
      {
        id: 'pipe-order',
        kind: 'scenario',
        type: 'order',
        title: 'The five stages',
        instructions: '<p>Put the classic pipeline stages in order.</p>',
        items: ['Instruction fetch (IF)', 'Instruction decode and register read (ID)', 'Execute in the ALU (EX)', 'Memory access (MEM)', 'Write back to a register (WB)'],
        hint: 'Fetch, decode, execute, memory, write back.'
      },
      {
        id: 'pipe-code',
        title: 'Pipeline cycles with stalls',
        instructions: `<p>Write <code>pipelineCycles(n, stages, stalls = 0)</code> for the cycles a pipeline needs (0 instructions take 0 cycles), and <code>speedupVsUnpipelined(n, stages, stalls = 0)</code>: unpipelined cycles (n × stages) divided by pipelined cycles.</p>`,
        starter: `function pipelineCycles(n, stages, stalls = 0) {
}

function speedupVsUnpipelined(n, stages, stalls = 0) {
}

console.log(pipelineCycles(100, 5), speedupVsUnpipelined(100, 5, 20));`,
        solution: `function pipelineCycles(n, stages, stalls = 0) {
  if (n === 0) return 0;
  return stages + n - 1 + stalls;
}

function speedupVsUnpipelined(n, stages, stalls = 0) {
  return (n * stages) / pipelineCycles(n, stages, stalls);
}

console.log(pipelineCycles(100, 5), speedupVsUnpipelined(100, 5, 20));`,
        tests: `
          test('100 on 5 stages', () => assertEqual(pipelineCycles(100, 5), 104));
          test('one instruction', () => assertEqual(pipelineCycles(1, 5), 5));
          test('zero instructions', () => assertEqual(pipelineCycles(0, 5), 0));
          test('stalls add up', () => assertEqual(pipelineCycles(100, 5, 20), 124));
          test('speed-up approaches the stage count', () => assert(speedupVsUnpipelined(1e6, 5) > 4.99));
        `,
        hint: 'stages + n − 1 + stalls, with a special case for n = 0.'
      }
    ],
    quiz: [
      { q: 'Pipelining mainly improves…', options: ['Latency of each instruction', 'Throughput: instructions finished per second', 'The size of the cache', 'Battery capacity'], answer: 1, explain: 'Each instruction still takes the same number of stages.' },
      { q: 'A data hazard happens when…', options: ['An instruction needs a result that is not written yet', 'The disk is full', 'Two programs share a file', 'The clock stops'], answer: 0, explain: 'Forwarding or stalls handle it.' },
      { q: 'What happens when the branch predictor guesses wrong?', options: ['The program gives a wrong answer', 'The wrongly fetched work is flushed and the right path is fetched', 'The computer crashes', 'Nothing at all'], answer: 1, explain: 'It costs time, not correctness.' },
      { q: 'Out-of-order execution…', options: ['Runs ready instructions early but commits results in program order', 'Lets programs run in random order', 'Is the same as multi-core', 'Only works on GPUs'], answer: 0, explain: 'The reorder buffer keeps the illusion of order.' },
      { q: 'Why can sorting data speed up a loop full of if statements?', options: ['Sorted data is smaller', 'The branches become predictable', 'Sorted data skips the cache', 'The compiler removes the ifs'], answer: 1, explain: 'Fewer mispredictions, fewer flushes.' },
      { q: 'Spectre showed that…', options: ['Speculative execution can leak secrets through cache timing', 'Pipelines are always slow', 'GPUs are insecure', 'Branch prediction is never used'], answer: 0, explain: 'A hardware detail leaking through the layers.' }
    ],
    project: {
      id: 'pipe-project',
      title: 'A 2-bit branch predictor',
      instructions: `<p>Simulate a 2-bit saturating counter predictor. The counter goes from 0 to 3: 0 and 1 predict "not taken", 2 and 3 predict "taken". After each real outcome, add 1 if taken (up to 3), or subtract 1 if not (down to 0).</p>
        <p>Write <code>predict(outcomes, start = 2)</code> where <code>outcomes</code> is an array of <code>true</code> (taken) and <code>false</code>. Return <code>{ correct, wrong, accuracy, penaltyCycles }</code>, where accuracy is correct ÷ total (0 for an empty list) and each wrong guess costs 15 cycles.</p>
        <p>Also write <code>loopOutcomes(iterations, times)</code>: the outcomes of a loop branch that is taken <code>iterations − 1</code> times and then not taken once, with the whole loop run <code>times</code> times.</p>`,
      starter: `function predict(outcomes, start = 2) {
}

function loopOutcomes(iterations, times) {
}

console.log(predict(loopOutcomes(10, 3)));`,
      solution: `function predict(outcomes, start = 2) {
  let counter = start, correct = 0, wrong = 0;
  for (const taken of outcomes) {
    const guess = counter >= 2;
    if (guess === taken) correct++; else wrong++;
    counter = taken ? Math.min(3, counter + 1) : Math.max(0, counter - 1);
  }
  const n = outcomes.length;
  return { correct, wrong, accuracy: n ? correct / n : 0, penaltyCycles: wrong * 15 };
}

function loopOutcomes(iterations, times) {
  const out = [];
  for (let t = 0; t < times; t++) {
    for (let i = 0; i < iterations - 1; i++) out.push(true);
    out.push(false);
  }
  return out;
}

console.log(predict(loopOutcomes(10, 3)));`,
      tests: `
        test('loop outcomes', () => assertEqual(loopOutcomes(3, 2).join(), 'true,true,false,true,true,false'));
        test('a 10-iteration loop, 3 times', () => { const r = predict(loopOutcomes(10, 3)); assertEqual(r.wrong, 3); assertEqual(r.correct, 27); });
        test('penalty', () => assertEqual(predict(loopOutcomes(10, 3)).penaltyCycles, 45));
        test('alternating pattern fools it', () => assert(predict([true, false, true, false, true, false, true, false]).accuracy <= 0.5));
        test('counter saturates', () => assertEqual(predict([false, false, false, false, true]).wrong, 2));
        test('empty', () => assertEqual(predict([]).accuracy, 0));
      `,
      hint: 'guess = counter >= 2. Compare with the outcome, then move the counter with Math.min(3, …) or Math.max(0, …).'
    }
  });
})();
