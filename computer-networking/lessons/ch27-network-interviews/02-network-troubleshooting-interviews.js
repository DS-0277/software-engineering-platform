window.LESSONS.push({
  id: 'network-troubleshooting-interviews',
  title: 'Troubleshooting interviews',
  summary: 'A broken network, somebody watching, and you say aloud what you are thinking.',
  sections: [
    {
      heading: 'How it works',
      html: `
<p>Either you get a terminal, or only a conversation: "Our branch can't reach the intranet. Go!" Nobody expects you to find it in three minutes. This is what is being rated:</p>
<div class="tbl"><table><tr><th>What counts</th><th>What it looks like</th></tr><tr><td><b>Questions first</b></td><td>Who, what, since when, what was changed</td></tr><tr><td><b>A guess, then a test</b></td><td>"If it's the DNS, the address has to work without a name"</td></tr><tr><td><b>Halving</b></td><td>Test in the middle of the way, not at each station</td></tr><tr><td><b>Care</b></td><td>Look before you change, one change at a time</td></tr><tr><td><b>Speaking</b></td><td>The other person always knows what you are doing, and why</td></tr></table></div>
`
    },
    {
      heading: 'The sentence that always helps',
      html: `
<p>> "I suspect … because … . I'll check it with … . If I'm wrong, I should see … ."</p>
<p>It costs five seconds and shows everything they are looking for.</p>
`,
      tip: 'Stuck? Sum up aloud: "What I know: … . What I\'ve ruled out: … . Not tested yet: … ." In half of all cases, you find the next step while you are speaking. And the interviewer gets the chance to help you.'
    }
  ],
  exercises: [
    {
      id: 'network-troubleshooting-interviews-1',
      title: 'Your first five minutes',
      instructions: `<p>"The harbour can't reach the intranet." What do you do first, what later?</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask: everybody or one person, since when, what was changed?', 'Repeat it yourself, from an affected computer', 'Ping the address of the server, without a name', 'Follow the way and find the last station that answers', 'Look at this station: neighbours, routes, log', 'Change one thing, and test again']
    }
  ],
  quiz: [
    { q: 'The interviewer says: "It isn\'t the DNS." What do you do?', options: ['Prove that it is the DNS after all', 'Ask how that was found out, and go on with the next guess', 'Give up', 'Restart the server'], answer: 1, explain: 'Hints in interviews are meant kindly. Take them, but it is good to ask for the reason.' },
    { q: 'Which first question brings the most?', options: ['"Which switch model is it?"', '"How old is the cabling?"', '"Who is affected, since when, and what was changed?"', '"Did you try restarting it?"'], answer: 2, explain: 'It halves the search before you have typed a single command.' },
    { q: 'You have found the fault after four minutes. What does a strong candidate do now?', options: ['Leave the room', 'Change three other things that look ugly', 'Repair it, test it from the affected computer, and say how it could have been noticed earlier', 'Say that it was easy'], answer: 2, explain: 'Proof, and one sentence on prevention. That is what stays in the interviewer\'s mind.' }
  ],
  project:
  {
    id: 'network-troubleshooting-interviews-p',
    title: 'A round against the clock',
    instructions: `<p>"This is our test network. From the office, <code>http://intranet.birch.example/</code> should open. It doesn't, for anybody. You have fifteen minutes."</p>
<p>There are <b>two</b> faults that have nothing to do with each other. One hits everybody, the other one only Cleo, who gets her address automatically.</p>
<p>Before each repair, write down your guess on Anna's laptop, for example <code>echo "I suspect the name, because ping to the address works" &gt;&gt; notes.txt</code>. At least two lines that begin with <code>I suspect</code>.</p>`,
    kind: 'net',
    net: `laptop anna 8,16 ip=10.1.0.100/24 gw=10.1.0.1 dns=10.2.0.53 os=linux label="Anna, office"
laptop cleo 8,58 dhcp=yes os=linux label="Cleo, office"
switch sw1 30,36 label="sw1"
router r1 50,16 label="r1"
router r2 72,36 label="r2"
server web 88,14 ip=10.2.0.80/24 gw=10.2.0.1 label="intranet"
server ns 88,74 ip=10.2.0.53/24 gw=10.2.0.1 label="ns, DNS"
switch sw2 72,74 label="sw2"
anna -- sw1:g0/1
cleo -- sw1:g0/2
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- r2:g0/1 ms=3
r2:g0/0 -- sw2:g0/8
sw2:g0/1 -- web
sw2:g0/2 -- ns
config sw1
 hostname sw1
 spanning-tree portfast default
end
config sw2
 hostname sw2
 spanning-tree portfast default
end
config r1
 hostname r1
 interface g0/0
  description office
  ip address 10.1.0.1 255.255.255.0
  no shutdown
 interface g0/1
  description harbour
  ip address 10.9.0.1 255.255.255.252
  ip mtu 1400
  no shutdown
 router ospf 1
  router-id 1.1.1.1
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
 ip dhcp excluded-address 10.1.0.1 10.1.0.99
 ip dhcp pool OFFICE
  network 10.1.0.0 255.255.255.0
  default-router 10.1.0.1
  dns-server 10.2.0.35
end
config r2
 hostname r2
 interface g0/0
  description servers
  ip address 10.2.0.1 255.255.255.0
  no shutdown
 interface g0/1
  description office
  ip address 10.9.0.2 255.255.255.252
  no shutdown
 router ospf 1
  router-id 2.2.2.2
  network 10.0.0.0 0.255.255.255 area 0
  passive-interface g0/0
end`,
    more: {web:{serve:{http:{'/':'Intranet of Birch & Co.\n'}}},ns:{serve:{dns:{zones:{'birch.example':'intranet 300 A 10.2.0.80\n'}}}}},
    open: 'anna',
    h: 310,
    cap: false,
    warm: 50000,
    timer: 15,
    keep: true,
    goals: [
    { t: 'The two routers are neighbours again', f: function (n, h) { return (/FULL/.test(h.show('r1', 'show ip ospf neighbor'))); } },
    { t: 'Anna opens the intranet by name', f: function (n, h) { return (h.web('anna', 'http://intranet.birch.example/').status === 200); } },
    { t: 'Cleo opens it, too, and got everything automatically', f: function (n, h) { return (h.web('cleo', 'http://intranet.birch.example/').status === 200 && /dns-server 10\.2\.0\.53/.test(h.config('r1'))); } },
    { t: 'You wrote down two guesses', f: function (n, h) { return (((h.dev('anna').files['notes.txt'] || '').match(/^\s*I suspect/gmi) || []).length >= 2); } }
  ],
    hint: 'Look at the routers: <code>show ip ospf neighbor</code>. If it stays at EXSTART or EXCHANGE, compare the two ends of the line: <code>show ip interface g0/1</code><br>For Cleo: which DNS server did her laptop get? <code>resolvectl status</code>, or on r1 <code>show running-config | section dhcp</code>',
    solution: `@anna
ping -c 1 10.2.0.80
echo "I suspect the routing, because the gateway answers and nothing behind it" >> notes.txt
@r1
enable
show ip ospf neighbor
show ip interface g0/1
configure terminal
interface g0/1
no ip mtu
end
@wait 60
@cleo
curl http://intranet.birch.example/
@anna
echo "I suspect the DNS server that DHCP gives out, because it only hits Cleo" >> notes.txt
@r1
configure terminal
ip dhcp pool OFFICE
dns-server 10.2.0.53
end
write
@cleo
sudo dhclient
curl http://intranet.birch.example/
@anna
curl http://intranet.birch.example/`
  }
});
