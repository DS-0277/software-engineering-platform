window.LESSONS.push({
  id: 'wifi-security',
  title: 'Wi-Fi security',
  summary: 'WPA2, WPA3, shared passwords or personal sign-in, and open networks.',
  sections: [
    {
      heading: 'The street can listen',
      html: `
<p>Radio doesn't end at the wall. Whoever parks in front of the house receives every frame. So Wi-Fi must encrypt, and it must know who may join.</p>
<div class="tbl"><table><tr><th>Method</th><th>How you join</th><th>What to think of it</th></tr><tr><td><b>Open</b></td><td>Just connect</td><td>Everybody can read what isn't encrypted by the program itself</td></tr><tr><td>WEP, WPA</td><td>Password</td><td>Broken for many years. Never use them</td></tr><tr><td><b>WPA2-Personal</b></td><td>One password for all</td><td>Good with a long password. Somebody who records the greeting can try out passwords at home</td></tr><tr><td><b>WPA3-Personal</b></td><td>One password for all</td><td>Guessing at home no longer works. Always prefer it</td></tr><tr><td><b>WPA2/WPA3-Enterprise</b></td><td>Everybody with their own account or certificate (802.1X)</td><td>The right way for companies</td></tr></table></div>
`
    },
    {
      heading: 'Proving without telling',
      html: `
<p>With WPA2, both sides exchange four messages, the <b>four-way handshake</b>. Both know the password, and each sends a random number. From all of this, both work out the same key and prove it with a check value. <b>The password itself is never sent.</b> After that, each device has its own key.</p>
`
    },
    {
      heading: 'One password or many accounts?',
      html: `
<p>With one shared password, a simple question gets difficult: what happens when Tom leaves the company? You would have to change the password on <b>all</b> devices. With 802.1X, you close Tom's account, and that's it. Chapter 20 shows how this works.</p>
`
    },
    {
      heading: 'Open networks and guests',
      html: `
<p>In a café, everybody uses the same air. Today, nearly all web pages and apps are encrypted with TLS, so a listener sees names of sites, but not the content. A newer option called <b>OWE</b> ("Enhanced Open") encrypts even without a password, as long as both sides know it.</p>
<p>For guests at home or in a shop: a <b>separate network</b> with its own VLAN, and clients that can't see each other. That way, visitors reach the internet and nothing else.</p>
`,
      tip: 'Hiding the network name brings no security. The name is still sent whenever a device connects. And a filter for MAC addresses can be fooled in a minute.'
    }
  ],
  exercises: [
    {
      id: 'wifi-security-1',
      title: 'Join safely',
      instructions: `<p>The access point <b>AP Office</b> is still open. Click it, and in its settings:</p>
<ol><li>Give the network <code>Birch</code> the security <b>WPA2 and WPA3</b> and a password with at least 12 characters.</li><li>Connect Lena's laptop with this password. Use its settings, or <code>nmcli dev wifi connect Birch password ...</code>.</li><li>Look at the four messages in the packet list: filter <code>eapol</code>.</li></ol>`,
      kind: 'net',
      net: `ap ap1 40,30 ssid=Birch ch=1 ch5=36 label="AP Office"
laptop lena 16,76 wifi=Birch ip=192.168.1.12/24
plain sw 70,30 label=Switch
server web 86,78 ip=192.168.1.80/24 label="Web server"
ap1 -- sw
web -- sw`,
      open: 'ap1',
      h: 320,
      cap: 'lena',
      tab: 'settings',
      goals: [
      { t: 'The network is protected with WPA2 and WPA3', f: function (n, h) { return (h.dev('ap1').nets()[0].sec === 'mixed'); } },
      { t: 'The password has at least 12 characters', f: function (n, h) { return (h.dev('ap1').nets()[0].sec !== 'open' && h.dev('ap1').nets()[0].pass.length >= 12); } },
      { t: 'Lena is connected again', f: function (n, h) { return (h.dev('ap1').nets()[0].sec !== 'open' && !!h.dev('lena').radio && h.ping('lena', '192.168.1.80')); } },
      { t: 'You looked at the handshake', f: function (n, h) { return (h.seen('eapol') >= 4 && h.filtered(/eapol/)); } }
    ],
      hint: 'The password in the settings of the laptop must be exactly the same, with upper and lower case.',
      solution: `@set ap1 sec=mixed pass=wood-smells-good-9
@set lena pass=wood-smells-good-9
@wait 6`
    },
    {
      id: 'wifi-security-2',
      title: 'Good idea or false security?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Really helps', 'False security'],
      items: [
      { text: 'WPA3 with a long password', bucket: 'Really helps', why: '' },
      { text: 'Own accounts with 802.1X in the company', bucket: 'Really helps', why: '' },
      { text: 'A separate VLAN for guests', bucket: 'Really helps', why: '' },
      { text: 'Hiding the network name', bucket: 'False security', why: '' },
      { text: 'Allowing only certain MAC addresses', bucket: 'False security', why: 'An attacker listens, copies an allowed address, and is in.' },
      { text: 'Lowering the power so that nobody outside receives anything', bucket: 'False security', why: 'A directional antenna still hears you.' }
    ]
    },
    {
      id: 'wifi-security-3',
      title: 'The password is on the wall',
      instructions: `<p>In the shop, the Wi-Fi password hangs on the wall for customers. The office and the till use the same network. What do you change first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take the note down', why: 'Hundreds of people already know the password.' },
      { text: 'Set up a guest network in its own VLAN, and give the office network a new password', why: 'Then the note may even stay on the wall.' },
      { text: 'Hide the network name', why: 'The customers\' phones still know it.' },
      { text: 'Switch to 5 GHz', why: 'Customers have 5 GHz too.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'When you join a WPA2 network, is the password sent through the air?', options: ['Yes, but encrypted', 'Yes, in plain text', 'No, both sides only prove that they know it', 'Only the first half'], answer: 2, explain: 'Random numbers and check values are exchanged, never the password.' },
    { q: 'Which is the best choice for a company with 80 employees?', options: ['An open network with a hidden name', 'One WPA2 password for all', 'WPA3-Enterprise with 802.1X, so that everybody has their own account', 'WEP with a long key'], answer: 2, explain: 'When somebody leaves, you close one account.' },
    { q: 'What protects guests from each other in the same Wi-Fi?', options: ['A longer network name', 'Client isolation: the access point doesn\'t pass frames from one client to another', 'More access points', 'A higher channel'], answer: 1, explain: 'In addition, the guest network gets its own VLAN.' }
  ],
  project:
  {
    id: 'wifi-security-p',
    title: 'A network for guests',
    instructions: `<p>Set up a second network on the access point. The switch and the VLANs are ready: VLAN 10 is the office, VLAN 90 the guests. In the settings of the access point, the second network already exists, but it is wrong in three points.</p>
<ul><li>The network <code>Birch-Guests</code> belongs into VLAN <b>90</b>.</li><li>Guests must not see each other.</li><li>The office network needs a password: <code>oak-and-beech-77</code>, with WPA2 and WPA3. Lena's laptop must be connected afterwards.</li></ul>`,
    kind: 'net',
    net: `ap ap1 44,26 ssid=Birch vlan=10 ssid2=Birch-Guests sec2=wpa2 pass2=welcome-in vlan2=10 ch=1 ch5=36 label="AP Shop"
laptop lena 10,40 wifi=Birch ip=192.168.10.12/24
phone g1 26,84 wifi=Birch-Guests pass=welcome-in ip=192.168.10.71/24 label="Guest 1"
phone g2 50,84 wifi=Birch-Guests pass=welcome-in ip=192.168.10.72/24 label="Guest 2"
switch sw1 74,30 host=SW1
server files 90,80 ip=192.168.10.90/24 label="File server"
ap1 -- sw1:g0/1
files -- sw1:g0/2
config sw1
 vlan 10
  name Office
 vlan 90
  name Guests
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode access
  switchport access vlan 10
end`,
    open: 'ap1',
    h: 330,
    cap: 'ap1',
    tab: 'settings',
    goals: [
    { t: 'A guest can\'t reach the file server', f: function (n, h) { return (!h.ping('g1', '192.168.10.90')); } },
    { t: 'Two guests can\'t reach each other', f: function (n, h) { return (!h.ping('g1', '192.168.10.72')); } },
    { t: 'The office network has the right password', f: function (n, h) { return (h.dev('ap1').nets()[0].pass === 'oak-and-beech-77' && h.dev('ap1').nets()[0].sec === 'mixed'); } },
    { t: 'Lena reaches the file server', f: function (n, h) { return (h.dev('ap1').nets()[0].pass === 'oak-and-beech-77' && h.ping('lena', '192.168.10.90')); } },
    { t: 'Both guests are still connected', f: function (n, h) { return (!!h.dev('g1').radio && !!h.dev('g2').radio); }, keep: true }
  ],
    hint: 'Clicking the access point opens its settings. Don\'t forget the laptop.',
    solution: `@set ap1 vlan2=90 iso2=yes sec=mixed pass=oak-and-beech-77
@set lena pass=oak-and-beech-77
@wait 8`
  }
});
