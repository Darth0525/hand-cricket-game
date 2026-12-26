// Cartoon hand images, one picture per pose, in the hands/ folder.
// pose: 0 = fist, 1..5 = fingers, 6 = thumbs up.
// Every picture shares one canvas size with the wrist at the bottom left,
// so swapping poses never makes the hand jump or change size.
(function (root) {
  'use strict';
  var SRC = function (pose) { return 'hands/' + pose + '.png'; };
  var NAMES = ['Fist', 'One finger', 'Two fingers', 'Three fingers', 'Four fingers', 'Five fingers', 'Thumbs up'];

  // Load all seven up front so a reveal never waits for a picture.
  if (typeof Image !== 'undefined') {
    for (var p = 0; p <= 6; p++) { var im = new Image(); im.src = SRC(p); }
  }

  function clampPose(pose) { pose = Number(pose) || 0; return pose < 0 || pose > 6 ? 0 : pose; }

  // Same signature as the old drawn hands; the colour arguments are no longer used.
  function handSVG(pose) {
    pose = clampPose(pose);
    return '<img class="hand-svg" data-pose="' + pose + '" src="' + SRC(pose) + '" alt="" aria-hidden="true" draggable="false">';
  }
  function setPose(container, pose) {
    var img = container.querySelector('.hand-svg');
    if (!img) return;
    pose = clampPose(pose);
    img.setAttribute('data-pose', pose);
    img.src = SRC(pose);
  }
  var api = { handSVG: handSVG, setPose: setPose, NAMES: NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HandCricketHands = api;
})(this);
