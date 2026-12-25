window.LESSONS.push({
  id: 'signals',
  title: 'From signal to bits',
  summary: 'How bits become voltages, what noise does, and how two ends agree on a speed.',
  sections: [
    {
      heading: 'Bits need a clock and a level',
      html: `
<p>On the line there are no ones and zeros, only changing voltages or light that gets brighter and darker. Sender and receiver agree on two things: how long one <b>symbol</b> lasts, and which levels there are.</p>
<ul><li>With <b>two levels</b>, each symbol carries one bit.</li><li>With <b>four levels</b>, each symbol carries two bits. This is called PAM4, and fast modern links from 50 Gbit/s per lane on use it.</li></ul>
<p>More levels carry more bits in the same time. But the levels are closer together, so less noise is enough to mix them up.</p>
`
    },
    {
      heading: 'What to do about errors',
      html: `
<p>Every frame carries a check value at the end, the <b>FCS</b> (frame check sequence). The receiver works it out again. If it doesn't match, the frame is <b>thrown away without a word</b>. Ethernet doesn't repeat anything. TCP notices the gap later and sends the data again, which costs time.</p>
<p>Very fast links add <b>forward error correction</b> (FEC): some extra bits that let the receiver repair small errors by itself.</p>
`
    },
    {
      heading: 'Full and half duplex',
      html: `
<p><b>Half duplex</b> means that only one side may send at a time, like with a walkie-talkie. <b>Full duplex</b> means that both may send at the same time, like on the phone. Wired links have been full duplex for a long time. Wi-Fi still takes turns.</p>
`
    },
    {
      heading: 'Autonegotiation',
      html: `
<p>When you plug in a cable, both ends tell each other what they can do, and they choose the <b>fastest speed that both know</b>, with full duplex. Leave this switched on at both ends.</p>
<p>If you fix speed and duplex by hand on one side only, the other side gets no answer to its offer. It can still feel the speed, but it doesn't know the duplex, and the standard says: then assume <b>half</b>. Now one end talks whenever it wants while the other waits for silence. This is a <b>duplex mismatch</b>. The link is up and a ping works, but under load it crawls.</p>
`
    }
  ],
  exercises: [
    {
      id: 'signals-1',
      title: 'What happens when you plug in a cable?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Both ends feel that something is connected', 'Each end sends a list of speeds it can do', 'Both choose the fastest common speed and full duplex', 'The lamp goes on, and the link is up', 'The first frame travels']
    },
    {
      id: 'signals-2',
      title: 'What fits this picture?',
      instructions: `<p>A server is "slow". Ping is fine. A copy job runs at 2 Mbit/s instead of 900. The switch port says <code>a-half, a-100</code>, the server's card was fixed to 100 Mbit/s full duplex by a colleague.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The server needs more memory', why: 'Look at the link first: 100 Mbit/s half duplex is a clear clue.' },
      { text: 'DNS is slow', why: 'A copy job uses no names while it runs.' },
      { text: 'The cable is too long', why: 'Then you would see errors, but not this pair of settings.' },
      { text: 'A duplex mismatch: one side fixed, the other side guessed half', why: 'Set both to automatic. The link will go back to full duplex and 1 Gbit/s.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'What does Ethernet do with a frame whose check value is wrong?', options: ['It asks for the frame again', 'It repairs the frame', 'It throws the frame away silently', 'It delivers the frame with a warning'], answer: 2, explain: 'Repeating is the job of TCP, one floor above.' },
    { q: 'Why does a link with four levels need a cleaner line than one with two?', options: ['The levels are closer together, so a small disturbance is enough to confuse them', 'Four levels need four cables', 'It sends more slowly', 'Two levels can\'t be disturbed'], answer: 0, explain: 'Twice the bits per symbol, but a third of the distance between the levels.' },
    { q: 'One side is fixed to 100 Mbit/s full duplex, the other is on automatic. What happens?', options: ['The link stays down', 'Both run at 1,000 Mbit/s', 'The automatic side chooses half duplex, and the link is slow under load', 'Nothing, that is the best setting'], answer: 2, explain: 'Without an answer to its offer, the automatic side has to assume half duplex.' }
  ],
  project:
  {
    id: 'signals-p',
    title: 'Two ends that disagree',
    instructions: `<p>Copying files between Anna and the server takes ages. Somebody has "optimised" the port on the switch.</p>
<p>Find the port with the wrong setting on <b>SW1</b>, look at the errors, and let both ends agree by themselves again. Then measure with <code>iperf3 -c 192.168.1.90 -t 2</code> on Anna's computer.</p>`,
    kind: 'net',
    net: `pc anna 14,50 ip=192.168.1.10/24
switch sw1 50,50 host=SW1
server files 86,50 ip=192.168.1.90/24 label="File server"
anna -- sw1:g0/1
sw1:g0/2 -- files
config sw1
 interface g0/2
  description File server
  speed 100
  duplex half
end`,
    more: {files: { serve: { iperf: true } }},
    open: 'sw1',
    h: 200,
    cap: 'sw1',
    keep: true,
    play: `@anna
iperf3 -c 192.168.1.90 -t 1`,
    goals: [
    { t: 'You looked at the errors of the ports', f: function (n, h) { return (h.ran('sw1', /show int(erfaces?)? (counters|g|gi)/i) || h.ran('sw1', /sh\w* int\w*/)); } },
    { t: 'The port to the file server runs with full duplex', f: function (n, h) { return (h.port('sw1', 'g0/2').duplex === 'full'); } },
    { t: 'And with 1,000 Mbit/s', f: function (n, h) { return (h.port('sw1', 'g0/2').speed === 1000); } },
    { t: 'You measured again from Anna\'s computer', f: function (n, h) { return (h.ran('anna', /iperf3 -c/)); } }
  ],
    hint: 'In the port settings: <code>duplex auto</code> and <code>speed auto</code>.',
    solution: `@sw1
show interfaces status
show interfaces counters errors
configure terminal
interface g0/2
duplex auto
speed auto
end
@anna
iperf3 -c 192.168.1.90 -t 1`
  }
});
