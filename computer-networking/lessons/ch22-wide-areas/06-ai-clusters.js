window.LESSONS.push({
  id: 'ai-clusters',
  title: 'Networks for AI clusters',
  summary: 'Thousands of accelerators in step: RDMA, Ethernet without loss, and why one slow cable stops everybody.',
  sections: [
    {
      heading: 'A computer the size of a hall',
      html: `
<p>A large language model is trained on thousands of accelerators (GPUs) at once. Each works on a small part of the data. After every step, all of them have to <b>compare their results</b> and calculate the average. This is called <b>all-reduce</b>, and only when it is finished does the next step begin. That happens every second or so, for weeks.</p>
<p>For a network, this is a strange kind of traffic:</p>
<ul><li><b>Everybody sends at the same moment</b>, at full speed, and then nobody does.</li><li><b>A few enormous connections</b> instead of many small ones. The dealing out by ECMP works badly with them.</li><li><b>Everybody waits for the last one.</b> One cable that is ten percent slower makes the whole training ten percent slower.</li></ul>
`
    },
    {
      heading: 'RDMA: past the operating system',
      html: `
<p>Normally, a packet goes through the operating system: copying, checking, waking the program. At 400 or 800 Gbit/s, a processor would do nothing else. With <b>RDMA</b> (remote direct memory access), the network card writes directly into the memory of the other computer. The processor on neither side is asked.</p>
<p>There are two ways to get it:</p>
<div class="tbl"><table><tr><th></th><th>Where it comes from</th><th></th></tr><tr><td><b>InfiniBand</b></td><td>A network of its own, with its own switches</td><td>Built for it from the beginning, mostly from one maker</td></tr><tr><td><b>RoCE</b> (say "rocky")</td><td>RDMA inside UDP, port 4791, over ordinary Ethernet</td><td>Many makers, but Ethernet has to be tamed for it</td></tr></table></div>
`
    },
    {
      heading: 'Ethernet without loss',
      html: `
<p>RDMA was designed for networks in which nothing gets lost. Traditional RoCE cards repeat everything from the lost packet onwards. So two brakes keep the queues short:</p>
<ol><li><b>ECN</b>: when a queue in the switch grows, the switch marks packets instead of dropping them. The receiver reports the mark, and the sender slows down. This is the gentle brake, and it should do nearly all the work.</li><li><b>PFC</b> (priority flow control): when the queue is nearly full, the switch calls "stop!" to its neighbour, for this one class of traffic. That is the emergency brake. It is dangerous, because the neighbour's queue then fills too, and the jam <b>spreads backwards</b>, up to those who have nothing to do with it.</li></ol>
`
    },
    {
      heading: 'Building it without crossroads',
      html: `
<p>There are also design tricks. In a <b>rail-optimised</b> network, accelerator 1 of every machine is connected to the same leaf, accelerator 2 of every machine to the next one, and so on. Because accelerators mostly talk to those with the same number, most of the traffic crosses a single switch. And uplinks are built 1 to 1: no oversubscription.</p>
<p>Newer methods attack the elephants: the switch or the network card spreads the packets of <b>one</b> connection over all ways ("packet spraying"), and the receiver puts them back in order. This is also a core idea of <b>Ultra Ethernet</b>, an open standard by many makers. Version 1.0 appeared in June 2025, and version 1.1 in October 2026.</p>
`,
      tip: 'You don\'t have to run a supercomputer to use this lesson. "Everybody waits for the slowest" also applies to databases with copies, storage networks and every web page that needs ten answers before it can be drawn.'
    }
  ],
  exercises: [
    {
      id: 'ai-clusters-1',
      title: 'One round of training',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Every accelerator calculates with its own part of the data', 'All send their results to each other at the same moment', 'The slowest transfer ends', 'Everybody has the same average', 'The next step begins']
    },
    {
      id: 'ai-clusters-2',
      title: 'Everybody waits for one',
      instructions: `<p>Machine by machine, the training job has written down how long its transfers took, in milliseconds. It runs far too slowly, and somewhere in the hall is the reason. The file is <code>steps.csv</code> on the machine <code>node1</code>: name, leaf, port, time.</p>
<p>Look at the file and find the machine that holds everybody up. Then finish <code>slow.py</code>: it should print how long a step takes at the moment, which machine is to blame, and how long a step would take without it.</p>`,
      kind: 'net',
      files: {
      'node1:slow.py': `rows = []
for line in open('steps.csv').read().splitlines()[1:]:
    node, leaf, port, ms = line.split(',')
    rows.append((node, leaf, port, int(ms)))

# everybody waits for the slowest: replace the two lines
step = 0
print('one step takes', step, 'ms')
`
    },
      net: `server node1 50,50 ip=10.0.0.1/24 label="node1"`,
      more: {node1:{files:{'steps.csv':'node,leaf,port,ms\nnode1,leaf1,1,101\nnode2,leaf1,2,99\nnode3,leaf1,3,102\nnode4,leaf1,4,100\nnode5,leaf2,1,98\nnode6,leaf2,2,103\nnode7,leaf2,3,412\nnode8,leaf2,4,101\nnode9,leaf3,1,100\nnode10,leaf3,2,104\nnode11,leaf3,3,99\nnode12,leaf3,4,102\n'}}},
      open: 'node1',
      h: 150,
      capture: false,
      tab: 'code',
      goals: [
      { t: 'It prints how long a step takes', f: function (n, h) { return (h.ran('node1', /python3 slow.py/) && /(^|\D)412(\D|$)/.test(h.py('node1', 'python3 slow.py').out)); } },
      { t: 'It names the machine to blame', f: function (n, h) { return (h.ran('node1', /python3 slow.py/) && /node7/.test(h.py('node1', 'python3 slow.py').out) && !/node3/.test(h.py('node1', 'python3 slow.py').out)); } },
      { t: 'It prints the time without this machine', f: function (n, h) { return (h.ran('node1', /python3 slow.py/) && /(^|\D)104(\D|$)/.test(h.py('node1', 'python3 slow.py').out)); } }
    ],
      ask: [
      { q: 'The average of all twelve is 127 ms. Why doesn\'t it help here?', options: [['Because averages are always wrong', 'For the average price of a chair, they are fine.'], ['Because node7 isn\'t included', 'It is, that\'s why it\'s 127 and not 101.'], ['Because the step only ends when the last one has finished: the maximum counts', 'One bad cable among a thousand hardly changes the average, but it sets the pace.']], answer: 2 }
    ],
      hint: '<code>worst = max(rows, key=lambda r: r[3])</code> finds the row with the largest time.<br><code>rest = [r for r in rows if r != worst]</code> are the others. Their maximum is the new step time.',
      solfiles: {
      'node1:slow.py': `rows = []
for line in open('steps.csv').read().splitlines()[1:]:
    node, leaf, port, ms = line.split(',')
    rows.append((node, leaf, port, int(ms)))

worst = max(rows, key=lambda r: r[3])
rest = [r for r in rows if r != worst]
print('one step takes', worst[3], 'ms')
print('everybody waits for', worst[0], 'on', worst[1], 'port', worst[2])
print('without it:', max(r[3] for r in rest), 'ms')
`
    },
      solution: `@node1
cat steps.csv
@write node1:slow.py
@node1
python3 slow.py`
    }
  ],
  quiz: [
    { q: 'Why does one slow cable slow down the training of thousands of accelerators?', options: ['It uses more electricity', 'After each step, everybody waits until the last result has arrived', 'The switch divides the speed equally', 'The accelerators have to restart'], answer: 1, explain: 'The slowest sets the pace.' },
    { q: 'What does RDMA leave out?', options: ['The network card', 'The cable', 'The operating system and the processor: the card writes directly into the other computer\'s memory', 'The receiver'], answer: 2, explain: 'Only like that can hundreds of Gbit/s be moved without the processor doing nothing else.' },
    { q: 'What is dangerous about PFC, the emergency brake?', options: ['It deletes data', 'The jam spreads backwards, and hits traffic that has nothing to do with it', 'It only works with InfiniBand', 'It makes the cable warm'], answer: 1, explain: 'That\'s why ECN should slow the senders down earlier.' },
    { q: 'What is meant by a rail-optimised network?', options: ['All machines are connected in one long row', 'The switches stand on rails', 'Every machine has only one cable', 'Accelerators with the same number in all machines are connected to the same leaf'], answer: 3, explain: 'Most of the traffic then crosses only one switch.' }
  ],
  project:
  {
    id: 'ai-clusters-p',
    title: 'Plan a small cluster',
    instructions: `<p>Lena's shop wants to train its own model for chair pictures: 16 machines with 4 accelerators each, every accelerator with a 400 Gbit/s port. Write one page for the management:</p>
<ol><li>How many leaf switches would you use in a rail-optimised design, and what is plugged into each?</li><li>How many uplinks with 800 Gbit/s does each leaf need, if there is to be no oversubscription?</li><li>Which two brakes keep Ethernet free of loss, and which of them is the emergency brake?</li><li>Which figures would you watch every day, so that one slow cable is noticed on the first evening, and not after three weeks?</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'Leaves and uplinks', placeholder: '16 machines, 4 rails, so ...', rows: 4 }, { label: 'The two brakes', placeholder: 'The gentle one is ...', rows: 4 }, { label: 'What you watch every day', placeholder: 'Errors on each cable, ...', rows: 4 }],
    checklist: ['I counted the ports of one leaf before I counted its uplinks', 'I said which brake should do the work, and which should almost never act', 'I named something that shows the slowest machine, not the average'],
    model: `<p><b>Leaves: four, one per rail.</b> Accelerator 1 of all 16 machines is connected to leaf 1, accelerator 2 to leaf 2, and so on. Each leaf then has 16 ports in use.</p>
<p><b>Uplinks: eight per leaf.</b> 16 ports with 400 Gbit/s are 6400 Gbit/s. Divided by 800, that is eight.</p>
<p><b>Brakes:</b> ECN marks packets as soon as a queue grows, and the senders slow down. It should do nearly all the work. PFC shouts "stop!" when the queue is almost full. It is the emergency brake, because the jam spreads backwards.</p>
<p><b>Every day:</b> damaged frames (CRC errors) and light level for each cable, the number of PFC stops per port, and the time of the slowest machine per step, not the average.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
