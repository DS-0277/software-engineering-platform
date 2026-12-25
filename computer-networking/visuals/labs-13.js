/* Consoles inside the lessons of chapter 13 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('udp-exchange', {
    net: `laptop anna 16,50 ip=10.0.0.11/24 dns=10.0.0.53 label=Anna
plain sw 50,50 label=Switch
server ns 84,50 ip=10.0.0.53/24 label="Name server"
anna -- sw
sw -- ns`,
    more: {ns: { serve: { dns: { zones: { 'birch.example': 'shop 300 A 10.0.0.80\n' } } } }},
    open: 'anna',
    h: 220,
    cap: 'anna',
    say: 'dig shop.birch.example'
  });

  NETLAB.lab('open-connection', {
    net: `laptop anna 16,50 ip=10.0.0.11/24 label=Anna
plain sw 50,50 label=Switch
server srv 84,50 ip=10.0.0.80/24 label=Server
anna -- sw
sw -- srv ms=5`,
    more: {srv: { serve: { http: { '/': '<h1>Birch & Co.</h1>\n' } } }},
    open: 'anna',
    h: 220,
    cap: 'anna',
    say: 'curl http://10.0.0.80/'
  });
})();
