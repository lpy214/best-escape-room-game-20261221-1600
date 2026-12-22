/* state.js — the archivist's ledger: every flag, item and secret of the room,
   plus the hint ladder. Drawing and clicking live in other files. */
(function () {
  'use strict';
  var NA = (window.NA = window.NA || {});

  /* The two secrets. The clock stopped at 11:47 the night she left, and the
     gilded spines on the three shelves count 7, 3 and 11, top to bottom. */
  NA.SECRETS = {
    keypadCode: '1147',
    dialCombo: [7, 3, 11],
    clockHour: 11,
    clockMinute: 47
  };

  NA.ITEMS = {
    brassKey: { name: 'Brass key', blurb: 'A small brass key, still warm from under the rug.' },
    uvTorch: { name: 'UV torch', blurb: 'An ultraviolet torch. Archivists mark what daylight hides.' },
    note: { name: 'Torn note', blurb: 'Her handwriting. Click again to read it.' },
    ironKey: { name: 'Iron key', blurb: 'A heavy iron key from the safe. It fits the padlock.' }
  };

  function freshState() {
    return {
      startedAt: Date.now(),
      frozenMs: null,          /* set for screenshot poses / after escaping */
      message: 'The archive door clicked shut behind you. Three locks. One long night.',
      messageAt: Date.now(),
      inventory: [],           /* item ids, in pickup order */
      selectedItem: null,
      panel: null,             /* null | 'keypad' | 'dial' | 'note' | 'books' | 'painting' | 'clock' */
      keypadEntry: '',
      keypadShakeUntil: 0,
      dialValue: 0,
      dialEntered: [],
      dialShakeUntil: 0,
      failedAttempts: 0,
      hintsUsed: 0,
      hintReadyAt: Date.now() + 45000,
      lampOn: true,
      rugLifted: false,
      drawerOpen: false,
      paintingMoved: false,
      uvRevealed: false,
      safeOpen: false,
      keypadDone: false,
      chainOff: false,
      escaped: false,
      escapeMs: null,
      thunderAt: Date.now() + 14000
    };
  }

  NA.state = freshState();
  NA.resetState = function () { NA.state = freshState(); return NA.state; };

  NA.hasItem = function (id) { return NA.state.inventory.indexOf(id) !== -1; };

  NA.giveItem = function (id) {
    if (!NA.hasItem(id)) NA.state.inventory.push(id);
  };

  NA.say = function (text) {
    NA.state.message = text;
    NA.state.messageAt = Date.now();
  };

  /* Any real progress re-arms the 45-second stall timer for the hint button. */
  NA.noteProgress = function () {
    NA.state.hintReadyAt = Date.now() + 45000;
  };

  NA.hintUnlocked = function () {
    return Date.now() >= NA.state.hintReadyAt || NA.state.failedAttempts >= 3;
  };

  NA.elapsedMs = function () {
    var s = NA.state;
    if (s.frozenMs !== null) return s.frozenMs;
    if (s.escapeMs !== null) return s.escapeMs;
    return Date.now() - s.startedAt;
  };

  NA.formatTime = function (ms) {
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60);
    var sec = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  };

  NA.rankFor = function (ms, hints) {
    var minutes = ms / 60000;
    if (minutes <= 4 && hints === 0) return 'S — Head Archivist';
    if (minutes <= 7) return 'A — Senior Cataloguer';
    if (minutes <= 12) return 'B — Night Clerk';
    return 'C — Dusty Intern';
  };

  /* The hint ladder follows the chain; it only ever names the next link. */
  NA.nextHint = function () {
    var s = NA.state;
    if (s.escaped) return 'You are already out. The rain smells wonderful.';
    if (!s.rugLifted) return 'Hint: the rug in the middle of the room sits crooked, as if something hides under its corner.';
    if (!NA.hasItem('brassKey')) return 'Hint: something small and brass glints where the rug was.';
    if (!s.drawerOpen) return 'Hint: a small brass key usually belongs to a desk drawer.';
    if (!s.uvRevealed) return 'Hint: shine the UV torch on the painting. Archivists write in invisible ink.';
    if (!s.safeOpen) return 'Hint: the note says the shelves remember in threes. Count only the gilded spines, shelf by shelf, top to bottom — that is the dial combination.';
    if (!s.chainOff) return 'Hint: the iron key from the safe fits the padlock on the chain.';
    if (!s.keypadDone) return 'Hint: the keypad remembers the hour she left. The clock has been showing it all night — four digits, hour then minutes.';
    return 'Hint: chain off, bolt thrown. The door handle is yours.';
  };
})();
