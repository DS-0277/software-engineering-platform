window.LESSONS.push({
  id: 'dhcp',
  title: 'DHCP',
  summary: 'Four messages, leases, options and reservations.',
  sections: [
    {
      heading: 'An address without typing',
      html: `
<p>You open your laptop in a café, and it works. Somebody has given it an address, a mask, a gateway and a name server: the <b>DHCP server</b>. At home, it is part of the router.</p>
<p>It takes four messages. People remember them as <b>DORA</b>:</p>
<div class="tbl"><table><tr><th>Message</th><th>From</th><th>Says</th></tr><tr><td><b>D</b>iscover</td><td>client</td><td>Is there a DHCP server here? (to everybody)</td></tr><tr><td><b>O</b>ffer</td><td>server</td><td>You could have 192.168.10.21</td></tr><tr><td><b>R</b>equest</td><td>client</td><td>Yes, I'll take that one (again to everybody, so that other servers hear it too)</td></tr><tr><td><b>A</b>CK</td><td>server</td><td>It is yours for 24 hours</td></tr></table></div>
`
    },
    {
      heading: 'Only borrowed',
      html: `
<p>The address isn't a present, it is a <b>lease</b>. After half of the time, the client asks the server directly whether it can keep the address. If the server doesn't answer, it goes on asking. When the time is over, it has to give up the address.</p>
<ul><li><b>Short leases</b> (an hour) fit for guests. Otherwise, the addresses run out, because yesterday's visitors still occupy them.</li><li><b>Long leases</b> (a day or more) fit for the office. If the DHCP server fails, everybody can work on for a while.</li></ul>
`
    },
    {
      heading: 'More than an address',
      html: `
<p>Along with the address, the server sends <b>options</b>, each with a number: mask (1), gateway (3), name servers (6), domain name (15), lease time (51). If only one of them is wrong, you get strange faults: with the wrong gateway, the printer works but the internet doesn't.</p>
`
    },
    {
      heading: 'The same address every time',
      html: `
<p>Printers and servers should keep their address. You could type it in at the device. A <b>reservation</b> is better: the server always gives the same address to a certain MAC address. Then all addresses are written down in one place.</p>
<p><code>show ip dhcp binding</code> shows who has which address.</p>
`,
      examples: [
        { caption: 'A pool on a Cisco router', noRun: true, lang: 'text', code: `R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.20
R1(config)# ip dhcp pool OFFICE
R1(dhcp-config)# network 192.168.10.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.10.1
R1(dhcp-config)# dns-server 192.168.10.53` }
      ],
      tip: '<code>excluded-address</code> comes first. If you create the pool first, the server might hand out the address of the router in the meantime.'
    }
  ],
  exercises: [
    {
      id: 'dhcp-1',
      title: 'Automatic addresses for the office',
      instructions: `<p>All devices are set to automatic, but nobody answers them. Set up R1 as the DHCP server:</p>
<ul><li>Never hand out <code>192.168.10.1</code> to <code>192.168.10.20</code></li><li>Pool with the name <code>OFFICE</code> for <code>192.168.10.0/24</code></li><li>Gateway <code>192.168.10.1</code>, name server <code>192.168.10.53</code></li></ul>
<p>After that, the devices should get their addresses. If one of them has already given up, ask again with <code>sudo dhclient</code> on Linux.</p>`,
      kind: 'net',
      net: `laptop anna 10,16 dhcp=yes label=Anna
pc ben 10,50 dhcp=yes label=Ben
laptop lena 10,84 dhcp=yes label=Lena
plain sw 40,50 label=Switch
router r1 70,50 g0/0=192.168.10.1/24 g0/1=198.51.100.1/24 host=R1
server web 92,50 ip=198.51.100.80/24 gw=198.51.100.1 label="Web server"
anna -- sw
ben -- sw
lena -- sw
sw -- r1:g0/0
r1:g0/1 -- web`,
      open: 'r1',
      h: 290,
      cap: 'r1',
      goals: [
      { t: 'All three have an address from the pool', f: function (n, h) { return (['anna', 'ben', 'lena'].every((d) => { const m = /inet 192\.168\.10\.(\d+)\/24/.exec(h.show(d, 'ip addr')); return m && +m[1] > 20 && +m[1] < 255; })); } },
      { t: 'They know the gateway', f: function (n, h) { return (h.ping('anna', '198.51.100.80') && h.ping('lena', '198.51.100.80')); } },
      { t: 'They know the name server', f: function (n, h) { return (/192\.168\.10\.53/.test(h.show('anna', 'resolvectl status'))); } }
    ],
      hint: '<code>network</code> in the pool needs the mask in long form: 255.255.255.0.',
      solution: `@r1
configure terminal
ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool OFFICE
network 192.168.10.0 255.255.255.0
default-router 192.168.10.1
dns-server 192.168.10.53
end
@wait 5
@anna
sudo dhclient
@ben
sudo dhclient
@lena
sudo dhclient
@wait 5
@r1
show ip dhcp binding`
    },
    {
      id: 'dhcp-2',
      title: 'From the plug to the address',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The laptop is plugged in and has no address', 'It asks everybody: is there a DHCP server?', 'A server offers an address', 'The laptop tells everybody which offer it takes', 'The server confirms and writes down the lease', 'After half of the time, the laptop asks for more']
    }
  ],
  quiz: [
    { q: 'What is the right order of the four messages?', options: ['Request, Offer, Discover, ACK', 'Discover, Offer, Request, ACK', 'Discover, Request, Offer, ACK', 'Offer, Discover, ACK, Request'], answer: 1, explain: 'DORA.' },
    { q: 'In a guest network, no new visitors get an address any more in the afternoon. What is a likely cause?', options: ['The cable is too long', 'The guests have the wrong password', 'The leases are so long that addresses of people who have left are still occupied', 'The DNS server is overloaded'], answer: 2, explain: 'A lease of one hour gives them back quickly.' },
    { q: 'What is a reservation?', options: ['An address typed in at the device', 'The server always gives the same address to a certain MAC address', 'An address that nobody may ever use', 'A second DHCP server'], answer: 1, explain: 'The device still asks automatically.' }
  ],
  project:
  {
    id: 'dhcp-p',
    title: 'A fixed place for the printer',
    instructions: `<p>The printer has moved to another address after every holiday, and then nobody can print. Give it the fixed address <b>192.168.10.5</b> with a reservation on R1:</p>
<ol><li>Find out the MAC address of the printer (<code>show ip dhcp binding</code> on R1, or <code>ip addr</code> on the printer).</li><li>Create a pool <code>PRINTER</code> with <code>host 192.168.10.5 255.255.255.0</code>, <code>hardware-address</code> with its MAC address, and <code>default-router 192.168.10.1</code>.</li><li>Let the printer ask again.</li></ol>`,
    kind: 'net',
    net: `laptop anna 12,20 dhcp=yes label=Anna
printer lp 12,80 dhcp=yes label=Printer
plain sw 44,50 label=Switch
router r1 82,50 g0/0=192.168.10.1/24 host=R1
anna -- sw
lp -- sw
sw -- r1:g0/0
config r1
ip dhcp excluded-address 192.168.10.1 192.168.10.20
ip dhcp pool OFFICE
 network 192.168.10.0 255.255.255.0
 default-router 192.168.10.1
 dns-server 192.168.10.1
end`,
    open: 'r1',
    h: 270,
    cap: 'r1',
    goals: [
    { t: 'The reservation is on the router', f: function (n, h) { return (/host 192\.168\.10\.5 255\.255\.255\.0/.test(h.show('r1', 'show running-config')) && /hardware-address 02b1\.0000\.2001/i.test(h.show('r1', 'show running-config'))); } },
    { t: 'The printer has the address 192.168.10.5', f: function (n, h) { return (h.ping('anna', '192.168.10.5') && /192\.168\.10\.5\//.test(h.show('lp', 'ip addr'))); } },
    { t: 'The printer still asks automatically', f: function (n, h) { return (h.dev('lp').set.dhcp === true && h.ran('r1', /hardware-address/)); } }
  ],
    hint: 'Cisco writes MAC addresses in three groups: 02b1.0000.2001. On the printer: <code>sudo dhclient -r</code>, then <code>sudo dhclient</code>.',
    solution: `@r1
show ip dhcp binding
configure terminal
ip dhcp pool PRINTER
host 192.168.10.5 255.255.255.0
hardware-address 02b1.0000.2001
default-router 192.168.10.1
end
@lp
sudo dhclient -r
sudo dhclient
@wait 5`
  }
});
