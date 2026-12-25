/* Consoles inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('quic-start', {
    net: `laptop anna 14,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 86,50 ip=10.0.0.80/24 label=Shop
anna -- sw ms=20
sw -- srv`,
    more: {anna: { hosts: { 'shop.birch.example': '10.0.0.80' } }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/': '<h1>Birch & Co.</h1>\n' } } } }},
    open: 'anna',
    h: 240,
    cap: 'anna',
    say: 'curl --http3-only https://shop.birch.example/'
  });

  NETLAB.lab('walk-away', {
    net: `ap ap1 24,18 ssid=Birch pass=oak-table-1 ch5=36 off24=yes power=-5 label="Wi-Fi at home"
phone anna 10,48 wifi=Birch pass=oak-table-1 cards=lte0 ip=192.168.1.20/24 gw=192.168.1.1 os=linux label="Anna's phone"
router home 48,18 g0/0=192.168.1.1/24 g0/1=10.1.0.2/30 label="Home router"
router mast 50,84 g0/0=100.64.0.1/24 g0/1=10.2.0.2/30 label="Mobile mast"
router isp 68,50 g0/0=10.1.0.1/30 g0/1=10.2.0.1/30 g0/2=203.0.113.1/24 label=Internet
server srv 90,50 ip=203.0.113.80/24 gw=203.0.113.1 label=Shop
ap1 -- home:g0/0
anna:lte0 -- mast:g0/0 ms=15 rate=5
home:g0/1 -- isp:g0/0 ms=5 rate=7
mast:g0/1 -- isp:g0/1 ms=5
isp:g0/2 -- srv ms=3
config home
ip route 0.0.0.0 0.0.0.0 10.1.0.1
end
config mast
ip route 0.0.0.0 0.0.0.0 10.2.0.1
end
config isp
ip route 192.168.1.0 255.255.255.0 10.1.0.2
ip route 100.64.0.0 255.255.255.0 10.2.0.2
end`,
    more: {anna: { hosts: { 'shop.birch.example': '203.0.113.80' }, more: [{ on: 'lte0', ip: '100.64.0.20/24' }, { route: '0.0.0.0/0', via: '100.64.0.1', metric: 700 }] }, srv: { serve: { https: { h3: true, cert: { names: ['shop.birch.example'] }, pages: { '/film': 'x'.repeat(9e6) } } } }},
    open: 'anna',
    h: 300,
    capture: false,
    say: 'download --quic https://shop.birch.example/film'
  });
})();
