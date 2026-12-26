window.LESSONS.push({
  id: 'network-certifications',
  title: 'Certifications and next steps',
  summary: 'What the exams test, which chapters help, and what counts more than a certificate.',
  sections: [
    {
      heading: 'Is it worth it?',
      html: `
<p>An honest answer: in networking more often than elsewhere. Many job offers name the <b>CCNA</b>, and if you have no experience at work yet, it opens the first door. It doesn't replace being able to do it. In the interview, nobody asks for your points, but everybody asks why the ping doesn't get through.</p>
<p><b>Which one first?</b> Network+ is broad and vendor-neutral: many terms, a little of everything. The CCNA goes deeper, with commands of one vendor and more search for faults. If you have done the labs in this course, the CCNA is closer.</p>
`,
      tip: '<b>As of December 2026:</b> From 3 February 2027, the CCNA is tested in its new version 2.0. This course follows the new version. CompTIA expects to replace the present Network+ (N10-009) during 2027. Look at the official page before you book, or buy a book.'
    },
    {
      heading: 'Working in the exam',
      html: `
<ul><li><b>Read the question to the end.</b> "Which TWO" and "NOT" are easily overlooked.</li><li><b>Subnetting has to be quick.</b> If you need more than 30 seconds for a /27, go back to the <a href="#/lesson/subnet-drill">subnetting drill</a> every day for a week.</li><li><b>In labs, save</b>: <code>copy running-config startup-config</code>. Do it after each task.</li><li><b>Test what you have built.</b> A ping takes three seconds.</li><li>You usually can't go back in the CCNA. So don't get stuck on one question.</li></ul>
`
    },
    {
      heading: 'Where to now?',
      html: `
<div class="tbl"><table><tr><th>If you liked …</th><th>then go on with …</th></tr><tr><td>Switches, routing, offices</td><td>CCNP Enterprise, a small home lab with used devices</td></tr><tr><td>Linux, Python, automation</td><td>Cisco's automation track, Ansible, and the <a href="../devops/index.html">DevOps course</a> here in the library</td></tr><tr><td>Cloud networks</td><td>The networking certificate of your cloud provider</td></tr><tr><td>Security</td><td>Security+, then practise attacks legally in your own lab</td></tr><tr><td>Internet and BGP</td><td>The free courses of RIPE NCC, and a visit to a network operators' meeting</td></tr></table></div>
`
    },
    {
      heading: 'Your own lab',
      html: `
<p>The best next step isn't a certificate, but <b>something of your own</b>. With Containerlab or GNS3, dozens of routers run on one laptop. Build the three sites from Chapter 26 there again, with real software. It will feel familiar, and it will break in new places.</p>
<div class="home-box"><b>Three routers on your laptop</b><p>Containerlab starts whole networks from one text file. It needs Linux and Docker. With the free software FRR, you get routers whose console feels almost like the one here. $ sudo containerlab deploy -t three-sites.clab.yml $ docker exec -it clab-three-sites-r1 vtysh</p></div>
`
    }
  ],
  exercises: [
    {
      id: 'network-certifications-1',
      title: 'Which one first?',
      instructions: `<p>Dan repairs PCs today and wants to work in a network team in a year. The job offers say "CCNA desirable". Dan has finished this course. What fits best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'First Network+, then the CCNA', why: 'Possible, but it is an extra year of terms that Dan already knows.' },
      { text: 'The CCNA in its new version, plus a small project of Dan\'s own', why: 'It is what the offers ask for, and the project gives something to talk about.' },
      { text: 'The highest certificate straight away', why: 'Without practice, that is learned by heart, and the first interview shows it.' },
      { text: 'None at all', why: 'Possible for people with experience. Without it, Dan would often not even be invited.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What is the biggest difference between Network+ and the CCNA?', options: ['Network+ is only about Wi-Fi', 'Network+ covers many vendors and terms, the CCNA goes deeper and works with Cisco\'s commands', 'The CCNA has no practical part', 'There isn\'t any'], answer: 1, explain: 'Both share the basics: layers, addresses, switching, routing, faults.' },
    { q: 'In an exam lab, everything works. What must you not forget?', options: ['To write a comment', 'To save the configuration', 'To restart the router', 'To delete the access lists'], answer: 1, explain: '<code>copy running-config startup-config</code>. It costs two seconds, and points if it is missing.' },
    { q: 'What convinces most in an interview, next to a certificate?', options: ['A second certificate', 'A long list of products', 'A lab of your own that you can explain', 'Good marks at school'], answer: 2, explain: 'You can talk about it for half an hour, and every answer comes from your own experience.' }
  ],
  project:
  {
    id: 'network-certifications-p',
    title: 'Mock exam, CCNA style',
    instructions: `<p>Seven tasks, 25 minutes. As in the real exam: no hints on the way, and commands count.</p>
<ol><li><b>SW1</b>: VLAN 10 <code>SALES</code> with g0/1, VLAN 20 <code>TECH</code> with g0/2. g0/8 is a trunk that only lets 10 and 20 through.</li><li><b>R1</b>: OSPF process 1, router ID <code>1.1.1.1</code>, area 0, on g0/1 and both subinterfaces. No hellos into VLAN 10 and 20.</li><li><b>R1</b>: PC2 must not reach SRV over HTTP. Everything else stays permitted. A numbered list, <code>110</code>, inbound at g0/0.20.</li><li><b>R1</b>: IPv6: a static route to <code>2001:db8:30::/64</code> over <code>2001:db8:12::2</code>.</li><li><b>R1</b>: administration only with SSH version 2, user <code>admin</code>, secret <code>Exam-2027</code>, domain <code>lab.example</code>, only from <code>172.16.0.0/24</code> (list <code>10</code> at the vty lines).</li><li><b>SW1</b>: at g0/1, port security with one address at most, learned with <code>sticky</code>. If somebody breaks it, the port goes off.</li><li><b>Save</b> on both.</li></ol>`,
    kind: 'net',
    net: `pc pc1 8,18 ip=192.168.10.11/24 gw=192.168.10.1 ip6=2001:db8:10::11/64 gw6=2001:db8:10::1 os=linux label="PC1"
pc pc2 8,60 ip=192.168.20.12/24 gw=192.168.20.1 os=linux label="PC2"
switch sw1 30,38 label="SW1"
router r1 52,38 count=3 label="R1"
router r2 74,38 count=3 g0/0=10.0.12.2/30,2001:db8:12::2/64 g0/1=192.168.30.1/24 label="R2"
server srv 88,74 ip=192.168.30.30/24 gw=192.168.30.1 label="SRV"
laptop adm 52,76 ip=172.16.0.10/24 gw=172.16.0.1 os=linux label="ADMIN"
pc1 -- sw1:g0/1
pc2 -- sw1:g0/2
sw1:g0/8 -- r1:g0/0
r1:g0/1 -- r2:g0/0 ms=2
r2:g0/1 -- srv
r1:g0/2 -- adm
config sw1
 hostname SW1
end
config r1
 hostname R1
 interface g0/0
  no shutdown
 interface g0/0.10
  encapsulation dot1q 10
  ip address 192.168.10.1 255.255.255.0
  ipv6 address 2001:db8:10::1/64
 interface g0/0.20
  encapsulation dot1q 20
  ip address 192.168.20.1 255.255.255.0
 interface g0/1
  ip address 10.0.12.1 255.255.255.252
  ipv6 address 2001:db8:12::1/64
  no shutdown
 interface g0/2
  ip address 172.16.0.1 255.255.255.0
  no shutdown
end
config r2
 hostname R2
 router ospf 1
  router-id 2.2.2.2
  network 10.0.12.0 0.0.0.3 area 0
  network 192.168.30.0 0.0.0.255 area 0
end`,
    more: {srv:{serve:{http:{'/':'SRV\n'},ssh:{users:{admin:'x'}}}}},
    open: 'sw1',
    h: 320,
    cap: false,
    warm: 45000,
    timer: 25,
    keep: true,
    goals: [
    { t: '1. VLANs and trunk', f: function (n, h) { return (/^10 +SALES .*Gi0\/1/m.test(h.show('sw1', 'show vlan brief')) && /^20 +TECH .*Gi0\/2/m.test(h.show('sw1', 'show vlan brief')) && /switchport trunk allowed vlan 10,20/.test(h.show('sw1', 'show running-config interface g0/8'))); } },
    { t: '2. OSPF, and PC1 reaches SRV', f: function (n, h) { return (h.ping('pc1', '192.168.30.30') && /router-id 1\.1\.1\.1/.test(h.config('r1')) && (h.config('r1').match(/passive-interface GigabitEthernet0\/0\.[12]0|passive-interface default/g) || []).length >= 1 && /192\.168\.20\.0\/24/.test(h.show('r2', 'show ip route'))); } },
    { t: '3. The access list', f: function (n, h) { return (!h.open('pc2', '192.168.30.30', 80) && h.ping('pc2', '192.168.30.30') && h.open('pc2', '192.168.30.30', 22) && /access-group 110 in/.test(h.show('r1', 'show running-config interface g0/0.20'))); } },
    { t: '4. The IPv6 route', f: function (n, h) { return (/2001:DB8:30::\/64[^]*2001:DB8:12::2/i.test(h.show('r1', 'show ipv6 route static'))); } },
    { t: '5. SSH only from the admin network', f: function (n, h) { return (h.open('adm', '172.16.0.1', 22) && !h.open('pc1', '192.168.10.1', 22) && !h.open('adm', '172.16.0.1', 23) && /ip ssh version 2/.test(h.config('r1')) && /username admin .*secret/.test(h.config('r1')) && /access-class 10 in/.test(h.config('r1'))); } },
    { t: '6. Port security', f: function (n, h) { return ((function (t) { return /port-security mac-address sticky/.test(t) && !/violation (restrict|protect)/.test(t) && /switchport port-security\n/.test(t + '\n'); })(h.show('sw1', 'show running-config interface g0/1')) && h.ping('pc1', '192.168.10.1')); } },
    { t: '7. Saved', f: function (n, h) { return (/access-list 110|access-list extended 110/.test(h.show('r1', 'show startup-config')) && /port-security/.test(h.show('sw1', 'show startup-config'))); } }
  ],
    solution: `@sw1
enable
configure terminal
vlan 10
name SALES
vlan 20
name TECH
interface g0/1
switchport mode access
switchport access vlan 10
switchport port-security mac-address sticky
switchport port-security maximum 1
switchport port-security
interface g0/2
switchport mode access
switchport access vlan 20
interface g0/8
switchport mode trunk
switchport trunk allowed vlan 10,20
end
copy running-config startup-config

@r1
enable
configure terminal
router ospf 1
router-id 1.1.1.1
network 10.0.12.0 0.0.0.3 area 0
network 192.168.10.0 0.0.0.255 area 0
network 192.168.20.0 0.0.0.255 area 0
passive-interface g0/0.10
passive-interface g0/0.20
exit
access-list 110 deny tcp host 192.168.20.12 host 192.168.30.30 eq 80
access-list 110 permit ip any any
interface g0/0.20
ip access-group 110 in
exit
ipv6 unicast-routing
ipv6 route 2001:db8:30::/64 2001:db8:12::2
username admin secret Exam-2027
ip domain-name lab.example
crypto key generate rsa modulus 2048
ip ssh version 2
access-list 10 permit 172.16.0.0 0.0.0.255
line vty 0 4
login local
transport input ssh
access-class 10 in
end
copy running-config startup-config

@wait 60
@pc1
ping -c 2 192.168.30.30`
  }
});
