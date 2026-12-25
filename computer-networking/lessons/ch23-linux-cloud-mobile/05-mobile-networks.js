window.LESSONS.push({
  id: 'mobile-networks',
  title: '4G, 5G and 6G',
  summary: 'Cells, masts, SIM cards and the network behind them. Why your connection holds in a moving train, and why roaming can be slow.',
  sections: [
    {
      heading: 'Dan is on the train',
      html: `
<p>Dan is talking to Anna on the phone, the train is doing 160 km/h, and every two minutes another mast takes over. Dan doesn't notice. The IP address on the phone stays the same all the time, although it is constantly connected somewhere else. No other network in this course can do that.</p>
`
    },
    {
      heading: 'Cells',
      html: `
<p>A radio frequency can only be used once in one place. That's why the country is divided into <b>cells</b>, each with its own mast. A little further away, the same frequency can be used again. Where many people live, the cells are small.</p>
<p>Which frequency is used decides on range and speed:</p>
`
    },
    {
      heading: 'What is behind the mast',
      html: `
<p>The masts alone are nothing without the <b>core network</b>. It is a set of programs in a few data centres:</p>
<div class="tbl"><table><tr><th>Task</th><th>In 4G</th><th>In 5G</th></tr><tr><td>The mast</td><td>eNodeB</td><td>gNodeB (gNB)</td></tr><tr><td>Who are you, where are you?</td><td>MME, HSS</td><td>AMF, AUSF, UDM</td></tr><tr><td>Sets up your connection, gives you the address</td><td>MME, gateways</td><td>SMF</td></tr><tr><td>Passes your packets on to the internet</td><td>S-GW, P-GW</td><td><b>UPF</b></td></tr></table></div>
<p>From the mast to the UPF, your packets travel <b>in a tunnel</b> (GTP, on UDP port 2152). Now you know why the address stays the same: it belongs to the UPF. When you change to another mast, only the tunnel is moved to the new mast. For the rest of the world, nothing has changed.</p>
`
    },
    {
      heading: 'The SIM card is a safe',
      html: `
<p>In the SIM (or eSIM) there is a <b>secret key</b> that never leaves it. The home network knows the same key. When the phone logs in, the network sends a random number, the SIM calculates an answer with the key, and only somebody with the right SIM can do that. The network has to prove itself too. That was missing in 2G, and it made false masts easy. In 5G, the phone also <b>encrypts its own name</b> (its identity number) before it sends it.</p>
`
    },
    {
      heading: '5G: two kinds, and a few new things',
      html: `
<ul><li><b>5G non-standalone</b>: 5G masts, but the old 4G core. Faster, and nothing else new. This is what most networks started with.</li><li><b>5G standalone</b> (SA): the new core as well. In spring 2026, 392 operators in the world had 5G, and 95 of them the standalone kind.</li><li><b>Slicing</b> (only with SA): several networks with different promises on the same masts, for example one for ambulances.</li><li><b>Private 5G</b>: a company runs its own small mobile network, in a harbour, a mine or a factory. It costs far more than Wi-Fi, but reaches further and doesn't lose anybody on the way.</li><li><b>6G</b> is being written. The first standard (3GPP Release 21) is to be finished around the turn of the year 2028 to 2029, and the first networks are expected around 2030.</li></ul>
`
    },
    {
      heading: 'What it means for you',
      html: `
<ul><li>Nearly all phones share public IPv4 addresses (<b>CGNAT</b>), or only have IPv6. You can't be called from outside, unless a tunnel such as WireGuard has been built from the inside.</li><li><b>Abroad</b>, your packets usually travel home first: your UPF is in the home country. A page from the city in which you are standing takes the way there and back. With *local breakout* or a local eSIM, this detour is gone.</li><li>A phone that isn't sending goes to sleep. The first packet after a break therefore takes noticeably longer.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'mobile-networks-1',
      title: 'The phone logs in',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The phone finds a mast of its network and reports to it', 'It sends its identity, encrypted with the public key of the home network', 'The network sends a random number and proof that it is the real one', 'The SIM checks the proof and calculates its answer with the secret key', 'The network compares the answer, and both switch on encryption', 'The phone asks for a data connection and gets an IP address']
    },
    {
      id: 'mobile-networks-2',
      title: 'The long way home',
      instructions: `<p>Dan is in Lisbon and opens the page of a museum, two streets away. It feels slow. The machine <code>visited</code> stands for the mobile network in Lisbon, <code>home</code> for the gateway of Dan's own operator, thousands of kilometres away.</p>
<p>Find out which way the packets take. Then the operators agree on <b>local breakout</b>: change the default route on <code>visited</code>, so that Dan's packets reach the internet through <code>local</code>.</p>`,
      kind: 'net',
      net: `phone dan 10,62 ip=10.45.0.7/24 gw=10.45.0.1 label="Dan's phone"
router visited 34,40 label="visited"
router home 60,14 label="home"
router local 60,66 label="local"
server museum 90,40 ip=198.51.100.80/24 gw=198.51.100.1 label="Museum"
plain ix 76,40
dan -- visited:g0/0 ms=9
visited:g0/1 -- home:g0/1 ms=38 kind=fibre
visited:g0/2 -- local:g0/1 ms=1 kind=fibre
home:g0/2 -- ix ms=34 kind=fibre
local:g0/2 -- ix ms=1 kind=fibre
ix -- museum
config visited
 hostname visited
 interface g0/0
  ip address 10.45.0.1 255.255.255.0
  no shutdown
 interface g0/1
  ip address 10.99.1.2 255.255.255.252
  no shutdown
 interface g0/2
  ip address 10.99.2.2 255.255.255.252
  no shutdown
 ip route 0.0.0.0 0.0.0.0 10.99.1.1
end
config home
 hostname home
 access-list 1 permit 10.45.0.0 0.0.0.255
 interface g0/1
  ip address 10.99.1.1 255.255.255.252
  ip nat inside
  no shutdown
 interface g0/2
  ip address 198.51.100.7 255.255.255.0
  ip nat outside
  no shutdown
 ip nat inside source list 1 interface g0/2 overload
 ip route 10.45.0.0 255.255.255.0 10.99.1.2
end
config local
 hostname local
 access-list 1 permit 10.45.0.0 0.0.0.255
 interface g0/1
  ip address 10.99.2.1 255.255.255.252
  ip nat inside
  no shutdown
 interface g0/2
  ip address 198.51.100.8 255.255.255.0
  ip nat outside
  no shutdown
 ip nat inside source list 1 interface g0/2 overload
 ip route 10.45.0.0 255.255.255.0 10.99.2.2
end`,
      more: {museum:{serve:{http:{pages:{'/':'<h1>Museum of tiles, open until 18:00</h1>\n'}}}}},
      open: 'dan',
      h: 240,
      cap: 'museum',
      goals: [
      { t: 'You have measured the long way', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /time=(\d+)/.exec(l.out); return !l.before && l.dev === 'dan' && m && +m[1] > 120; })); } },
      { t: 'Dan\'s packets take the way through local', f: function (n, h) { return (h.path('dan', 'museum').indexOf('10.99.2.1') >= 0); } },
      { t: 'The page is there in under a third of the time', f: function (n, h) { return (h.ping('dan', 'museum') && +(/time=([\d.]+)/.exec(h.py('dan', 'ping -c 2 198.51.100.80').out.split('icmp_seq=2')[1] || 'time=999') || [])[1] < 50); } }
    ],
      ask: [
      { q: 'With the way home, which sender address does the museum see?', options: [['10.45.0.7, the address of the phone', 'That is a private address, it never appears on the internet.'], ['One of the home operator, so for the museum Dan is at home', 'That\'s why some websites show Dan prices and language of the home country, even abroad.'], ['One of the operator in Lisbon', 'That is only so after your change.']], answer: 1 }
    ],
      hint: 'On the phone: <code>ping -c 3 198.51.100.80</code> and <code>traceroute -n 198.51.100.80</code><br>On visited: <code>no ip route 0.0.0.0 0.0.0.0 10.99.1.1</code>, then <code>ip route 0.0.0.0 0.0.0.0 10.99.2.1</code>',
      solution: `@dan
ping -c 3 198.51.100.80
traceroute -n 198.51.100.80
@visited
enable
configure terminal
no ip route 0.0.0.0 0.0.0.0 10.99.1.1
ip route 0.0.0.0 0.0.0.0 10.99.2.1
end
@dan
ping -c 3 198.51.100.80
traceroute -n 198.51.100.80`
    }
  ],
  quiz: [
    { q: 'Dan\'s train passes ten masts. Why does the video call not break off?', options: ['The phone gets a new address at each mast, and the call starts again', 'All masts have the same address', 'The IP address belongs to a gateway in the core, and only the tunnel is moved from mast to mast', 'The call is saved in the SIM'], answer: 2, explain: 'In 5G, this gateway is called UPF.' },
    { q: 'Which statement about frequencies is right?', options: ['Low ones reach far and into buildings, high ones are fast but end after a few hundred metres', 'High ones reach further than low ones', 'All frequencies reach equally far', 'Low frequencies are only for 6G'], answer: 0, explain: 'That\'s why a network uses several at once.' },
    { q: 'Where is the secret key with which a phone logs in?', options: ['In the phone number', 'At the mast', 'In an app of the operator', 'In the SIM or eSIM, and in the home network'], answer: 3, explain: 'The key itself is never sent, only answers that were calculated with it.' },
    { q: 'In a foreign country, the page of a shop around the corner takes 200 ms to answer. What is the most likely reason?', options: ['The mast is overloaded', 'The packets travel to the home operator first, and back again', 'The phone is still set to the old time zone', 'Foreign shops have slow servers'], answer: 1, explain: 'This is called home routing. A local eSIM avoids it.' }
  ],
  project:
  {
    id: 'mobile-networks-p',
    title: 'Wi-Fi or private 5G?',
    instructions: `<p>The harbour where Lena's shop is wants to connect 40 driverless vehicles, on an area of one square kilometre between steel containers. Somebody suggests Wi-Fi, somebody else a private 5G network. Write a recommendation on one page.</p>
<ol><li>What happens with each of them when a vehicle moves from one mast (or access point) to the next?</li><li>Who else uses the same frequencies, and may they disturb you?</li><li>What does each cost in work and money, and who will look after it?</li><li>What do you recommend, and what would you test first?</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'Changing the mast', placeholder: 'With Wi-Fi the device decides, with 5G ...', rows: 4 }, { label: 'Frequencies', placeholder: 'Wi-Fi is free for everybody, and that means ...', rows: 4 }, { label: 'Cost and care', placeholder: '...', rows: 4 }, { label: 'My recommendation, and the test', placeholder: '...', rows: 4 }],
    checklist: ['I said who decides on the change of mast in each case', 'I mentioned that steel reflects radio waves, and that this has to be measured on site', 'I named a reason for the solution that I did not choose'],
    model: `<p><b>Changing the mast:</b> with Wi-Fi, the device decides itself when it changes, and it may hang on to a weak access point for seconds. With 5G, the network decides, and prepares the change before it happens. For vehicles that must not stop, this is the strongest argument.</p>
<p><b>Frequencies:</b> Wi-Fi shares its bands with every ship's crew and every phone. For private 5G, a licence for the area is needed. In many countries there are special ones for companies, and then nobody else may send there.</p>
<p><b>Cost and care:</b> Wi-Fi is cheap, and the people who look after the office can do it. Private 5G needs masts, a core network, SIM cards for the vehicles and somebody who knows it, usually a service company.</p>
<p><b>Recommendation:</b> private 5G for the vehicles, because standing still costs more than the network. Wi-Fi stays in the offices. Before buying: two weeks of tests with two masts and one vehicle, on a day when the containers are stacked high. If ten vehicles that drive slowly would be enough, I would choose Wi-Fi.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
