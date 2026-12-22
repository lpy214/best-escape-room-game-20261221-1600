/* puzzles.js — the chain of the room. Every click in the archive lands here:
   rug to key, key to drawer, torch to painting, shelves to dial, safe to
   padlock, clock to keypad, and at last the handle. */
(function () {
  'use strict';
  var NA = (window.NA = window.NA || {});

  function locksRemaining() {
    var s = NA.state;
    var left = [];
    if (!s.chainOff) left.push('the chain');
    if (!s.keypadDone) left.push('the keypad bolt');
    if (!s.safeOpen) left.push('whatever the safe is hiding');
    return left;
  }

  function progress(message, sound) {
    NA.say(message);
    NA.noteProgress();
    if (sound) NA.audio[sound]();
  }

  NA.closePanel = function () {
    var s = NA.state;
    var was = s.panel;
    s.panel = null;
    NA.audio.click();
    if (was === 'painting' && s.uvRevealed && !s.paintingMoved) {
      s.paintingMoved = true;
      progress('The painting slides aside on a rail. Behind it: a steel dial safe.', 'paintingSlide');
    }
  };

  NA.openPanel = function (panel) {
    NA.state.panel = panel;
    NA.audio.paper();
  };

  /* ---------- the keypad ---------- */
  NA.keypadPress = function (digit) {
    var s = NA.state;
    if (s.keypadDone) { NA.audio.softTick(); return; }
    if (s.keypadEntry.length >= 4) return;
    s.keypadEntry += digit;
    NA.audio.keyBeep(Number(digit));
    if (s.keypadEntry.length === 4) {
      if (s.keypadEntry === NA.SECRETS.keypadCode) {
        s.keypadDone = true;
        s.keypadEntry = '';
        NA.audio.boltThrow();
        NA.audio.chime();
        progress(s.chainOff
          ? 'Eleven forty-seven. The bolt slams back — the door is yours.'
          : 'Eleven forty-seven. Somewhere in the frame, a bolt slams back. Only the chain remains.');
      } else {
        s.failedAttempts++;
        s.keypadShakeUntil = Date.now() + 420;
        s.keypadEntry = '';
        NA.audio.errorBuzz();
        NA.say('A flat buzz. Wrong hour. The clock is still showing the right one.');
      }
    }
  };

  NA.keypadClear = function () {
    NA.state.keypadEntry = '';
    NA.audio.click();
  };

  NA.keypadBackspace = function () {
    var s = NA.state;
    s.keypadEntry = s.keypadEntry.slice(0, -1);
    NA.audio.softTick();
  };

  /* ---------- the rotary dial ---------- */
  NA.dialTurn = function (steps) {
    var s = NA.state;
    s.dialValue = ((s.dialValue + steps) % 40 + 40) % 40;
    NA.audio.dialTick();
  };

  NA.dialEnter = function () {
    var s = NA.state;
    if (s.dialEntered.length >= 3) return;
    s.dialEntered.push(s.dialValue);
    NA.audio.clunk();
    if (s.dialEntered.length < 3) {
      NA.say('A tumbler settles. ' + (3 - s.dialEntered.length) + ' number' + (s.dialEntered.length === 2 ? '' : 's') + ' to go.');
      return;
    }
    var combo = NA.SECRETS.dialCombo;
    var correct = s.dialEntered.every(function (v, i) { return v === combo[i]; });
    if (correct) {
      s.safeOpen = true;
      s.dialEntered = [];
      s.panel = null;
      NA.audio.safeOpen();
      progress('Seven, three, eleven — the gilded shelves told the truth. The safe swings open on an iron key.');
    } else {
      s.failedAttempts++;
      s.dialShakeUntil = Date.now() + 420;
      s.dialEntered = [];
      NA.audio.errorBuzz();
      NA.say('The dial spins free and resets. Count the gilded spines again, shelf by shelf.');
    }
  };

  NA.dialReset = function () {
    NA.state.dialEntered = [];
    NA.audio.click();
    NA.say('The tumblers drop. Start the combination again.');
  };

  /* ---------- inventory ---------- */
  NA.clickInventory = function (index) {
    var s = NA.state;
    var id = s.inventory[index];
    if (!id) return;
    NA.audio.click();
    if (id === 'note') {
      s.selectedItem = id;
      NA.openPanel('note');
      return;
    }
    s.selectedItem = s.selectedItem === id ? null : id;
    NA.say(NA.ITEMS[id].blurb);
  };

  /* ---------- the room itself ---------- */
  var flavorCounts = {};
  function flavor(id, lines) {
    flavorCounts[id] = (flavorCounts[id] || 0) + 1;
    NA.say(lines[Math.min(flavorCounts[id] - 1, lines.length - 1)]);
    NA.audio.click();
  }

  NA.clickHotspot = function (id) {
    var s = NA.state;
    if (s.escaped) return;
    switch (id) {
      case 'rug':
        if (!s.rugLifted) {
          s.rugLifted = true;
          progress('You flip the crooked corner. A small brass key was hiding underneath.', 'rugFlip');
        } else if (!NA.hasItem('brassKey')) {
          NA.giveItem('brassKey');
          progress('Taken: the brass key. Small, warm, promising.', 'pickup');
        } else {
          flavor('rug', ['Dust, floorboards, and the ghost of a key. Nothing else under there.']);
        }
        break;

      case 'drawer':
        if (s.drawerOpen) {
          if (!NA.hasItem('uvTorch') || !NA.hasItem('note')) {
            NA.giveItem('uvTorch');
            NA.giveItem('note');
            progress('Inside: an ultraviolet torch and a torn note. Both taken.', 'pickup');
          } else {
            flavor('drawer', ['The drawer holds only pencil stubs and a smell of cedar.']);
          }
        } else if (NA.hasItem('brassKey')) {
          s.drawerOpen = true;
          NA.audio.drawerSlide();
          NA.giveItem('uvTorch');
          NA.giveItem('note');
          progress('The brass key turns sweetly. Inside the drawer: a UV torch and a torn note. Taken.', 'pickup');
        } else {
          NA.audio.clunk();
          NA.say('Locked. The keyhole is small and brass-coloured, and very smug about it.');
        }
        break;

      case 'painting':
        if (NA.hasItem('uvTorch')) {
          if (!s.uvRevealed) {
            s.uvRevealed = true;
            NA.noteProgress();
            NA.audio.uvHum();
          }
          NA.openPanel('painting');
        } else {
          flavor('painting', [
            'A lighthouse, a moon, a beam sweeping empty water. The plaque reads: “she left by sea”.',
            'The paint is thick and old. Something about the surface feels… written on.'
          ]);
        }
        break;

      case 'safe':
        if (s.safeOpen) {
          if (!NA.hasItem('ironKey')) {
            NA.giveItem('ironKey');
            progress('Taken: the iron key. Heavy enough to mean business with a padlock.', 'pickup');
          } else {
            flavor('safe', ['Empty now, but for dust and the smell of machine oil.']);
          }
        } else {
          NA.openPanel('dial');
        }
        break;

      case 'bookshelf':
        NA.openPanel('books');
        break;

      case 'clock':
        NA.openPanel('clock');
        break;

      case 'keypad':
        NA.openPanel('keypad');
        break;

      case 'padlock':
        if (s.chainOff) break;
        if (NA.hasItem('ironKey')) {
          s.chainOff = true;
          NA.audio.padlockOpen();
          progress(s.keypadDone
            ? 'The iron key turns, the shackle pops, and the chain slithers to the floor. The door is yours.'
            : 'The iron key turns, the shackle pops, and the chain slithers to the floor. Only the keypad bolt remains.');
        } else {
          NA.audio.chainRattle();
          NA.say('A serious padlock on a serious chain. It wants a serious key — iron, by the look of the keyway.');
        }
        break;

      case 'door': {
        var left = locksRemaining();
        if (!s.chainOff || !s.keypadDone) {
          NA.audio.clunk();
          NA.say('You heave on the handle. The door does not care. Still holding: ' + left.join(' and ') + '.');
        } else {
          s.escaped = true;
          s.escapeMs = Date.now() - s.startedAt;
          NA.audio.doorCreak();
          NA.audio.chime();
          NA.say('Dawn, rain-washed stone, and freedom. You are out of Room 13.');
        }
        break;
      }

      case 'lamp':
        s.lampOn = !s.lampOn;
        NA.audio.lampSwitch();
        NA.say(s.lampOn
          ? 'The banker’s lamp hums back to life. The room looks almost friendly.'
          : 'Darkness, except the window. The brass cat’s eyes catch what light there is.');
        break;

      case 'window':
        flavor('window', [
          'Rain on glass, rooftops, one lit window across the street. No latch on this side, naturally.',
          'You wave at the lit window. Nobody waves back. Rude, but fair.'
        ]);
        break;

      case 'plant':
        flavor('plant', [
          'A fern, thriving on neglect and archive dust. Someone waters it. Someone was here recently.',
          'Under the pot: a ring stain. The fern keeps its secrets.'
        ]);
        break;

      case 'cat':
        flavor('cat', [
          'A brass cat, polished by a thousand thumbs. Its eyes follow the lamp, not you. Probably.',
          'You boop the brass cat. It permits this. No mechanism clicks, sadly.'
        ]);
        break;

      default:
        NA.audio.click();
    }
  };

  /* ---------- panel buttons ---------- */
  NA.clickPanelButton = function (button) {
    var id = button.id;
    if (id === 'close') NA.closePanel();
    else if (id.indexOf('kp-') === 0) {
      if (id === 'kp-clear') NA.keypadClear();
      else if (id === 'kp-back') NA.keypadBackspace();
      else NA.keypadPress(id.slice(3));
    }
    else if (id === 'dial-left') NA.dialTurn(-1);
    else if (id === 'dial-right') NA.dialTurn(1);
    else if (id === 'dial-left5') NA.dialTurn(-5);
    else if (id === 'dial-right5') NA.dialTurn(5);
    else if (id === 'dial-enter') NA.dialEnter();
    else if (id === 'dial-reset') NA.dialReset();
  };

  NA.useHint = function () {
    var s = NA.state;
    if (!NA.hintUnlocked()) {
      var wait = Math.ceil((s.hintReadyAt - Date.now()) / 1000);
      NA.audio.softTick();
      NA.say('The archivist in your head is still thinking… (' + wait + 's, or keep trying locks)');
      return;
    }
    s.hintsUsed++;
    s.hintReadyAt = Date.now() + 45000;
    NA.audio.chime();
    NA.say(NA.nextHint());
  };
})();
