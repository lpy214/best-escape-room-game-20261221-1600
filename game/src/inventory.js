/* inventory.js — the archivist's pockets: the message line and the item bar
   that stay on screen all night, plus a little vector icon for each item. */
(function () {
  'use strict';
  var NA = (window.NA = window.NA || {});

  var BAR_Y = 632;
  var SLOT = 64;
  var SLOT_GAP = 12;
  var SLOTS_X = 300;

  NA.inventorySlots = function () {
    var slots = [];
    for (var i = 0; i < 5; i++) {
      slots.push({ x: SLOTS_X + i * (SLOT + SLOT_GAP), y: BAR_Y + 12, w: SLOT, h: SLOT });
    }
    return slots;
  };

  NA.inventorySlotAt = function (x, y) {
    var slots = NA.inventorySlots();
    for (var i = 0; i < slots.length; i++) {
      var r = slots[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
    }
    return -1;
  };

  function drawKeyIcon(ctx, cx, cy, metal, dark) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.65);
    ctx.strokeStyle = metal;
    ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.arc(-15, 0, 9.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(15, 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 12); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(-15, 0, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawTorchIcon(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.7);
    var body = ctx.createLinearGradient(0, -9, 0, 9);
    body.addColorStop(0, '#8f63e8');
    body.addColorStop(1, '#5b34a8');
    ctx.fillStyle = body;
    NA.roundRect(ctx, -24, -8, 38, 16, 6); ctx.fill();
    ctx.fillStyle = '#3a2470';
    NA.roundRect(ctx, 12, -10.5, 12, 21, 4); ctx.fill();
    ctx.fillStyle = '#d9c8ff';
    ctx.beginPath(); ctx.ellipse(24, 0, 4, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    /* violet glow */
    var glow = ctx.createRadialGradient(28, 0, 2, 28, 0, 26);
    glow.addColorStop(0, 'rgba(170,120,255,0.55)');
    glow.addColorStop(1, 'rgba(170,120,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(28, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('UV', -6, 3);
    ctx.restore();
  }

  function drawNoteIcon(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.1);
    ctx.fillStyle = '#e8dcbc';
    ctx.beginPath();
    ctx.moveTo(-19, -23);
    ctx.lineTo(13, -23);
    ctx.lineTo(20, -15);
    ctx.lineTo(19, 23);
    ctx.lineTo(-19, 23);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#cbbd8f';
    ctx.beginPath();
    ctx.moveTo(13, -23); ctx.lineTo(13, -15); ctx.lineTo(20, -15);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.75)';
    ctx.lineWidth = 1.8;
    for (var i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-13, -11 + i * 7.4);
      ctx.lineTo(12 - (i % 3) * 5, -11 + i * 7.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  NA.drawItemIcon = function (ctx, id, cx, cy) {
    if (id === 'brassKey') drawKeyIcon(ctx, cx, cy, '#e0b84e', '#7c5c16');
    else if (id === 'ironKey') drawKeyIcon(ctx, cx, cy, '#b9c6cf', '#39434c');
    else if (id === 'uvTorch') drawTorchIcon(ctx, cx, cy);
    else if (id === 'note') drawNoteIcon(ctx, cx, cy);
  };

  function wrapMessage(ctx, text, maxWidth) {
    var words = text.split(' ');
    var lines = [''];
    words.forEach(function (word) {
      var trial = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + word : word;
      if (ctx.measureText(trial).width > maxWidth && lines[lines.length - 1]) lines.push(word);
      else lines[lines.length - 1] = trial;
    });
    return lines.slice(0, 2);
  }

  NA.drawBottomBar = function (ctx, t) {
    var s = NA.state;
    /* message line */
    ctx.fillStyle = '#10151c';
    ctx.fillRect(0, NA.SCENE_BOTTOM, NA.W, 32);
    ctx.fillStyle = 'rgba(217,182,74,0.35)';
    ctx.fillRect(0, NA.SCENE_BOTTOM, NA.W, 1.6);
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var fresh = Date.now() - s.messageAt < 260;
    ctx.fillStyle = fresh ? '#ffe9a8' : '#ecdfba';
    var lines = wrapMessage(ctx, s.message, 1180);
    ctx.fillText(lines.join(' '), NA.W / 2, NA.SCENE_BOTTOM + 17);

    /* inventory bar */
    var bar = ctx.createLinearGradient(0, BAR_Y, 0, NA.H);
    bar.addColorStop(0, '#1a212b');
    bar.addColorStop(1, '#0e1319');
    ctx.fillStyle = bar;
    ctx.fillRect(0, BAR_Y, NA.W, NA.H - BAR_Y);
    ctx.fillStyle = 'rgba(217,182,74,0.5)';
    ctx.fillRect(0, BAR_Y, NA.W, 2);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('POCKETS', 36, BAR_Y + 34);
    ctx.fillStyle = 'rgba(236,223,186,0.62)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(s.inventory.length ? 'click an item to examine it' : 'empty — go searching', 36, BAR_Y + 57);

    var slots = NA.inventorySlots();
    slots.forEach(function (r, i) {
      var id = s.inventory[i];
      ctx.fillStyle = id ? '#232d38' : 'rgba(255,255,255,0.03)';
      NA.roundRect(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
      var selected = id && s.selectedItem === id;
      ctx.strokeStyle = selected ? '#e8c95e' : 'rgba(217,182,74,0.35)';
      ctx.lineWidth = selected ? 2.6 : 1.4;
      NA.roundRect(ctx, r.x, r.y, r.w, r.h, 9); ctx.stroke();
      if (id) {
        NA.drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 - 6);
        ctx.fillStyle = '#ecdfba';
        ctx.font = '11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(NA.ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 8);
      }
    });

    /* lock tally, right side: the three locks at a glance */
    var locks = [
      { label: 'CHAIN', done: s.chainOff },
      { label: 'KEYPAD', done: s.keypadDone },
      { label: 'SAFE', done: s.safeOpen }
    ];
    ctx.textAlign = 'center';
    locks.forEach(function (lock, i) {
      var x = 806 + i * 148;
      var y = BAR_Y + 44;
      ctx.strokeStyle = lock.done ? '#57d98a' : '#e0b84e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (lock.done) ctx.arc(x - 34, y - 8, 10, Math.PI * 1.05, Math.PI * 2.15);
      else ctx.arc(x - 34, y - 4, 10, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = lock.done ? '#2e6b47' : '#6a5226';
      NA.roundRect(ctx, x - 48, y - 4, 28, 24, 4); ctx.fill();
      ctx.fillStyle = lock.done ? '#b9f2cf' : '#ffe9a8';
      ctx.beginPath(); ctx.arc(x - 34, y + 7, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = lock.done ? '#57d98a' : '#ecdfba';
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(lock.label, x - 12, y + 2);
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillStyle = 'rgba(236,223,186,0.65)';
      ctx.fillText(lock.done ? 'open' : 'locked', x - 12, y + 19);
      ctx.textAlign = 'center';
    });
  };
})();
