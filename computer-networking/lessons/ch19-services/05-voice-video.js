window.LESSONS.push({
  id: 'voice-video',
  title: 'Voice, video and one for many',
  summary: 'Sound in small pieces, the buffer that smooths it, and streams for a whole group.',
  sections: [
    {
      heading: 'A call has two parts',
      html: `
<p>First the <b>signalling</b>: who calls whom, does it ring, which format? In the telephone world, that is <b>SIP</b> on port 5060 or 5061. Then the <b>sound</b> itself: <b>RTP</b> over UDP, usually 50 packets a second with 20 ms of sound each. They often take different ways, and so it can happen that it rings but nobody hears anything: the firewall or the NAT lets through one part and not the other.</p>
<div class="tbl"><table><tr><th>Enough for</th><th>Needs per direction</th></tr><tr><td>Speech with Opus</td><td>about 30 to 60 kbit/s</td></tr><tr><td>Video call in HD</td><td>about 1.5 to 3 Mbit/s</td></tr><tr><td>Loss</td><td>below 1 %, repair hides a little more</td></tr><tr><td>Delay from mouth to ear</td><td>below 150 ms feels natural, above 250 ms people talk over each other</td></tr></table></div>
`
    },
    {
      heading: 'Late is as bad as lost',
      html: `
<p>RTP over UDP doesn't repeat anything by itself. A sound that comes half a second later is of no use to anybody. But packets don't arrive evenly: this wavering is called <b>jitter</b>. So the receiver waits a moment before it plays, in the <b>jitter buffer</b>. A small buffer means gaps, a large one means delay. Good programs adapt it all the time.</p>
`
    },
    {
      heading: 'WebRTC in the browser',
      html: `
<p>Browsers use <b>WebRTC</b>. It contains everything: STUN and TURN find a way through the NAT (Chapter 14), DTLS exchanges the keys, SRTP encrypts sound and picture. In a call with many people, everybody sends only one stream to a server (an SFU), and the server passes it on, in small to those who only see a small picture. Newer live services also carry media over QUIC.</p>
`
    },
    {
      heading: 'One stream for many',
      html: `
<p>A film for 100 screens would be 100 streams with normal packets. With <b>multicast</b>, the server sends it only once, to a group address such as <code>239.1.1.1</code>. Whoever wants to see it says so with <b>IGMP</b>. Switches listen in (<b>IGMP snooping</b>) and send the stream only to these ports. Routers pass it on with <b>PIM</b>.</p>
<p>IPv4 groups lie between <code>224.0.0.0</code> and <code>239.255.255.255</code>, and those from <code>239</code> are for your own network. On the open internet, multicast isn't passed on, so streaming services use CDNs instead.</p>
`
    }
  ],
  exercises: [
    {
      id: 'voice-video-1',
      title: 'Rescue the call',
      instructions: `<p>Anna calls the workshop over a bad mobile line: 40 ms of jitter and 2 % loss.</p>
<ol><li>Call for five seconds: <code>baresip -e "/dial sip:ben@203.0.113.20" -t 5</code>. Read what was lost and what came too late.</li><li>In the file <code>~/.baresip/config</code>, make the buffer larger: <code>audio_jitter_buffer_ms</code>. Call again.</li><li>Switch on the repair as well: <code>opus_inbandfec yes</code>. Each packet then also carries a rough copy of the one before it.</li><li>Goal: at most 1 % gaps, and at most 150 ms from mouth to ear.</li></ol>`,
      kind: 'net',
      net: `laptop anna 12,45 ip=198.51.100.10/24 gw=198.51.100.1 label="Anna, on the road"
router net 48,45 g0/0=198.51.100.1/24 g0/1=203.0.113.1/24 label=Internet
laptop ben 86,45 ip=203.0.113.20/24 gw=203.0.113.1 label="Ben, workshop"
anna -- net:g0/0 ms=20 jitter=40 loss=0.02
net:g0/1 -- ben ms=5`,
      more: {anna:{files:{'~/.baresip/config':'# How long sound waits before it is played, in ms\naudio_jitter_buffer_ms 5\n\n# Send a rough copy of the previous 20 ms with every packet\nopus_inbandfec no\n'}},
ben:{files:{'~/.baresip/config':'audio_jitter_buffer_ms 60\nopus_inbandfec yes\n'},serve:{phone:true}}},
      open: 'anna',
      h: 230,
      cap: 'anna',
      seed: 11,
      goals: [
      { t: 'You heard the bad version', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /gaps in the sound\s+\d+ \(([\d.]+)/.exec(l.out); return m && +m[1] > 4; })); } },
      { t: 'At most 1 % gaps and at most 150 ms', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /gaps in the sound\s+\d+ \(([\d.]+)[^]*mouth to ear\s+(\d+)/.exec(l.out); return !l.before && m && +m[1] <= 1 && +m[2] <= 150; })); } },
      { t: 'You saw the call in the packet list', f: function (n, h) { return (h.seen('sip', 'anna') && h.seen('rtp', 'anna')); } }
    ],
      ask: [
      { q: 'Why not simply 500 ms of buffer?', options: [['Then the two talk over each other', 'Every millisecond in the buffer comes on top of the way. From about a quarter of a second, a talk becomes tiring.'], ['The jitter gets bigger from it', 'The buffer hides the jitter, it doesn\'t change it.'], ['The memory isn\'t large enough', 'Half a second of sound is only a few kilobytes.']], answer: 0 }
    ],
      hint: 'The buffer should be about as large as the largest delay between two packets. For the repair, it needs another 20 ms, because the copy comes with the next packet.',
      solfiles: {
      'anna:~/.baresip/config': `# How long sound waits before it is played, in ms
audio_jitter_buffer_ms 80

# Send a rough copy of the previous 20 ms with every packet
opus_inbandfec yes
`
    },
      solution: `@anna
baresip -e "/dial sip:ben@203.0.113.20" -t 5
@write anna:~/.baresip/config
baresip -e "/dial sip:ben@203.0.113.20" -t 5`
    },
    {
      id: 'voice-video-2',
      title: 'It rings, but it is silent',
      instructions: `<p>Anna calls a customer. It rings, the customer answers, but neither of them hears anything. What is the most likely cause?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'SIP gets through, but the RTP packets are blocked', why: 'The sound uses other UDP ports, which are only agreed during the call. The firewall has to know that, or the phone uses STUN and TURN.' },
      { text: 'The line is too slow', why: 'Speech needs very little. And a slow line would give gaps, not silence.' },
      { text: 'The certificate has expired', why: 'Then the signalling would fail.' },
      { text: 'The DNS server is down', why: 'Then it wouldn\'t even ring.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why does speech use UDP and not TCP?', options: ['UDP is encrypted', 'A sound that is repeated comes too late anyway', 'TCP can\'t carry sound', 'UDP packets are never lost'], answer: 1, explain: 'TCP would also hold back all the later packets until the lost one is there.' },
    { q: 'What does a jitter buffer do?', options: ['It makes the line faster', 'It repeats lost packets', 'It delays the sound a little, so that packets that waver still come in time', 'It compresses the sound'], answer: 2, explain: 'Too small means gaps, too large means delay.' },
    { q: 'What is IGMP for?', options: ['A computer says which group it wants to receive', 'It encrypts the stream', 'It finds the shortest way between routers', 'It gives out addresses'], answer: 0, explain: 'The router and the switches then know where the stream is needed.' },
    { q: '50 screens show the same film with multicast. How often does it leave the server?', options: ['50 times', 'Twice, for safety', 'Once for each switch', 'Once'], answer: 3, explain: 'Routers and switches make the copies, as late as possible.' }
  ],
  project:
  {
    id: 'voice-video-p',
    title: 'One film for the showroom',
    instructions: `<p>In the showroom, three screens show the same film from <code>film</code>, in another network. At the moment, nothing arrives, and the last test filled every cable of the switch, even the one to the printer.</p>
<ol><li>On <code>r1</code>, switch on multicast: <code>ip multicast-routing</code>, <code>ip pim rp-address 10.0.0.1</code>, and <code>ip pim sparse-mode</code> on both interfaces.</li><li>On <code>sw1</code>, somebody has switched off the listening in: <code>ip igmp snooping</code></li><li>After a minute, look at <code>show ip igmp groups</code> on <code>r1</code> and <code>show ip igmp snooping groups</code> on <code>sw1</code>.</li><li>Send from <code>film</code>: <code>iperf -c 239.1.1.1 -u -b 1M -t 3</code>. Nothing arrives? Look at the third line of its output, and at what a router does with it. Then send with <code>-T 8</code>.</li></ol>`,
    kind: 'net',
    net: `server film 9,45 ip=192.0.2.20/24 gw=192.0.2.1 label="film"
router r1 30,45 g0/0=192.0.2.1/24 g0/1=10.0.0.1/24 label=r1
switch sw1 55,45 label=sw1
pc screen1 85,12 ip=10.0.0.11/24 gw=10.0.0.1 label="Screen 1"
pc screen2 91,38 ip=10.0.0.12/24 gw=10.0.0.1 label="Screen 2"
pc screen3 85,62 ip=10.0.0.13/24 gw=10.0.0.1 label="Screen 3"
printer printer 60,80 ip=10.0.0.40/24 gw=10.0.0.1 label=Printer
film -- r1:g0/0
r1:g0/1 -- sw1:g0/1
sw1:g0/2 -- screen1
sw1:g0/3 -- screen2
sw1:g0/4 -- screen3
sw1:g0/5 -- printer
config sw1
no ip igmp snooping
end`,
    more: {screen1:{serve:{cast:{group:'239.1.1.1'}}},screen2:{serve:{cast:{group:'239.1.1.1'}}},screen3:{serve:{cast:{group:'239.1.1.1'}}}},
    open: 'r1',
    h: 290,
    cap: 'r1',
    goals: [
    { t: 'The router knows that somebody is listening', f: function (n, h) { return (/239\.1\.1\.1/.test(h.show('r1', 'show ip igmp groups')) && h.saw('r1', /239\.1\.1\.1/)); } },
    { t: 'The film reaches all three screens', f: function (n, h) { return ((h.show('film', 'iperf -c 239.1.1.1 -u -b 1M -t 1 -T 8'), ['screen1', 'screen2', 'screen3'].every(function (s) { return h.dev(s).services.cast.me.got > 20; })) && h.ran('film', /iperf .*-T/)); } },
    { t: 'The printer is left in peace', f: function (n, h) { return (!/no ip igmp snooping/.test(h.config('sw1'))); } }
  ],
    ask: [
    { q: 'Why did the first stream end at the router?', options: [['The screens were switched off', 'They had long since joined the group.'], ['The group address was wrong', 'It was the same both times.'], ['It was sent with a time to live of 1', 'That is the usual setting for multicast, so that a stream doesn\'t leave the building by accident. The first router throws it away.']], answer: 2 }
  ],
    hint: 'The router asks once a minute who is listening. If the group is missing in the list, wait a moment.',
    solution: `@film
iperf -c 239.1.1.1 -u -b 1M -t 3
@r1
conf t
ip multicast-routing
ip pim rp-address 10.0.0.1
interface range g0/0 - 1
ip pim sparse-mode
end
@sw1
conf t
ip igmp snooping
end
@wait 65
show ip igmp snooping groups
@r1
show ip igmp groups
@film
iperf -c 239.1.1.1 -u -b 1M -t 3
iperf -c 239.1.1.1 -u -b 1M -t 3 -T 8
@r1
show ip mroute`
  }
});
