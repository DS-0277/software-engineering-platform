window.LESSONS.push({
  id: 'set-address',
  title: 'Setting and checking an address',
  summary: 'Windows, macOS and Linux: the commands and how to read them.',
  sections: [
    {
      heading: 'Four values',
      html: `
<p>A device needs four values to be in the network, whatever its system is called:</p>
<ol><li>its own <b>address</b></li><li>the <b>mask</b> or prefix</li><li>the <b>default gateway</b></li><li>one or two <b>name servers</b> (DNS)</li></ol>
<p>Usually a DHCP server gives them. Servers, printers and routers often get fixed ones.</p>
`
    },
    {
      heading: 'Look first',
      html: `
<div class="tbl"><table><tr><th></th><th>Linux</th><th>Windows</th><th>macOS</th></tr><tr><td>Address and mask</td><td><code>ip addr</code></td><td><code>ipconfig /all</code></td><td><code>ifconfig en0</code></td></tr><tr><td>Gateway</td><td><code>ip route</code></td><td><code>ipconfig /all</code></td><td><code>netstat -rn</code></td></tr><tr><td>Name server</td><td><code>resolvectl status</code></td><td><code>ipconfig /all</code></td><td><code>networksetup -getdnsservers Wi-Fi</code></td></tr><tr><td>Everything on one page</td><td><code>ip -br addr</code></td><td><code>ipconfig</code></td><td><code>networksetup -getinfo Ethernet</code></td></tr></table></div>
<p>Windows writes the mask as 255.255.255.0, Linux as /24, and <code>ifconfig</code> on a Mac in hex: <code>0xffffff00</code>. All three mean the same.</p>
`
    },
    {
      heading: 'Then set',
      html: `
<p>On Linux, the <code>ip</code> command only changes the running system. To keep the setting, write it into the configuration of your distribution: Netplan on Ubuntu servers, NetworkManager (<code>nmcli</code>) on Red Hat and on most desktops.</p>
<div class="home-box"><b>Your own four values</b><p>Look up the four values of your own computer:</p><pre>ip -br addr; ip route
C:\\&gt; ipconfig /all
networksetup -getinfo Wi-Fi</pre><p>Is the address private? How large is your network? Does your router have the first or the last address?</p></div>
`,
      examples: [
        { caption: 'Linux, until the next restart', noRun: true, lang: 'text', code: `$ sudo ip addr add 192.168.10.10/24 dev eth0
$ sudo ip route add default via 192.168.10.1` },
        { caption: 'Windows, as administrator, stays after a restart', noRun: true, lang: 'text', code: `C:\\> netsh interface ipv4 set address name="Ethernet" static 192.168.10.20 255.255.255.0 192.168.10.1
C:\\> netsh interface ipv4 set dnsservers name="Ethernet" static 192.168.10.1
C:\\> netsh interface ipv4 set address name="Ethernet" dhcp` },
        { caption: 'macOS, stays after a restart', noRun: true, lang: 'text', code: `$ sudo networksetup -setmanual Ethernet 192.168.10.30 255.255.255.0 192.168.10.1
$ sudo networksetup -setdnsservers Ethernet 192.168.10.1
$ sudo networksetup -setdhcp Ethernet` }
      ],
      tip: 'In PowerShell, the same values come from <code>Get-NetIPConfiguration</code>, and <code>New-NetIPAddress</code> sets them. The old commands still work everywhere, so you see them in most guides.'
    }
  ],
  exercises: [
    {
      id: 'set-address-1',
      title: 'Three systems, one network',
      instructions: `<p>Set up the three computers <b>at the command line</b> (not in the settings window). The network is <b>192.168.10.0/24</b>, the router has <code>.1</code>.</p>
<ul><li>Anna, Linux: <code>192.168.10.10</code></li><li>Ben, Windows: <code>192.168.10.20</code></li><li>Lena, macOS: <code>192.168.10.30</code></li></ul>
<p>All of them should reach the server at <code>10.0.0.80</code>.</p>`,
      kind: 'net',
      net: `laptop anna 10,14 os=linux label="Anna, Linux"
pc ben 10,50 os=windows label="Ben, Windows"
laptop lena 10,86 os=mac label="Lena, macOS"
plain sw 40,50 label=Switch
router r1 64,50 g0/0=192.168.10.1/24 g0/1=10.0.0.1/24 label=R1
server srv 90,50 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- sw
ben -- sw
lena -- sw
sw -- r1:g0/0
r1:g0/1 -- srv`,
      open: 'anna',
      h: 300,
      capture: false,
      goals: [
      { t: 'Anna reaches the server from 192.168.10.10', f: function (n, h) { return (/192\.168\.10\.10\/24/.test(h.show('anna', 'ip addr')) && h.ping('anna', '10.0.0.80') && h.ran('anna', /ip a\w* add/)); } },
      { t: 'Ben reaches the server from 192.168.10.20', f: function (n, h) { return (h.dev('ben').set.ip === '192.168.10.20/24' && h.ping('ben', '10.0.0.80') && h.ran('ben', /netsh/)); } },
      { t: 'Lena reaches the server from 192.168.10.30', f: function (n, h) { return (h.dev('lena').set.ip === '192.168.10.30/24' && h.ping('lena', '10.0.0.80') && h.ran('lena', /networksetup/)); } }
    ],
      hint: 'Copy the pattern from the three boxes above and change the address. On Linux you need two commands: one for the address, one for the gateway.',
      solution: `@anna
sudo ip addr add 192.168.10.10/24 dev eth0
sudo ip route add default via 192.168.10.1
@ben
netsh interface ipv4 set address name="Ethernet" static 192.168.10.20 255.255.255.0 192.168.10.1
@lena
sudo networksetup -setmanual Ethernet 192.168.10.30 255.255.255.0 192.168.10.1
@wait 5`
    },
    {
      id: 'set-address-2',
      title: 'Read the hex mask',
      instructions: `<p><code>ifconfig en0</code> shows <code>netmask 0xfffffe00</code>. Which prefix is that?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '/22', why: 'That would be 0xfffffc00.' },
      { text: '/23', why: 'fe is 1111 1110: 16 + 7 = 23.' },
      { text: '/24', why: 'That would be 0xffffff00.' },
      { text: '/25', why: 'That would be 0xffffff80.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which command shows the default gateway on Linux?', options: ['ip gateway', 'ip neigh', 'ip route', 'ip link'], answer: 2, explain: 'The line begins with default via.' },
    { q: 'You set an address with <code>ip addr add</code> on a Linux server. What happens after a restart?', options: ['It stays, Linux saves it by itself', 'It is gone, unless it is also in the configuration', 'The server doesn\'t start any more', 'The address changes by one'], answer: 1, explain: 'The ip command only changes the running system.' },
    { q: 'Which four values does a device need for normal internet use?', options: ['Name, password, address, port', 'MAC address, IP address, port, VLAN', 'Address, mask, default gateway, name server', 'Address, mask, MAC address, broadcast'], answer: 2, explain: 'With the first two it reaches its neighbours, with the third one the world, and with the fourth one it can use names.' }
  ],
  project:
  {
    id: 'set-address-p',
    title: 'Gone after the restart',
    instructions: `<p>The Linux server got its address by hand on a Friday evening. On Sunday, the power failed, and on Monday nobody could reach it. Look at the server: which values are missing? Give it back <code>192.168.20.80/24</code> with the gateway <code>192.168.20.1</code>, this time so that it <b>survives a restart</b> (use the Settings tab, which stands for the configuration file here). Then switch the server off and on, and check that Anna still reaches it.</p>`,
    kind: 'net',
    net: `laptop anna 12,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 50,50 g0/0=192.168.10.1/24 g0/1=192.168.20.1/24 label=R1
server srv 88,50 label=Server
anna -- r1:g0/0
r1:g0/1 -- srv`,
    open: 'srv',
    h: 250,
    capture: false,
    goals: [
    { t: 'Anna reaches the server', f: function (n, h) { return (h.ping('anna', '192.168.20.80')); } },
    { t: 'The address is in the settings, so it survives a restart', f: function (n, h) { return (h.dev('srv').set.ip === '192.168.20.80/24' && h.dev('srv').set.gw === '192.168.20.1'); } },
    { t: 'You have switched the server off and on', f: function (n, h) { return (!!h.dev('srv').boots || h.free()); } }
  ],
    hint: 'The switch for the power is in the small menu above the map when the server is selected.',
    solution: `@set srv ip=192.168.20.80/24 gw=192.168.20.1
@power srv off
@power srv on
@wait 5
@anna
ping -c 2 192.168.20.80`
  }
});
