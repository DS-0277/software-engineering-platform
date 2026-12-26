window.LESSONS.push({
  id: 'fix-ospf',
  title: 'Break-fix: OSPF',
  summary: 'Five neighbour relationships that won\'t form or misbehave.',
  sections: [
    {
      heading: 'What has to match',
      html: `
<p>Two routers on a link only become neighbours if their hellos fit together:</p>
<ul><li>the same <b>network and mask</b></li><li>the same <b>area</b></li><li>the same <b>hello and dead timers</b></li><li>the same <b>password</b>, if there is one</li><li>different <b>router IDs</b></li><li>and the interface isn't <b>passive</b></li></ul>
<p>To get from ExStart to Full, the <b>MTU</b> also has to be the same.</p>
<p>Three commands show almost everything: <code>show ip ospf neighbor</code> (who is there?), <code>show ip ospf interface brief</code> (which interfaces take part, in which area?) and <code>show ip ospf interface g0/0</code> (timers, network type, passive).</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-ospf-1',
      title: 'Ticket 1: the new router stays alone',
      instructions: `<p>"R2 has been configured, but doesn't see any neighbours." Compare the interfaces of both routers.</p>`,
      kind: 'net',
      net: `laptop anna 8,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 34,50 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 host=R1
router r2 66,50 g0/0=192.168.2.1/24 g0/1=10.0.12.2/30 host=R2
pc ben 92,50 ip=192.168.2.10/24 gw=192.168.2.1 label=Ben
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r2:g0/0 -- ben
config r1
router ospf 1
 router-id 1.1.1.1
 passive-interface g0/0
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 passive-interface g0/0
 network 192.168.2.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 1
end`,
      open: 'r2',
      h: 220,
      cap: 'r2',
      warm: 60000,
      goals: [
      { t: 'R1 and R2 are full neighbours', f: function (n, h) { return (/FULL/.test(h.show('r1', 'show ip ospf neighbor'))); } },
      { t: 'Anna reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.2.10')); } }
    ],
      hint: '<code>show ip ospf interface brief</code> on both. A new <code>network</code> line with the same range replaces the old one.',
      solution: `@r1
show ip ospf interface brief
@r2
show ip ospf interface brief
configure terminal
router ospf 1
no network 10.0.12.0 0.0.0.3 area 1
network 10.0.12.0 0.0.0.3 area 0
end
@wait 60`
    },
    {
      id: 'fix-ospf-2',
      title: 'Ticket 2: somebody wanted it faster',
      instructions: `<p>"Since yesterday, the two don't see each other any more. Somebody has read that shorter timers are better." It should stay fast: 5 seconds for the hello, 20 for the dead interval, on both sides.</p>`,
      kind: 'net',
      net: `router r1 26,50 g0/0=10.0.12.1/30 lo0=192.168.1.1/24 host=R1
router r2 74,50 g0/0=10.0.12.2/30 lo0=192.168.2.1/24 host=R2
r1:g0/0 -- r2:g0/0
config r1
interface g0/0
 ip ospf hello-interval 5
router ospf 1
 router-id 1.1.1.1
 network 0.0.0.0 255.255.255.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 0.0.0.0 255.255.255.255 area 0
end`,
      open: 'r1',
      h: 200,
      cap: 'r1',
      warm: 60000,
      goals: [
      { t: 'R1 and R2 are full neighbours', f: function (n, h) { return (/FULL/.test(h.show('r1', 'show ip ospf neighbor'))); } },
      { t: 'Both say hello every 5 seconds', f: function (n, h) { return (['r1', 'r2'].every((r) => /Hello 5, Dead 20/.test(h.show(r, 'show ip ospf interface g0/0')))); } }
    ],
      hint: 'The dead interval follows by itself: four times the hello. Unless somebody has set it.',
      solution: `@r1
show ip ospf interface g0/0
@r2
show ip ospf interface g0/0
configure terminal
interface g0/0
ip ospf hello-interval 5
end
@wait 40`
    },
    {
      id: 'fix-ospf-3',
      title: 'Ticket 3: stuck at the beginning',
      instructions: `<p>"We see the neighbour, but no routes come in." The line between them goes over a provider that only allows 1400 bytes, so 1400 is right.</p>`,
      kind: 'net',
      net: `router r1 26,50 g0/0=10.0.12.1/30 lo0=192.168.1.1/24 host=R1
router r2 74,50 g0/0=10.0.12.2/30 lo0=192.168.2.1/24 host=R2
r1:g0/0 -- r2:g0/0
config r1
interface g0/0
 mtu 1400
router ospf 1
 router-id 1.1.1.1
 network 0.0.0.0 255.255.255.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 0.0.0.0 255.255.255.255 area 0
end`,
      open: 'r1',
      h: 200,
      cap: 'r1',
      warm: 60000,
      goals: [
      { t: 'R1 and R2 are full neighbours', f: function (n, h) { return (/FULL/.test(h.show('r1', 'show ip ospf neighbor'))); } },
      { t: 'The MTU is 1400 on both sides', f: function (n, h) { return (['r1', 'r2'].every((r) => /mtu 1400/.test(h.show(r, 'show running-config interface g0/0')))); } }
    ],
      solution: `@r1
show ip ospf neighbor
@r2
show interfaces g0/0
configure terminal
interface g0/0
mtu 1400
end
@wait 60`
    },
    {
      id: 'fix-ospf-4',
      title: 'Ticket 4: twins',
      instructions: `<p>"R3 is a copy of R2, we only changed the addresses. Now the routes come and go." Both should work.</p>`,
      kind: 'net',
      net: `router r2 14,50 g0/0=10.0.12.2/30 lo0=192.168.2.1/24 host=R2
router r1 50,50 g0/0=10.0.12.1/30 g0/1=10.0.13.1/30 lo0=192.168.1.1/24 host=R1
router r3 86,50 g0/0=10.0.13.2/30 lo0=192.168.3.1/24 host=R3
r2:g0/0 -- r1:g0/0
r1:g0/1 -- r3:g0/0
config r1
router ospf 1
 router-id 1.1.1.1
 network 0.0.0.0 255.255.255.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 network 0.0.0.0 255.255.255.255 area 0
end
config r3
router ospf 1
 router-id 2.2.2.2
 network 0.0.0.0 255.255.255.255 area 0
end`,
      open: 'r1',
      h: 200,
      cap: false,
      warm: 60000,
      goals: [
      { t: 'R1 sees two different neighbours', f: function (n, h) { return (/2\.2\.2\.2/.test(h.show('r1', 'show ip ospf neighbor')) && /3\.3\.3\.3/.test(h.show('r1', 'show ip ospf neighbor'))); } },
      { t: 'R1 knows the networks of both', f: function (n, h) { return (/192\.168\.2\./.test(h.show('r1', 'show ip route ospf')) && /192\.168\.3\./.test(h.show('r1', 'show ip route ospf'))); } },
      { t: 'R2 reaches R3', f: function (n, h) { return (h.ping('r2', '192.168.3.1')); } }
    ],
      hint: 'On R3: a new <code>router-id 3.3.3.3</code>, then <code>clear ip ospf process</code>.',
      solution: `@r1
show ip ospf neighbor
@r3
configure terminal
router ospf 1
router-id 3.3.3.3
end
clear ip ospf process
yes
@wait 90`
    }
  ],
  quiz: [
    { q: 'Two routers don\'t see each other as neighbours at all. Which of these can\'t be the reason?', options: ['Different areas', 'Different timers', 'A passive interface', 'Different process numbers'], answer: 3, explain: 'The process number only counts on the router itself.' },
    { q: 'The neighbour appears for some seconds with ExStart, then it starts again from the beginning. What do you compare?', options: ['The hostnames', 'The MTU', 'The areas', 'The passwords'], answer: 1, explain: 'Hellos are small and get through. The packets with the lists are refused.' },
    { q: 'Two routers have the same router ID. How does this show?', options: ['Both routers restart', 'Nothing happens', 'Routes come and go, because the others think it is one single router', 'The interfaces are switched off'], answer: 2, explain: 'Every change by one looks to the others like a contradiction to the other.' }
  ],
  project:
  {
    id: 'fix-ospf-p',
    title: 'Ticket 5: the whole triangle',
    instructions: `<p>"The new network plan has been put into practice. Only half of it works." Three sites, OSPF area 0 everywhere. Find <b>three</b> faults, one after the other.</p>
<ul><li>Every router has two full neighbours.</li><li>Anna, Ben and Lena reach each other.</li><li>To the computers, still no hellos.</li></ul>`,
    kind: 'net',
    net: `laptop anna 6,20 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 30,34 g0/0=192.168.1.1/24 g0/1=10.0.12.1/30 g0/2=10.0.13.1/30 host=R1
router r2 72,34 g0/0=192.168.2.1/24 g0/1=10.0.12.2/30 g0/2=10.0.23.1/30 host=R2
router r3 50,78 g0/0=192.168.3.1/24 g0/1=10.0.13.2/30 g0/2=10.0.23.2/30 host=R3
pc ben 95,20 ip=192.168.2.10/24 gw=192.168.2.1 label=Ben
laptop lena 84,84 ip=192.168.3.10/24 gw=192.168.3.1 label=Lena
anna -- r1:g0/0
r1:g0/1 -- r2:g0/1
r1:g0/2 -- r3:g0/1
r2:g0/2 -- r3:g0/2
r2:g0/0 -- ben
r3:g0/0 -- lena
config r1
router ospf 1
 router-id 1.1.1.1
 passive-interface g0/0
 passive-interface g0/1
 network 0.0.0.0 255.255.255.255 area 0
end
config r2
router ospf 1
 router-id 2.2.2.2
 passive-interface g0/0
 network 10.0.0.0 0.0.255.255 area 0
end
config r3
interface g0/2
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 Birch
router ospf 1
 router-id 3.3.3.3
 passive-interface g0/0
 network 0.0.0.0 255.255.255.255 area 0
end`,
    open: 'r1',
    h: 330,
    cap: false,
    warm: 60000,
    goals: [
    { t: 'Every router has two full neighbours', f: function (n, h) { return (['r1', 'r2', 'r3'].every((r) => (h.show(r, 'show ip ospf neighbor').match(/FULL/g) || []).length === 2)); } },
    { t: 'Anna, Ben and Lena reach each other', f: function (n, h) { return (h.ping('anna', '192.168.2.10') && h.ping('ben', '192.168.3.10') && h.ping('lena', '192.168.1.10')); } },
    { t: 'No hellos go to the computers', f: function (n, h) { return (['r1', 'r2', 'r3'].every((r) => /passive-interface GigabitEthernet0\/0/.test(h.show(r, 'show running-config'))) && h.ping('anna', '192.168.2.10')); } }
  ],
    hint: 'R1: which interfaces are passive? R2: which networks take part? R2 and R3: do both use a password, or neither of them?',
    solution: `@r1
show ip protocols
configure terminal
router ospf 1
no passive-interface g0/1
end
@r2
show ip protocols
configure terminal
router ospf 1
network 192.168.2.0 0.0.0.255 area 0
interface g0/2
ip ospf authentication message-digest
ip ospf message-digest-key 1 md5 Birch
end
@wait 90
@r1
show ip ospf neighbor
show ip route ospf`
  }
});
