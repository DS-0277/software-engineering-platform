window.LESSONS.push({
  id: 'who-may-connect',
  title: 'Who may connect?',
  summary: '802.1X at the socket, RADIUS as the doorman\'s list, and safe logins on the devices themselves.',
  sections: [
    {
      heading: 'A login before the first packet',
      html: `
<p>With <b>802.1X</b>, a network socket stays closed until somebody has logged in. The same method runs in company Wi-Fi (WPA3-Enterprise). Three take part:</p>
<div class="tbl"><table><tr><th>Role</th><th>Who</th><th>Task</th></tr><tr><td>Supplicant</td><td>The program on the laptop</td><td>Shows its identity</td></tr><tr><td>Authenticator</td><td>The switch or access point</td><td>Opens or closes the port, passes messages on</td></tr><tr><td>Authentication server</td><td>A <b>RADIUS</b> server</td><td>Knows the people and decides</td></tr></table></div>
<p>Between laptop and switch, they speak <b>EAP</b> directly in Ethernet frames, because there is no IP address yet. Between switch and server, the same messages travel inside RADIUS, over UDP port 1812. The two know each other by a <b>shared secret</b>.</p>
`
    },
    {
      heading: 'The server also chooses the room',
      html: `
<p>With its yes, the server can send a VLAN: Anna goes to the office network, whichever socket she uses. And those who can't log in? Printers and cameras often can't speak 802.1X. For them there is <b>MAB</b> (MAC authentication bypass): the switch asks with the MAC address as the name. That is weak, because MAC addresses can be copied. So such devices belong in a zone of their own. Visitors land in a guest VLAN.</p>
`,
      tip: 'Passwords can be guessed and passed on. Better is a certificate on every device (<b>EAP-TLS</b>). The login then runs without anybody typing anything, and a stolen password isn\'t worth much.'
    },
    {
      heading: 'Who may touch the devices?',
      html: `
<p>Whoever controls the switch controls everything. So protect the devices themselves:</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th></tr><tr><td>Telnet, HTTP</td><td>SSH, HTTPS</td></tr><tr><td>One password for all</td><td>A name for everybody, checked by a central server</td></tr><tr><td>Reachable from everywhere</td><td>Only from the management network, with an <code>access-class</code></td></tr><tr><td>As many tries as you like</td><td>A pause after three wrong ones</td></tr><tr><td>Full rights for all</td><td>Only the commands that the person needs</td></tr></table></div>
<p>For this, too, the devices ask a central server. There are two protocols:</p>
<div class="tbl"><table><tr><th></th><th>RADIUS</th><th>TACACS+</th></tr><tr><td>Transport</td><td>UDP 1812 and 1813</td><td>TCP 49</td></tr><tr><td>Encrypted</td><td>Only the password</td><td>The whole message</td></tr><tr><td>Separates login and rights</td><td>No</td><td>Yes, down to each single command</td></tr><tr><td>Typical for</td><td>Users in LAN, Wi-Fi, VPN</td><td>Administrators on network devices</td></tr></table></div>
<p>Together, this is called <b>AAA</b>: authentication (who are you?), authorisation (what may you do?), accounting (what have you done?). Both protocols protect old-fashioned secrets only weakly, so today they are put inside TLS (RadSec, TACACS+ over TLS), or into a separate management network.</p>
`,
      examples: [
        { caption: 'Safe administration', noRun: true, lang: 'cisco', code: `username tom privilege 15 secret oak7
ip domain-name birch.example
crypto key generate rsa modulus 2048
login block-for 120 attempts 3 within 60
access-list 5 permit 10.0.0.0 0.0.0.255
line vty 0 4
 login local
 transport input ssh
 access-class 5 in
 exec-timeout 10` }
      ]
    }
  ],
  exercises: [
    {
      id: 'who-may-connect-1',
      title: 'Log in to the network',
      instructions: `<p>The switch sw1 already knows the RADIUS server, but its ports are still open to everybody. Anna's laptop is ready to log in.</p>
<ol><li>Switch on 802.1X for g0/1: <code>interface g0/1</code>, <code>authentication port-control auto</code>, <code>dot1x pae authenticator</code></li><li>Watch: <code>show authentication sessions</code>. Look at the packets of g0/1: <code>EAPOL</code>, then DHCP.</li><li>Do the same for g0/2, where a visitor is connected. Their laptop can't log in.</li><li>Give visitors a place: under g0/2 <code>authentication event no-response action authorize vlan 99</code></li><li>Read the log of the server: <code>cat /var/log/freeradius/radius.log</code> on <code>rad</code>.</li></ol>`,
      kind: 'net',
      net: `laptop anna 9,16 dhcp=yes label=Anna
laptop guest 9,48 dhcp=yes label="A visitor"
printer print 9,82 dhcp=yes label=Printer
switch sw1 42,48 label=sw1
router r1 70,30 count=3 g0/0.10=10.0.10.1/24 g0/0.99=10.0.99.1/24 g0/1=203.0.113.2/24 label=r1
server rad 70,84 ip=10.0.0.5/24 gw=10.0.0.1 label="RADIUS server"
server web 93,30 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- sw1:g0/1
guest -- sw1:g0/2
print -- sw1:g0/3
sw1:g0/7 -- r1:g0/0
sw1:g0/8 -- rad
r1:g0/1 -- web
config r1
 interface g0/0
  no shutdown
 interface g0/0.1
  encapsulation dot1q 1 native
  ip address 10.0.0.1 255.255.255.0
 ip dhcp pool office
  network 10.0.10.0 255.255.255.0
  default-router 10.0.10.1
 ip dhcp pool guests
  network 10.0.99.0 255.255.255.0
  default-router 10.0.99.1
end
config sw1
 hostname sw1
 enable secret birch
 ip domain-name birch.example
 vlan 10
  name office
 vlan 99
  name guests
 spanning-tree portfast default
 interface range g0/1 - 3
  switchport mode access
 interface g0/7
  switchport mode trunk
 interface vlan 1
  ip address 10.0.0.2 255.255.255.0
  no shutdown
 ip default-gateway 10.0.0.1
 aaa new-model
 aaa authentication dot1x default group radius
 aaa authorization network default group radius
 dot1x system-auth-control
 radius server office
  address ipv4 10.0.0.5 auth-port 1812 acct-port 1813
  key birch-r4d
end`,
      more: {anna:{files:{'/etc/wpa_supplicant/wired.conf':'ctrl_interface=/run/wpa_supplicant\nap_scan=0\nnetwork={\n    key_mgmt=IEEE8021X\n    eap=PEAP\n    identity="anna"\n    password="pine4"\n}\n'},serve:{wired:true}},
rad:{files:{'/etc/freeradius/clients.conf':'client sw1 {\n    ipaddr = 10.0.0.2\n    secret = birch-r4d\n}\n','/etc/freeradius/users':'anna  Cleartext-Password := "pine4"\n      Tunnel-Type = VLAN,\n      Tunnel-Medium-Type = IEEE-802,\n      Tunnel-Private-Group-Id = "10"\n\n'},serve:{radius:true}},
web:{serve:{http:{pages:{'/':'Outside\n'}}}}},
      open: 'sw1',
      h: 290,
      cap: 'sw1',
      warm: 45000,
      goals: [
      { t: 'Anna is logged in, in VLAN 10', f: function (n, h) { return (/Gi0\/1 .*Auth +anna/.test(h.show('sw1', 'show authentication sessions')) && /^10\.0\.10\./.test(h.addr('anna'))); } },
      { t: 'The visitor is in the guest network', f: function (n, h) { return (/^10\.0\.99\./.test(h.addr('guest'))); } },
      { t: 'Both get to the internet', f: function (n, h) { return (h.web('anna', 'http://203.0.113.50/').status === 200 && h.web('guest', 'http://203.0.113.50/').status === 200); } },
      { t: 'You have read the log of the server', f: function (n, h) { return (h.saw('rad', /Login OK: \[anna\]/)); } }
    ],
      ask: [
      { q: 'Who decided that Anna belongs in VLAN 10?', options: [['The setting of the port g0/1', 'There stands VLAN 1.'], ['The RADIUS server, together with its yes', 'In the file <code>users</code>, VLAN 10 stands behind her name. Whichever socket she uses, she lands there.'], ['Her laptop', 'It only said who it is.']], answer: 1 }
    ],
      hint: 'On the switch: <code>enable</code> asks for a password: <code>birch</code>.<br>A few seconds pass until the switch gives up on the visitor: it asks three times.',
      solution: `@sw1
enable
birch
configure terminal
interface g0/1
authentication port-control auto
dot1x pae authenticator
interface g0/2
authentication event no-response action authorize vlan 99
authentication port-control auto
dot1x pae authenticator
end
@wait 20
@sw1
show authentication sessions
show authentication sessions interface g0/1
@guest
curl http://203.0.113.50/
@anna
curl http://203.0.113.50/
@rad
cat /var/log/freeradius/radius.log`
    },
    {
      id: 'who-may-connect-2',
      title: 'The login with 802.1X',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The cable is plugged in, the port only lets EAP through', 'The switch asks: "Who are you?"', 'The laptop answers with a name', 'The switch asks the RADIUS server', 'Server and laptop check each other, the switch only passes on', 'The server says yes and names the VLAN', 'The port opens, and the laptop asks for an IP address']
    }
  ],
  quiz: [
    { q: 'Which role does the switch have with 802.1X?', options: ['It knows all the passwords', 'It passes the messages on and opens or closes the port', 'It hands out certificates', 'It plays no part'], answer: 1, explain: 'It is the authenticator. The RADIUS server decides.' },
    { q: 'Why does EAP travel directly in Ethernet frames?', options: ['Because it is faster', 'Because IP is encrypted', 'Because the laptop has no IP address before the login', 'Because switches don\'t understand IP'], answer: 2, explain: 'The address comes only after the port has opened.' },
    { q: 'Why is MAB weaker than a real login?', options: ['It needs more time', 'A MAC address can be read and copied', 'It only works in Wi-Fi', 'It needs a password'], answer: 1, explain: 'So devices with MAB should get into a zone with few rights.' },
    { q: 'What is TACACS+ mostly used for?', options: ['For guests in Wi-Fi', 'For sending mail', 'For encrypting web pages', 'For the logins and rights of administrators on network devices'], answer: 3, explain: 'It can decide for every single command whether the person may use it.' }
  ],
  project:
  {
    id: 'who-may-connect-p',
    title: 'Secure the switch itself',
    instructions: `<p>Now to the printer, and to the logins of the administrators.</p>
<ol><li>The printer at g0/3 can't speak 802.1X. Switch on 802.1X there as well, with <code>mab</code>. Its MAC address has to stand on <code>rad</code> in <code>/etc/freeradius/users</code>, as name and password, with VLAN 10. You see it with <code>ip link</code> on the printer. Write it in small letters without colons. Then: <code>sudo systemctl restart freeradius</code></li><li>Create the administrator <code>tom</code> with privilege 15 and the secret <code>oak7</code>.</li><li>Only SSH, no telnet. After 3 wrong passwords within 60 seconds, a pause of 120 seconds.</li><li>Logins only from the management network 10.0.0.0/24.</li></ol>
<p>Test from <code>rad</code>: <code>ssh tom@10.0.0.2</code></p>`,
    kind: 'net',
    net: `laptop anna 9,16 dhcp=yes label=Anna
laptop guest 9,48 dhcp=yes label="A visitor"
printer print 9,82 dhcp=yes label=Printer
switch sw1 42,48 label=sw1
router r1 70,30 count=3 g0/0.10=10.0.10.1/24 g0/0.99=10.0.99.1/24 g0/1=203.0.113.2/24 label=r1
server rad 70,84 ip=10.0.0.5/24 gw=10.0.0.1 label="RADIUS server"
server web 93,30 ip=203.0.113.50/24 gw=203.0.113.2 label="A page outside"
anna -- sw1:g0/1
guest -- sw1:g0/2
print -- sw1:g0/3
sw1:g0/7 -- r1:g0/0
sw1:g0/8 -- rad
r1:g0/1 -- web
config r1
 interface g0/0
  no shutdown
 interface g0/0.1
  encapsulation dot1q 1 native
  ip address 10.0.0.1 255.255.255.0
 ip dhcp pool office
  network 10.0.10.0 255.255.255.0
  default-router 10.0.10.1
 ip dhcp pool guests
  network 10.0.99.0 255.255.255.0
  default-router 10.0.99.1
end
config sw1
 hostname sw1
 enable secret birch
 ip domain-name birch.example
 vlan 10
  name office
 vlan 99
  name guests
 spanning-tree portfast default
 interface range g0/1 - 3
  switchport mode access
 interface g0/7
  switchport mode trunk
 interface vlan 1
  ip address 10.0.0.2 255.255.255.0
  no shutdown
 ip default-gateway 10.0.0.1
 aaa new-model
 aaa authentication login default local
 aaa authentication dot1x default group radius
 aaa authorization network default group radius
 dot1x system-auth-control
 radius server office
  address ipv4 10.0.0.5 auth-port 1812 acct-port 1813
  key birch-r4d
 interface range g0/1 - 2
  authentication port-control auto
  dot1x pae authenticator
 line vty 0 4
  transport input telnet
end`,
    more: {anna:{files:{'/etc/wpa_supplicant/wired.conf':'ctrl_interface=/run/wpa_supplicant\nap_scan=0\nnetwork={\n    key_mgmt=IEEE8021X\n    eap=PEAP\n    identity="anna"\n    password="pine4"\n}\n'},serve:{wired:true}},
rad:{files:{'/etc/freeradius/clients.conf':'client sw1 {\n    ipaddr = 10.0.0.2\n    secret = birch-r4d\n}\n','/etc/freeradius/users':'anna  Cleartext-Password := "pine4"\n      Tunnel-Type = VLAN,\n      Tunnel-Medium-Type = IEEE-802,\n      Tunnel-Private-Group-Id = "10"\n\n# name and password of a device are its MAC address: 02b100001234  Cleartext-Password := "02b100001234"\n'},serve:{radius:true}},
web:{serve:{http:{pages:{'/':'Outside\n'}}}}},
    open: 'sw1',
    h: 290,
    cap: false,
    warm: 45000,
    goals: [
    { t: 'The printer is let in through MAB', f: function (n, h) { return (/Gi0\/3 .*mab +DATA +Auth/.test(h.show('sw1', 'show authentication sessions')) && /^10\.0\.10\./.test(h.addr('print'))); } },
    { t: 'SSH from the management network, telnet from nowhere', f: function (n, h) { return (h.open('rad', '10.0.0.2', 22) && !h.open('rad', '10.0.0.2', 23)); } },
    { t: 'Nobody can log in from the office', f: function (n, h) { return (!h.open('anna', '10.0.0.2', 22) && !h.open('anna', '10.0.0.2', 23)); }, keep: true },
    { t: 'Tom has full rights', f: function (n, h) { return (h.saw('rad', /sw1#/) && h.cfg('sw1').users.tom && h.cfg('sw1').users.tom.level === 15); } },
    { t: 'A pause after wrong passwords', f: function (n, h) { return (/login block-for 120 attempts 3 within 60/.test(h.config('sw1'))); } }
  ],
    hint: 'The entry on <code>rad</code> looks like Anna\'s: the first line with name and password, the next three lines indented.<br><code>access-list 5 permit 10.0.0.0 0.0.0.255</code>, then under <code>line vty 0 4</code>: <code>access-class 5 in</code><br>The printer only sends something now and then. If the switch still shows <code>(unknown)</code>, type <code>sudo dhclient eth0</code> on it.<br>If the printer was rejected before, plug it in again: <code>clear authentication sessions</code> on the switch.',
    solfiles: {
    'rad:/etc/freeradius/users': `anna  Cleartext-Password := "pine4"
      Tunnel-Type = VLAN,
      Tunnel-Medium-Type = IEEE-802,
      Tunnel-Private-Group-Id = "10"

02b100003001  Cleartext-Password := "02b100003001"
      Tunnel-Type = VLAN,
      Tunnel-Medium-Type = IEEE-802,
      Tunnel-Private-Group-Id = "10"
`
  },
    solution: `@print
ip link
@write rad:/etc/freeradius/users
@rad
sudo systemctl restart freeradius
@sw1
enable
birch
configure terminal
interface g0/3
mab
authentication port-control auto
dot1x pae authenticator
username tom privilege 15 secret oak7
crypto key generate rsa modulus 2048
login block-for 120 attempts 3 within 60
access-list 5 permit 10.0.0.0 0.0.0.255
line vty 0 4
transport input ssh
access-class 5 in
end
@wait 25
@rad
ssh tom@10.0.0.2
yes
oak7
show authentication sessions
exit`
  }
});
