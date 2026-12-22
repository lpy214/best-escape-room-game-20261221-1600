/* main.js — the night shift itself: canvas, input routing, the HUD, the
   escape ending, and the deterministic poses used for screenshots. */
(function () {
  'use strict';
  var NA = window.NA;
  var canvas = document.getElementById('room');
  var ctx = canvas.getContext('2d');
  var hover = null;
  var hoverButton = null;

  var HUD_BUTTONS = [
    { id: 'hint', x: 872, y: 14, w: 118, h: 38 },
    { id: 'mute', x: 1002, y: 14, w: 118, h: 38 },
    { id: 'restart', x: 1132, y: 14, w: 132, h: 38 }
  ];
  var PLAY_AGAIN = { x: 540, y: 448, w: 200, h: 54 };

  function hintLabel() {
    var s = NA.state;
    if (NA.hintUnlocked()) return '💡 Hint';
    var wait = Math.ceil((s.hintReadyAt - Date.now()) / 1000);
    return '💡 ' + Math.max(0, wait) + 's';
  }

  function drawHud() {
    var s = NA.state;
    ctx.save();
    ctx.textBaseline = 'middle';
    /* title plaque */
    ctx.fillStyle = 'rgba(13,18,24,0.78)';
    NA.roundRect(ctx, 16, 14, 330, 52, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(217,182,74,0.45)';
    ctx.lineWidth = 1.4;
    NA.roundRect(ctx, 16, 14, 330, 52, 10); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ecdfba';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('The Night Archivist', 32, 34);
    ctx.fillStyle = 'rgba(236,223,186,0.66)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Room 13 · three locks · one way out', 32, 55);
    /* timer */
    ctx.fillStyle = 'rgba(13,18,24,0.78)';
    NA.roundRect(ctx, 736, 14, 120, 38, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(217,182,74,0.45)';
    NA.roundRect(ctx, 736, 14, 120, 38, 10); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText('⏱ ' + NA.formatTime(NA.elapsedMs()), 796, 34);
    /* buttons */
    HUD_BUTTONS.forEach(function (b) {
      var label = b.id === 'hint' ? hintLabel()
        : b.id === 'mute' ? (NA.audio.isMuted() ? '🔇 Muted' : '🔊 Sound')
        : '↺ Restart';
      var ready = b.id !== 'hint' || NA.hintUnlocked();
      ctx.fillStyle = hoverButton === b.id ? '#33414f' : 'rgba(13,18,24,0.82)';
      NA.roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
      ctx.strokeStyle = ready ? 'rgba(217,182,74,0.65)' : 'rgba(217,182,74,0.28)';
      ctx.lineWidth = 1.5;
      NA.roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
      ctx.fillStyle = ready ? '#ecdfba' : 'rgba(236,223,186,0.5)';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    });
    ctx.restore();
  }

  function drawWinOverlay() {
    var s = NA.state;
    if (!s.escaped) return;
    ctx.save();
    ctx.fillStyle = 'rgba(10,10,8,0.34)';
    ctx.fillRect(0, 0, NA.W, NA.SCENE_BOTTOM);
    var c = { x: 390, y: 118, w: 500, h: 404 };
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    NA.roundRect(ctx, c.x + 8, c.y + 12, c.w, c.h, 18); ctx.fill();
    var grad = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
    grad.addColorStop(0, '#2b2417');
    grad.addColorStop(1, '#1a160e');
    ctx.fillStyle = grad;
    NA.roundRect(ctx, c.x, c.y, c.w, c.h, 18); ctx.fill();
    ctx.strokeStyle = '#d9b64a';
    ctx.lineWidth = 2.2;
    NA.roundRect(ctx, c.x, c.y, c.w, c.h, 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(217,182,74,0.3)';
    ctx.lineWidth = 1.2;
    NA.roundRect(ctx, c.x + 9, c.y + 9, c.w - 18, c.h - 18, 14); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d9b64a';
    ctx.font = '30px Georgia, serif';
    ctx.fillText('✦ ✦ ✦', c.x + c.w / 2, c.y + 52);
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('YOU ESCAPED', c.x + c.w / 2, c.y + 104);
    ctx.fillStyle = 'rgba(255,243,207,0.75)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Room 13 keeps its secrets. You keep yours.', c.x + c.w / 2, c.y + 142);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillText(NA.formatTime(s.escapeMs || 0), c.x + c.w / 2, c.y + 196);
    ctx.fillStyle = 'rgba(255,243,207,0.7)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('time in the archive', c.x + c.w / 2, c.y + 226);
    ctx.fillStyle = '#ecdfba';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(NA.rankFor(s.escapeMs || 0, s.hintsUsed), c.x + c.w / 2, c.y + 268);
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = 'rgba(255,243,207,0.7)';
    ctx.fillText(s.hintsUsed === 0 ? 'no hints whispered' : s.hintsUsed + ' hint' + (s.hintsUsed === 1 ? '' : 's') + ' whispered', c.x + c.w / 2, c.y + 298);
    /* play again */
    ctx.fillStyle = hoverButton === 'again' ? '#7c622a' : '#6a5226';
    NA.roundRect(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 12); ctx.fill();
    ctx.strokeStyle = '#e8c95e';
    ctx.lineWidth = 1.8;
    NA.roundRect(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 12); ctx.stroke();
    ctx.fillStyle = '#fff3cf';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('↺  Play again', PLAY_AGAIN.x + PLAY_AGAIN.w / 2, PLAY_AGAIN.y + PLAY_AGAIN.h / 2 + 1);
    ctx.restore();
  }

  function frame(now) {
    var s = NA.state;
    if (!s.escaped && Date.now() > s.thunderAt) {
      s.thunderAt = Date.now() + 26000 + Math.random() * 30000;
      NA.audio.thunder();
    }
    NA.drawRoom(ctx, now, hover);
    NA.drawBottomBar(ctx, now);
    drawHud();
    NA.drawPanel(ctx, now);
    drawWinOverlay();
    requestAnimationFrame(frame);
  }

  function toGameCoords(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (NA.W / rect.width),
      y: (event.clientY - rect.top) * (NA.H / rect.height)
    };
  }

  function hudButtonAt(x, y) {
    for (var i = 0; i < HUD_BUTTONS.length; i++) {
      var b = HUD_BUTTONS[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
    }
    if (NA.state.escaped &&
        x >= PLAY_AGAIN.x && x <= PLAY_AGAIN.x + PLAY_AGAIN.w &&
        y >= PLAY_AGAIN.y && y <= PLAY_AGAIN.y + PLAY_AGAIN.h) return 'again';
    return null;
  }

  canvas.addEventListener('mousemove', function (event) {
    var p = toGameCoords(event);
    hoverButton = hudButtonAt(p.x, p.y);
    hover = NA.state.panel ? null : NA.hotspotAt(p.x, p.y);
    var overPanelButton = NA.state.panel && NA.panelButtonAt(p.x, p.y);
    var overSlot = NA.inventorySlotAt(p.x, p.y) >= 0;
    canvas.style.cursor = (hover || hoverButton || overPanelButton || overSlot) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', function (event) {
    NA.audio.unlock();
    var p = toGameCoords(event);
    var s = NA.state;
    var hud = hudButtonAt(p.x, p.y);
    if (hud === 'hint') { NA.useHint(); return; }
    if (hud === 'mute') { NA.audio.toggleMute(); NA.audio.click(); return; }
    if (hud === 'restart' || hud === 'again') {
      NA.resetState();
      hover = null;
      NA.audio.click();
      return;
    }
    if (s.escaped) return;
    if (s.panel) {
      var button = NA.panelButtonAt(p.x, p.y);
      if (button) NA.clickPanelButton(button);
      return;
    }
    var slot = NA.inventorySlotAt(p.x, p.y);
    if (slot >= 0 && s.inventory[slot]) { NA.clickInventory(slot); return; }
    var spot = NA.hotspotAt(p.x, p.y);
    if (spot) NA.clickHotspot(spot.id);
  });

  window.addEventListener('keydown', function (event) {
    var s = NA.state;
    var key = event.key;
    NA.audio.unlock();
    if (key === 'Escape' && s.panel) { NA.closePanel(); return; }
    if (key === 'h' || key === 'H') { NA.useHint(); return; }
    if (key === 'm' || key === 'M') { NA.audio.toggleMute(); return; }
    if (s.escaped) return;
    if (/^[0-9]$/.test(key)) {
      if (!s.panel) s.panel = 'keypad';
      if (s.panel === 'keypad') NA.keypadPress(key);
      return;
    }
    if (key === 'Backspace' && s.panel === 'keypad') { NA.keypadBackspace(); return; }
    if (s.panel === 'dial') {
      if (key === 'ArrowLeft') { NA.dialTurn(event.shiftKey ? -5 : -1); event.preventDefault(); }
      else if (key === 'ArrowRight') { NA.dialTurn(event.shiftKey ? 5 : 1); event.preventDefault(); }
      else if (key === 'Enter') NA.dialEnter();
    }
  });

  /* Deterministic poses for the entry screenshots (?shot=cover|keypad|clue|win).
     They only arrange real game state; everything drawn is the game itself. */
  function applyShotPose(name) {
    var s = NA.state;
    if (!name) return;
    s.hintReadyAt = 0;
    s.rugLifted = true;
    s.drawerOpen = true;
    NA.giveItem('brassKey');
    NA.giveItem('uvTorch');
    NA.giveItem('note');
    s.selectedItem = 'uvTorch';
    if (name === 'cover') {
      s.uvRevealed = true;
      s.paintingMoved = true;
      s.frozenMs = 192000;
      NA.say('The painting slid aside — a dial safe. The clock, the shelves and the chain are all watching.');
    } else if (name === 'keypad') {
      s.uvRevealed = true;
      s.paintingMoved = true;
      s.panel = 'keypad';
      s.keypadEntry = '11';
      s.frozenMs = 264000;
      NA.say('The keypad remembers the hour she left…');
    } else if (name === 'clue') {
      s.uvRevealed = true;
      s.panel = 'painting';
      s.frozenMs = 228000;
      NA.say('Invisible ink, glowing under the torch.');
    } else if (name === 'win') {
      s.uvRevealed = true;
      s.paintingMoved = true;
      s.safeOpen = true;
      NA.giveItem('ironKey');
      s.chainOff = true;
      s.keypadDone = true;
      s.escaped = true;
      s.escapeMs = 372000;
      s.frozenMs = 372000;
      s.hintsUsed = 1;
      NA.say('Dawn, rain-washed stone, and freedom. You are out of Room 13.');
    }
  }

  applyShotPose(new URLSearchParams(window.location.search).get('shot'));
  requestAnimationFrame(frame);
})();
