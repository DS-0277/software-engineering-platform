/* Tools inside the lessons of chapter 10 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('four-forecasts', {
    kind: 'sheet',
    sheet: `BAC | 81000
PV | 52000
EV | 44000
AC | 46500
New estimate of the rest | 38600
.
CPI
SPI
.
Unique mistake
It goes on like this
Money and time
Rest estimated anew
.
Still to pay (ETC), if it goes on like this
Too much at the end (VAC)
!format B1:B5 $#,##0
!format B7:B8 0.000
!format B10:B16 $#,##0;-$#,##0
!width A 330
!width B 120
!input B7:B8
!input B10:B13
!input B15:B16`,
    goals: [
      { t: 'B7 and B8: CPI and SPI', f: function (s, h) { return (h.is('B7', '=B3/B4') && h.is('B8', '=B3/B2')); } },
      { t: 'B10 to B13: the four forecasts', f: function (s, h) { return (h.is('B10', '=B4+B1-B3') && h.is('B11', '=B1/(B3/B4)') && h.is('B12', '=B4+(B1-B3)/((B3/B4)*(B3/B2))') && h.is('B13', '=B4+B5')); } },
      { t: 'B15: B11 minus what has been spent. B16: BAC minus B11', f: function (s, h) { return (h.is('B15', '=B1/(B3/B4)-B4') && h.is('B16', '=B1-B1/(B3/B4)')); } }
    ],
    ask: [
      { q: 'The overspend came from two loads of gravel in soft ground. The foundation is finished. Which forecast do you take?', options: [['The dearest, to be on the safe side', 'Then you\'ll frighten Rosa for no reason.'], ['The first one, about $83,500, or better still the new estimate of the rest', 'There won\'t be gravel again. The reason is gone.'], ['BAC / CPI', 'That would mean that the lamps need gravel as well.']], answer: 1 }
    ],
    hint: '<code>=B4+(B1-B3)</code>, <code>=B1/B7</code>, <code>=B4+(B1-B3)/(B7*B8)</code>, <code>=B4+B5</code>.',
    solution: `B7: =B3/B4
B8: =B3/B2
B10: =B4+(B1-B3)
B11: =B1/B7
B12: =B4+(B1-B3)/(B7*B8)
B13: =B4+B5
B15: =B11-B4
B16: =B1-B11`
  });
})();
