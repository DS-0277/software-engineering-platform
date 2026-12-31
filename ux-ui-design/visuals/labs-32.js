/* Tools inside the lessons of chapter 32 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('feedback-board', {
    kind: 'wall',
    notes: `f1 | "Is the 14:00 sailing?" (11 calls) | sky | telephone
f2 | "App logged me out AGAIN" | blush | review, 1 star
f3 | "Didn't know that my dog needs a ticket" | butter | window
f4 | "Couldn't see that it was cancelled" | sky | email
f5 | "Had to type in the password with the ferry leaving" | blush | review, 2 stars
f6 | "What does a bicycle cost?" (6 times) | butter | window
f7 | "The page still said 'on time' in the storm" | sky | telephone
f8 | "Who are you, asks the app. Every day." | blush | email
f9 | "Thought under 4 costs half" | butter | window`,
    max: 4,
    goals: [
      { t: '"Is it sailing?" is together', f: function (s, h) { return (h.same('f1 f4 f7') && h.apart('f1 f2')); } },
      { t: '"The app forgets me" is together', f: function (s, h) { return (h.same('f2 f5 f8') && h.apart('f2 f3')); } },
      { t: '"What does it cost?" is together', f: function (s, h) { return (h.same('f3 f6 f9')); } },
      { t: 'Three or four groups, and nothing left over', f: function (s, h) { return (h.count >= 3 && h.count <= 4 && !h.out.length); } }
    ],
    done: 'Three problems from four channels. The first one brings 13 of the 24 contacts, but the second one the angriest reviews.',
    solution: `f1 f4 f7 -> Is it sailing?
f2 f5 f8 -> The app forgets me
f3 f6 f9 -> What does it cost?`
  });
})();
