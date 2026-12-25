window.LESSONS.push({
  id: 'fix-wifi',
  title: 'Break-fix: Wi-Fi complaints',
  summary: 'Five complaints, from slow to dropping.',
  sections: [
    {
      heading: 'Three questions first',
      html: `
<p>"The Wi-Fi is bad" can mean anything. Ask:</p>
<ol><li><b>Who?</b> One device, one room, or everybody? One device: look at its settings. One room: look at the signal. Everybody: look at the access point or the line behind it.</li><li><b>When?</b> Always, or only at certain times? Certain times point to crowding or a disturbance.</li><li><b>Cable too?</b> Test the same thing with a cable. If it is slow there as well, Wi-Fi isn't to blame.</li></ol>
<p>Then look at the connection: network name, band, channel, <b>signal</b> and speed.</p>
`
    }
  ],
  exercises: [
    {
      id: 'fix-wifi-1',
      title: 'Ticket 1: only Ben',
      instructions: `<p>"Everybody is online, only my laptop isn't. It worked yesterday." (Ben)</p>
<p>Yesterday evening, the password was changed to <code>green-planks-42</code>.</p>`,
      kind: 'net',
      net: `ap ap1 44,24 ssid=Birch pass=green-planks-42 ch=1 ch5=36 label="AP Office"
laptop ben 14,76 wifi=Birch pass=old-planks-41 ip=192.168.1.11/24
laptop anna 46,80 wifi=Birch pass=green-planks-42 ip=192.168.1.10/24
plain sw 74,24 label=Switch
server web 88,78 ip=192.168.1.80/24 label="Web server"
ap1 -- sw
web -- sw`,
      open: 'ben',
      h: 310,
      cap: 'ben',
      tab: 'settings',
      goals: [
      { t: 'Ben is connected', f: function (n, h) { return (!!h.dev('ben').radio && h.dev('ben').ports[0].joined === true); } },
      { t: 'Ben reaches the web server', f: function (n, h) { return (h.ping('ben', '192.168.1.80')); } },
      { t: 'Anna is still connected', f: function (n, h) { return (!!h.dev('anna').radio); }, keep: true }
    ],
      hint: 'The filter <code>eapol</code> shows message 1 and 2 again and again, but never message 3. The proof in message 2 is wrong.',
      solution: `@set ben pass=green-planks-42
@wait 8`
    },
    {
      id: 'fix-wifi-2',
      title: 'Ticket 2: full bars, but slow',
      instructions: `<p>"I sit right under the access point and still get only half of the speed." (Lena)</p>
<p>Measure with <code>iperf3 -c 192.168.1.80 -t 1</code>, look for the cause in the settings of the access points, and measure again.</p>`,
      kind: 'net',
      net: `ap ap1 26,24 ssid=Birch pass=oak-table-1 ch=1 ch5=36 label="AP 1"
ap ap2 74,24 ssid=Birch pass=oak-table-1 ch=6 ch5=36 label="AP 2"
laptop lena 26,80 wifi=Birch pass=oak-table-1 ip=192.168.1.12/24
laptop cleo 74,80 wifi=Birch pass=oak-table-1 ip=192.168.1.13/24
plain sw 50,14 label=Switch
server web 50,84 ip=192.168.1.80/24 label="Web server"
ap1 -- sw
ap2 -- sw
web -- sw`,
      more: {web: { serve: { iperf: true } }},
      open: 'lena',
      h: 330,
      capture: false,
      goals: [
      { t: 'The two access points no longer share a 5 GHz channel', f: function (n, h) { return (String(h.dev('ap1').set.ch5) !== String(h.dev('ap2').set.ch5)); } },
      { t: 'You measured the speed', f: function (n, h) { return (h.ran('lena', /iperf3/)); } },
      { t: 'Lena and Cleo are connected', f: function (n, h) { return (!!h.dev('lena').radio && !!h.dev('cleo').radio); }, keep: true }
    ],
      hint: '<code>nmcli dev wifi</code> shows the channels of all networks that Lena can hear.',
      solution: `@set ap2 ch5=100
@wait 8
@lena
iperf3 -c 192.168.1.80 -t 1`
    },
    {
      id: 'fix-wifi-3',
      title: 'Ticket 3: the far corner',
      instructions: `<p>"In the storage room, my phone always loses the Wi-Fi." (Cleo)</p>
<p>The access point hangs at the far end of the building and sends with little power. Drag it to a better place on the map, and raise its power (20 dBm is the most it can do), so that <b>all</b> devices get -67 dBm or better.</p>`,
      kind: 'net',
      net: `ap ap1 8,20 ssid=Birch pass=oak-table-1 ch=1 ch5=36 power=8 label="AP Hall"
laptop anna 14,78 wifi=Birch pass=oak-table-1 ip=192.168.1.10/24
laptop ben 50,80 wifi=Birch pass=oak-table-1 ip=192.168.1.11/24
phone cleo 92,76 wifi=Birch pass=oak-table-1 ip=192.168.1.13/24 wall=6
plain sw 50,14 label=Switch
ap1 -- sw`,
      open: 'cleo',
      h: 320,
      capture: false,
      tab: 'settings',
      goals: [
      { t: 'Cleo is connected with -67 dBm or better', f: function (n, h) { return (!!h.dev('cleo').radio && h.dev('cleo').radio.dbm >= -67); } },
      { t: 'Anna and Ben have -67 dBm or better as well', f: function (n, h) { return (['anna', 'ben'].every((k) => h.dev(k).radio && h.dev(k).radio.dbm >= -67)); } }
    ],
      hint: 'Cleo sits behind a wall that takes 6 dB. So the access point should hang a little closer to her than the middle.',
      solution: `@move ap1 62,60
@set ap1 power=20
@wait 10`
    },
    {
      id: 'fix-wifi-4',
      title: 'Ticket 4: the scanner from 2014',
      instructions: `<p>"The new access points are great. But our old barcode scanner can't find the network any more." (Tom)</p>
<p>The scanner only knows 2.4 GHz and WPA2. The office network should stay with WPA3 only. So give the scanner its own network <code>Birch-Things</code> in VLAN 20: it already exists as the second network of the access point, but the settings don't fit yet.</p>`,
      kind: 'net',
      net: `ap ap1 40,24 ssid=Birch pass=oak-and-beech-77 sec=wpa3 vlan=10 ssid2=Birch-Things pass2=beep-beep-2014 sec2=wpa3 vlan2=20 off24=yes ch=1 ch5=36 label="AP Store"
laptop anna 12,76 wifi=Birch pass=oak-and-beech-77 ip=192.168.10.10/24
phone scan 40,84 wifi=Birch-Things pass=beep-beep-2014 old=yes ip=192.168.20.15/24 label=Scanner
switch sw1 68,24 host=SW1
server stock 88,78 ip=192.168.20.80/24 label="Stock server"
ap1 -- sw1:g0/1
stock -- sw1:g0/2
config sw1
 vlan 10
 vlan 20
 interface g0/1
  switchport mode trunk
 interface g0/2
  switchport mode access
  switchport access vlan 20
end`,
      open: 'ap1',
      h: 320,
      capture: false,
      tab: 'settings',
      goals: [
      { t: 'The scanner reaches the stock server', f: function (n, h) { return (h.ping('scan', '192.168.20.80')); } },
      { t: 'The office network still uses WPA3 only', f: function (n, h) { return (h.dev('ap1').nets()[0].sec === 'wpa3'); }, keep: true },
      { t: 'Anna is connected', f: function (n, h) { return (!!h.dev('anna').radio); }, keep: true }
    ],
      hint: 'Two things: the band and the kind of security of the second network.',
      solution: `@set ap1 off24=no sec2=wpa2
@wait 10`
    }
  ],
  quiz: [
    { q: 'All devices in one room have a weak signal, elsewhere everything is fine. Where do you look?', options: ['At the password', 'At the place and power of the access points, and what stands in between', 'At the DNS server', 'At each single device'], answer: 1, explain: 'One place points to coverage.' },
    { q: 'One single laptop doesn\'t get in, all others do. What is the most likely cause?', options: ['The access point is broken', 'Its saved password or its settings are out of date', 'The channel is too crowded', 'The internet line is down'], answer: 1, explain: 'If others work in the same place, look at the device.' },
    { q: 'The signal is -45 dBm, but the speed is poor for everybody. What do you check?', options: ['Whether the walls are too thick', 'Whether the device is too far away', 'Channel use: who shares the airtime, and which slow devices are there', 'Whether the password is long enough'], answer: 2, explain: 'A strong signal says nothing about how busy the channel is.' }
  ],
  project:
  {
    id: 'fix-wifi-p',
    title: 'Ticket 5: opening day',
    instructions: `<p>The new shop opens in an hour. Three complaints at once:</p>
<ul><li>Lena's laptop at the till isn't connected.</li><li>The guests can open the file server of the office.</li><li>Everybody says that it is slow.</li></ul>
<p>What should be: network <code>Birch</code> with the password <code>shop-opens-9am</code> in VLAN 10, network <code>Birch-Guests</code> in VLAN 90, both access points alike, no shared channels, Lena online.</p>`,
    kind: 'net',
    net: `ap ap1 22,22 ssid=Birch pass=shop-opens-9am sec=mixed vlan=10 ssid2=Birch-Guests sec2=open vlan2=90 iso2=yes ch=1 ch5=36 label="AP Shop"
ap ap2 66,22 ssid=Birch pass=shop-opens-9am sec=mixed vlan=10 ssid2=Birch-Guests sec2=open vlan2=10 ch=3 ch5=36 label="AP Till"
switch sw1 44,12 host=SW1
laptop lena 74,80 wifi=Birch pass=shop-opens-9pm ip=192.168.10.12/24
phone g1 56,84 wifi=Birch-Guests ip=192.168.10.71/24 label=Guest
laptop anna 16,80 wifi=Birch pass=shop-opens-9am ip=192.168.10.10/24
server files 92,46 ip=192.168.10.90/24 label="File server"
ap1 -- sw1:g0/1
ap2 -- sw1:g0/2
files -- sw1:g0/3
config sw1
 vlan 10
 vlan 90
 interface range g0/1 - 2
  switchport mode trunk
 interface g0/3
  switchport mode access
  switchport access vlan 10
end`,
    open: 'ap2',
    h: 340,
    cap: 'ap2',
    tab: 'settings',
    goals: [
    { t: 'Lena reaches the file server', f: function (n, h) { return (h.ping('lena', '192.168.10.90')); } },
    { t: 'A guest can\'t reach the file server', f: function (n, h) { return (!h.ping('g1', '192.168.10.90')); } },
    { t: 'The access points share no channel', f: function (n, h) { return (String(h.dev('ap1').set.ch5) !== String(h.dev('ap2').set.ch5) && Math.abs(h.dev('ap1').set.ch - h.dev('ap2').set.ch) >= 5); } },
    { t: 'Guests are isolated on both access points', f: function (n, h) { return (h.dev('ap1').nets()[1].iso && h.dev('ap2').nets()[1].iso); } },
    { t: 'Anna reaches the file server', f: function (n, h) { return (h.ping('anna', '192.168.10.90')); }, keep: true }
  ],
    hint: 'Compare the settings of both access points line by line.',
    solution: `@set ap2 vlan2=90 iso2=yes ch=6 ch5=100
@set lena pass=shop-opens-9am
@wait 10`
  }
});
