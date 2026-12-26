/* Consoles inside the lessons of chapter 10 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('router-look', {
    net: `laptop anna 14,50 ip=192.168.10.10/24 gw=192.168.10.1 label=Anna
router r1 50,50 host=Router
server srv 86,50 ip=10.0.0.80/24 gw=10.0.0.1 label=Server
anna -- r1:g0/0
r1:g0/1 -- srv`,
    open: 'r1',
    h: 220,
    cap: false,
    say: 'show ip interface brief'
  });
})();
