/* panels.js — the close-up examinations: keypad, rotary dial, the torn note,
   the gilded shelves, the painting under UV light, and the stopped clock.
   Each panel declares its own buttons so input routing stays in main.js. */
(function () {
  'use strict';
  var NA = (window.NA = window.NA || {});

  var CARD = {
    keypad:   { x: 430, y: 62, w: 420, h: 512 },
    dial:     { x: 360, y: 62, w: 560, h: 512 },
    note:     { x: 390, y: 82, w: 500, h: 472 },
    books:    { x: 170, y: 62, w: 940, h: 512 },
    painting: { x: 330, y: 72, w: 620, h: 492 },
    clock:    { x: 440, y: 62, w: 400, h: 512 }
  };

  NA.panelButtons = function () {
    var s = NA.state;
    if (!s.panel) return [];
    var c = CARD[s.panel];
    var buttons = [{ id: 'close', x: c.x + c.w - 52, y: c.y + 14, w: 38, h: 38, label: '×' }];
    if (s.panel === 'keypad') {
      var labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'];
      labels.forEach(function (label, i) {
        buttons.push({
          id: label === 'C' ? 'kp-clear' : label === '←' ? 'kp-back' : 'kp-' + label,
          x: c.x + 62 + (i % 3) * 104,
          y: c.y + 184 + Math.floor(i / 3) * 72,
          w: 88, h: 62, label: label
        });
      });
    }
    if (s.panel === 'dial') {
      buttons.push({ id: 'dial-left5', x: c.x + 52, y: c.y + 392, w: 74, h: 54, label: '−5' });
      buttons.push({ id: 'dial-left', x: c.x + 138, y: c.y + 392, w: 74, h: 54, label: '◀' });
      buttons.push({ id: 'dial-right', x: c.x + c.w - 212, y: c.y + 392, w: 74, h: 54, label: '▶' });
      buttons.push({ id: 'dial-right5', x: c.x + c.w - 126, y: c.y + 392, w: 74, h: 54, label: '+5' });
      buttons.push({ id: 'dial-enter', x: c.x + c.w / 2 - 104, y: c.y + 392, w: 208, h: 54, label: 'ENTER NUMBER' });
      buttons.push({ id: 'dial-reset', x: c.x + c.w / 2 - 70, y: c.y + 456, w: 140, h: 38, label: 'start over' });
    }
    return buttons;
  };

  NA.panelButtonAt = function (x, y) {
    var buttons = NA.panelButtons();
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return null;
  };

  function shakeOffset(until) {
    var left = until - Date.now();
    if (left <= 0) return 0;
    return Math.sin(left / 28) * Math.min(9, left / 45);
  }

  function drawCard(ctx, c, title, subtitle) {
    ctx.fillStyle = 'rgba(4,7,11,0.72)';
    ctx.fillRect(0, 0, NA.W, NA.SCENE_BOTTOM);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    NA.roundRect(ctx, c.x + 8, c.y + 12, c.w, c.h, 16); ctx.fill();
    var grad = ctx.createLinearGradient(c.x, c.y, c.x, c.y + c.h);
    grad.addColorStop(0, '#232d38');
    grad.addColorStop(1, '#161e27');
    ctx.fillStyle = grad;
    NA.roundRect(ctx, c.x, c.y, c.w, c.h, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(217,182,74,0.55)';
    ctx.lineWidth = 1.8;
    NA.roundRect(ctx, c.x, c.y, c.w, c.h, 16); ctx.stroke();
    ctx.strokeStyle = 'rgba(217,182,74,0.18)';
    NA.roundRect(ctx, c.x + 8, c.y + 8, c.w - 16, c.h - 16, 12); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ecdfba';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(title, c.x + c.w / 2, c.y + 42);
    if (subtitle) {
      ctx.fillStyle = 'rgba(236,223,186,0.68)';
      ctx.font = 'italic 15.5px Georgia, serif';
      ctx.fillText(subtitle, c.x + c.w / 2, c.y + 72);
    }
    /* close button */
    var close = NA.panelButtons()[0];
    ctx.fillStyle = '#2c353e';
    NA.roundRect(ctx, close.x, close.y, close.w, close.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(217,182,74,0.45)';
    NA.roundRect(ctx, close.x, close.y, close.w, close.h, 9); ctx.stroke();
    ctx.fillStyle = '#ecdfba';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('×', close.x + close.w / 2, close.y + close.h / 2 + 1);
  }

  function drawButton(ctx, b, opts) {
    opts = opts || {};
    ctx.fillStyle = opts.fill || '#2c353e';
    NA.roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = opts.stroke || 'rgba(217,182,74,0.4)';
    ctx.lineWidth = 1.5;
    NA.roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    NA.roundRect(ctx, b.x + 3, b.y + 3, b.w - 6, b.h / 2 - 4, 8); ctx.fill();
    ctx.fillStyle = opts.text || '#ecdfba';
    ctx.font = opts.font || 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }

  function drawKeypadPanel(ctx) {
    var s = NA.state;
    var c = CARD.keypad;
    ctx.save();
    ctx.translate(shakeOffset(s.keypadShakeUntil), 0);
    drawCard(ctx, c, 'Keypad Lock', s.keypadDone ? 'the bolt is thrown — open' : 'four digits. the room remembers them.');
    /* display */
    ctx.fillStyle = '#0d1a14';
    NA.roundRect(ctx, c.x + 62, c.y + 100, c.w - 124, 66, 10); ctx.fill();
    ctx.strokeStyle = s.keypadDone ? '#57d98a' : 'rgba(127,216,164,0.4)';
    NA.roundRect(ctx, c.x + 62, c.y + 100, c.w - 124, 66, 10); ctx.stroke();
    ctx.font = 'bold 40px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (s.keypadDone) {
      ctx.fillStyle = '#57d98a';
      ctx.fillText('O P E N', c.x + c.w / 2, c.y + 134);
    } else {
      for (var i = 0; i < 4; i++) {
        var ch = s.keypadEntry[i];
        ctx.fillStyle = ch ? '#a9ecc2' : 'rgba(127,216,164,0.35)';
        ctx.fillText(ch || '·', c.x + c.w / 2 - 66 + i * 44, c.y + 134);
      }
    }
    NA.panelButtons().slice(1).forEach(function (b) {
      drawButton(ctx, b, b.id === 'kp-clear' ? { text: '#e08a7a' } : {});
    });
    ctx.fillStyle = 'rgba(236,223,186,0.6)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('type 0–9 on your keyboard, or click', c.x + c.w / 2, c.y + c.h - 22);
    ctx.restore();
  }

  function drawDialPanel(ctx) {
    var s = NA.state;
    var c = CARD.dial;
    ctx.save();
    ctx.translate(shakeOffset(s.dialShakeUntil), 0);
    drawCard(ctx, c, 'Dial Safe', 'three numbers, 0–39. the shelves remember in threes.');
    var cx = c.x + c.w / 2, cy = c.y + 238, rad = 118;
    /* entered chips */
    for (var i = 0; i < 3; i++) {
      var chipX = cx - 108 + i * 76;
      var filled = s.dialEntered[i] !== undefined;
      ctx.fillStyle = filled ? '#3a2f12' : 'rgba(255,255,255,0.04)';
      NA.roundRect(ctx, chipX, c.y + 92, 62, 40, 9); ctx.fill();
      ctx.strokeStyle = filled ? '#d9b64a' : 'rgba(217,182,74,0.3)';
      NA.roundRect(ctx, chipX, c.y + 92, 62, 40, 9); ctx.stroke();
      ctx.fillStyle = filled ? '#ffe9a8' : 'rgba(236,223,186,0.4)';
      ctx.font = 'bold 23px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(filled ? String(s.dialEntered[i]) : '–', chipX + 31, c.y + 113);
    }
    /* the great dial, rotated so the chosen number sits at the marker */
    ctx.fillStyle = '#10151b';
    ctx.beginPath(); ctx.arc(cx, cy, rad + 12, 0, Math.PI * 2); ctx.fill();
    var grad = ctx.createRadialGradient(cx - 34, cy - 40, 12, cx, cy, rad);
    grad.addColorStop(0, '#66727e');
    grad.addColorStop(0.7, '#39434c');
    grad.addColorStop(1, '#242d35');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(223,231,236,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rad - 24, 0, Math.PI * 2); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var n = 0; n < 40; n++) {
      var a = -Math.PI / 2 + ((n - s.dialValue) / 40) * Math.PI * 2;
      var major = n % 5 === 0;
      ctx.strokeStyle = major ? 'rgba(255,233,168,0.9)' : 'rgba(223,231,236,0.45)';
      ctx.lineWidth = major ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (rad - (major ? 16 : 10)), cy + Math.sin(a) * (rad - (major ? 16 : 10)));
      ctx.lineTo(cx + Math.cos(a) * (rad - 3), cy + Math.sin(a) * (rad - 3));
      ctx.stroke();
      if (major) {
        ctx.fillStyle = n === s.dialValue ? '#ffe9a8' : '#dfe7ec';
        ctx.font = 'bold 19px Georgia, serif';
        ctx.fillText(String(n), cx + Math.cos(a) * (rad - 34), cy + Math.sin(a) * (rad - 34));
      }
    }
    /* marker + hub readout */
    ctx.fillStyle = '#d9b64a';
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - rad - 24);
    ctx.lineTo(cx + 11, cy - rad - 24);
    ctx.lineTo(cx, cy - rad - 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#151b21';
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(217,182,74,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(String(s.dialValue), cx, cy + 2);
    NA.panelButtons().slice(1).forEach(function (b) {
      if (b.id === 'dial-enter') drawButton(ctx, b, { fill: '#6a5226', text: '#fff3cf', font: 'bold 19px Georgia, serif' });
      else if (b.id === 'dial-reset') drawButton(ctx, b, { font: 'italic 15px Georgia, serif', text: 'rgba(236,223,186,0.75)' });
      else drawButton(ctx, b, { font: 'bold 22px Georgia, serif' });
    });
    ctx.restore();
  }

  function drawNotePanel(ctx) {
    var c = CARD.note;
    drawCard(ctx, c, 'Torn Note', 'found in the desk drawer, in her hand');
    ctx.save();
    ctx.translate(c.x + c.w / 2, c.y + 292);
    ctx.rotate(-0.012);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-196, -168, 400, 352);
    var paper = ctx.createLinearGradient(0, -176, 0, 176);
    paper.addColorStop(0, '#efe3c0');
    paper.addColorStop(1, '#ddcb9c');
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.moveTo(-200, -176);
    ctx.lineTo(150, -176);
    ctx.lineTo(200, -120);
    ctx.lineTo(196, 176);
    ctx.lineTo(-200, 176);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,40,0.35)';
    for (var y = -128; y < 160; y += 34) {
      ctx.beginPath(); ctx.moveTo(-178, y); ctx.lineTo(178, y); ctx.stroke();
    }
    ctx.fillStyle = '#3d2f1a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    var lines = [
      ['If you are reading this, the', 22],
      ['door has shut on you too.', 22],
      ['', 10],
      ['The keypad remembers the', 22],
      ['hour I left. The clock has', 22],
      ['shown it ever since.', 22],
      ['', 10],
      ['The shelves remember in', 22],
      ['threes — count only the', 22],
      ['gilded spines, top to bottom.', 22],
      ['', 10],
      ['And mind the painting.', 22],
      ['It watches back. — M.', 22]
    ];
    var ly = -146;
    lines.forEach(function (line) {
      ctx.font = 'italic ' + line[1] + 'px Georgia, serif';
      ctx.fillText(line[0], -168, ly);
      ly += line[1] + 9;
    });
    ctx.restore();
  }

  function drawBooksPanel(ctx) {
    var c = CARD.books;
    drawCard(ctx, c, 'The Three Shelves', 'count only the gilded spines — top shelf first');
    var numerals = ['I', 'II', 'III'];
    for (var shelf = 0; shelf < 3; shelf++) {
      var shelfY = c.y + 104 + shelf * 132;
      var baseY = shelfY + 100;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(c.x + 56, shelfY - 6, c.w - 112, 112);
      var books = NA.shelfBooks(shelf);
      var totalW = books.reduce(function (a, b) { return a + b.w; }, 0);
      var unit = (c.w - 170) / totalW;
      var x = c.x + 96;
      books.forEach(function (book) {
        var w = book.w * unit;
        NA.drawBookSpine(ctx, x, baseY - 96 * book.h, w - 2, 96 * book.h, book);
        x += w;
      });
      ctx.fillStyle = '#4a3421';
      ctx.fillRect(c.x + 48, baseY, c.w - 96, 11);
      ctx.fillStyle = 'rgba(255,220,160,0.14)';
      ctx.fillRect(c.x + 48, baseY, c.w - 96, 2.4);
      ctx.fillStyle = '#c9a227';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(numerals[shelf], c.x + 72, shelfY + 48);
    }
    ctx.fillStyle = 'rgba(236,223,186,0.68)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('three counts, three dial numbers — in shelf order', c.x + c.w / 2, c.y + c.h - 24);
  }

  function drawPaintingPanel(ctx, t) {
    var c = CARD.painting;
    drawCard(ctx, c, 'Under Ultraviolet', 'the torch finds what daylight was never shown');
    var ix = c.x + 40, iy = c.y + 96, iw = c.w - 80, ih = c.h - 150;
    NA.drawPaintingCanvas(ctx, ix, iy, iw, ih, t);
    ctx.fillStyle = 'rgba(58,28,110,0.52)';
    ctx.fillRect(ix, iy, iw, ih);
    /* UV cone from the corner */
    var cone = ctx.createRadialGradient(ix + iw - 30, iy + ih - 8, 6, ix + iw - 30, iy + ih - 8, iw * 0.85);
    cone.addColorStop(0, 'rgba(190,140,255,0.4)');
    cone.addColorStop(1, 'rgba(190,140,255,0)');
    ctx.fillStyle = cone;
    ctx.fillRect(ix, iy, iw, ih);
    /* the invisible ink, glowing */
    ctx.save();
    ctx.shadowColor = 'rgba(170,255,220,0.95)';
    ctx.shadowBlur = 17;
    ctx.fillStyle = '#c8ffe2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic bold 58px Georgia, serif';
    ctx.fillText('11 : 47', ix + iw / 2 + 74, iy + ih * 0.3);
    ctx.font = 'italic 27px Georgia, serif';
    ctx.fillText('she left by sea —', ix + iw / 2 + 40, iy + ih * 0.52);
    ctx.fillText('look behind me', ix + iw / 2 + 40, iy + ih * 0.64);
    /* a glowing arrow toward the frame's edge */
    ctx.strokeStyle = '#c8ffe2';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ix + iw * 0.62, iy + ih * 0.8);
    ctx.quadraticCurveTo(ix + iw * 0.8, iy + ih * 0.86, ix + iw * 0.93, iy + ih * 0.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ix + iw * 0.93, iy + ih * 0.8);
    ctx.lineTo(ix + iw * 0.88, iy + ih * 0.74);
    ctx.moveTo(ix + iw * 0.93, iy + ih * 0.8);
    ctx.lineTo(ix + iw * 0.875, iy + ih * 0.855);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(190,140,255,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(ix, iy, iw, ih);
    ctx.fillStyle = 'rgba(220,200,255,0.85)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('close this, and slide the painting aside', c.x + c.w / 2, c.y + c.h - 26);
  }

  function drawClockPanel(ctx) {
    var c = CARD.clock;
    drawCard(ctx, c, 'The Stopped Clock', 'its pendulum has not moved in years');
    var cx = c.x + c.w / 2, cy = c.y + 262, fr = 138;
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(cx, cy, fr + 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ece0c2';
    ctx.beginPath(); ctx.arc(cx, cy, fr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, fr - 26, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2c2416';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    numerals.forEach(function (num, i) {
      var a = -Math.PI / 2 + i * Math.PI / 6;
      ctx.font = 'bold 25px Georgia, serif';
      ctx.fillText(num, cx + Math.cos(a) * (fr - 42), cy + Math.sin(a) * (fr - 42));
    });
    for (var m = 0; m < 60; m++) {
      var ma = -Math.PI / 2 + (m / 60) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(44,36,22,0.55)';
      ctx.lineWidth = m % 5 ? 1.2 : 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ma) * (fr - 8), cy + Math.sin(ma) * (fr - 8));
      ctx.lineTo(cx + Math.cos(ma) * (fr - (m % 5 ? 14 : 19)), cy + Math.sin(ma) * (fr - (m % 5 ? 14 : 19)));
      ctx.stroke();
    }
    var minuteA = -Math.PI / 2 + (NA.SECRETS.clockMinute / 60) * Math.PI * 2;
    var hourA = -Math.PI / 2 + (((NA.SECRETS.clockHour % 12) + NA.SECRETS.clockMinute / 60) / 12) * Math.PI * 2;
    ctx.strokeStyle = '#1c160c';
    ctx.lineCap = 'round';
    ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 72, cy + Math.sin(hourA) * 72); ctx.stroke();
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minuteA) * 104, cy + Math.sin(minuteA) * 104); ctx.stroke();
    ctx.fillStyle = '#8c3232';
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(236,223,186,0.8)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('eleven forty-seven. always eleven forty-seven.', cx, c.y + c.h - 34);
  }

  NA.drawPanel = function (ctx, t) {
    var s = NA.state;
    if (!s.panel) return;
    if (s.panel === 'keypad') drawKeypadPanel(ctx);
    else if (s.panel === 'dial') drawDialPanel(ctx);
    else if (s.panel === 'note') drawNotePanel(ctx);
    else if (s.panel === 'books') drawBooksPanel(ctx);
    else if (s.panel === 'painting') drawPaintingPanel(ctx, t);
    else if (s.panel === 'clock') drawClockPanel(ctx);
  };
})();
