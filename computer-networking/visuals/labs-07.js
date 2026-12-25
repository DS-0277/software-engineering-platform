/* Consoles inside the lessons of chapter 7 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('three-terminals', {
    net: `laptop anna 14,20 ip=192.168.10.10/24 gw=192.168.10.1 dns=192.168.10.1 os=linux label="Anna, Linux"
pc ben 14,80 ip=192.168.10.20/24 gw=192.168.10.1 dns=192.168.10.1 os=windows label="Ben, Windows"
laptop lena 86,20 ip=192.168.10.30/24 gw=192.168.10.1 dns=192.168.10.1 os=mac label="Lena, macOS"
plain sw 50,50 label=Switch
router r1 86,80 g0/0=192.168.10.1/24 label=R1
anna -- sw
ben -- sw
lena -- sw
sw -- r1:g0/0`,
    open: 'ben',
    h: 280,
    capture: false
  });
})();
