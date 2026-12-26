/* Consoles inside the lessons of chapter 2 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('byte-explorer', {
    net: `pc anna 20,50 ip=192.168.1.10/24
server web 80,50 ip=192.168.1.80/24 label="Web server"
anna -- web`,
    more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }},
    open: 'anna',
    h: 200,
    cap: 'anna',
    keep: true,
    play: `@anna
curl http://192.168.1.80/`
  });

  NETLAB.lab('filter-lab', {
    net: `pc anna 10,20 ip=192.168.1.10/24 gw=192.168.1.1 dns=192.168.1.53
laptop lena 10,80 ip=192.168.1.12/24 gw=192.168.1.1 dns=192.168.1.53
plain sw 42,50 label=Switch
server web 78,16 ip=192.168.1.80/24 label="Web server"
server dns1 78,84 ip=192.168.1.53/24 label="DNS server"
anna -- sw
lena -- sw
web -- sw
dns1 -- sw`,
    more: {web: { serve: { http: { '/': 'Tables and chairs.\n' } } }, dns1: { serve: { dns: { zones: { 'birch.example': '@ SOA dns1 admin 1 3600 600 86400 300\n@ NS dns1\ndns1 A 192.168.1.53\nwww A 192.168.1.80\n' } } } }},
    open: 'anna',
    h: 260,
    cap: '*',
    keep: true,
    play: `@anna
ping -c 2 192.168.1.80
curl http://www.birch.example/
@lena
curl http://www.birch.example/
ping -c 2 192.168.1.10`,
    goals: [
      { t: 'Show only the DNS packets: <code>dns</code>', f: function (n, h) { return (h.filtered(/^\s*dns\s*$/)); } },
      { t: 'Show only packets from or to Lena\'s computer: <code>ip.addr == 192.168.1.12</code>', f: function (n, h) { return (h.filtered(/ip\.addr\s*==\s*192\.168\.1\.12/)); } },
      { t: 'Show only the first packet of each connection: <code>tcp.flags.syn == 1 &amp;&amp; tcp.flags.ack == 0</code>', f: function (n, h) { return (h.filtered(/syn\s*==\s*1\s*&&\s*tcp\.flags\.ack\s*==\s*0/)); } }
    ],
    hint: 'Type the filter exactly as it stands in the goal, then press Enter.',
    solution: `@wait 1`
  });
})();
