/* room-art.js — paints the whole archive room on canvas: wallpaper, shelves,
   the stopped clock, the lighthouse painting, the chained door. Also owns the
   hotspot geometry so clicks and hover outlines agree with the drawing. */
(function () {
  'use strict';
  var NA = (window.NA = window.NA || {});

  NA.W = 1280;
  NA.H = 720;
  NA.SCENE_BOTTOM = 600;   /* message line 600-632, inventory 632-720 */

  var R = {
    bookshelf: { x: 36, y: 104, w: 252, h: 448 },
    painting:  { x: 392, y: 100, w: 216, h: 172 },
    safe:      { x: 408, y: 112, w: 184, h: 148 },
    desk:      { x: 332, y: 398, w: 312, h: 162 },
    drawer:    { x: 452, y: 432, w: 172, h: 56 },
    lamp:      { x: 356, y: 296, w: 76, h: 104 },
    clock:     { x: 650, y: 88, w: 98, h: 316 },
    window:    { x: 784, y: 80, w: 142, h: 270 },
    plant:     { x: 880, y: 428, w: 66, h: 152 },
    door:      { x: 958, y: 72, w: 198, h: 508 },
    padlock:   { x: 1030, y: 298, w: 56, h: 72 },
    keypad:    { x: 1168, y: 248, w: 78, h: 134 },
    rug:       { x: 424, y: 524, w: 452, h: 76 },
    cat:       { x: 118, y: 58, w: 64, h: 46 }
  };
  NA.RECTS = R;

  /* Hit-test order: small things before the furniture they sit on. */
  NA.HOTSPOTS = [
    { id: 'padlock', rect: R.padlock, label: 'Chain & padlock' },
    { id: 'keypad', rect: R.keypad, label: 'Keypad lock' },
    { id: 'drawer', rect: R.drawer, label: 'Desk drawer' },
    { id: 'lamp', rect: R.lamp, label: 'Desk lamp' },
    { id: 'safe', rect: R.safe, label: 'Dial safe' },
    { id: 'painting', rect: R.painting, label: 'Lighthouse painting' },
    { id: 'cat', rect: R.cat, label: 'Brass cat' },
    { id: 'bookshelf', rect: R.bookshelf, label: 'Bookshelves' },
    { id: 'clock', rect: R.clock, label: 'Stopped clock' },
    { id: 'window', rect: R.window, label: 'Rainy window' },
    { id: 'plant', rect: R.plant, label: 'Filing fern' },
    { id: 'rug', rect: R.rug, label: 'Crooked rug' },
    { id: 'door', rect: R.door, label: 'Archive door' }
  ];

  NA.hotspotAt = function (x, y) {
    var s = NA.state;
    for (var i = 0; i < NA.HOTSPOTS.length; i++) {
      var h = NA.HOTSPOTS[i];
      if (h.id === 'safe' && !s.paintingMoved) continue;
      if (h.id === 'painting' && s.paintingMoved) continue;
      var r = h.rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
    }
    return null;
  };

  /* ---- deterministic little random, so the shelves never reshuffle ---- */
  function seeded(seed) {
    var n = seed >>> 0;
    return function () {
      n = (n * 1664525 + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  NA.seeded = seeded;

  /* The three shelves. Gilded spines are the dial combination: 7, 3, 11. */
  var SHELF_TOTALS = [17, 15, 18];
  var SPINE_COLORS = ['#6e2b2b', '#274156', '#2e4a34', '#5c4326', '#3d2c50', '#71563a', '#503030', '#24424a'];
  NA.shelfBooks = function (shelf) {
    var rand = seeded(9000 + shelf * 131);
    var total = SHELF_TOTALS[shelf];
    var gildedAt = {};
    var need = NA.SECRETS.dialCombo[shelf];
    while (Object.keys(gildedAt).length < need) gildedAt[Math.floor(rand() * total)] = true;
    var books = [];
    for (var i = 0; i < total; i++) {
      books.push({
        w: 0.75 + rand() * 0.6,
        h: 0.82 + rand() * 0.18,
        color: SPINE_COLORS[Math.floor(rand() * SPINE_COLORS.length)],
        gilded: !!gildedAt[i],
        lean: rand() < 0.08 ? (rand() - 0.5) * 0.16 : 0
      });
    }
    return books;
  };

  function rr(ctx, x, y, w, h, rad) {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  NA.roundRect = rr;

  function drawWallAndFloor(ctx, t) {
    var wall = ctx.createLinearGradient(0, 0, 0, 520);
    wall.addColorStop(0, '#26383a');
    wall.addColorStop(0.6, '#1e2e30');
    wall.addColorStop(1, '#182527');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, NA.W, 516);
    /* faded damask diamonds */
    ctx.save();
    ctx.strokeStyle = 'rgba(201,178,110,0.07)';
    ctx.lineWidth = 1;
    for (var x = -40; x < NA.W + 40; x += 56) {
      for (var y = 8; y < 500; y += 56) {
        ctx.beginPath();
        ctx.moveTo(x + ((y / 56) % 2) * 28, y);
        ctx.lineTo(x + 14 + ((y / 56) % 2) * 28, y + 18);
        ctx.lineTo(x + ((y / 56) % 2) * 28, y + 36);
        ctx.lineTo(x - 14 + ((y / 56) % 2) * 28, y + 18);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();
    /* wainscot + skirting */
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(0, 452, NA.W, 64);
    ctx.fillStyle = 'rgba(255,220,160,0.08)';
    ctx.fillRect(0, 452, NA.W, 3);
    for (var px = 18; px < NA.W; px += 118) {
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.strokeRect(px, 464, 92, 42);
      ctx.strokeStyle = 'rgba(255,220,160,0.06)';
      ctx.strokeRect(px + 3, 467, 86, 36);
    }
    /* floorboards in shallow perspective */
    var floor = ctx.createLinearGradient(0, 516, 0, NA.SCENE_BOTTOM);
    floor.addColorStop(0, '#3a2a1c');
    floor.addColorStop(1, '#241a10');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 516, NA.W, NA.SCENE_BOTTOM - 516);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1.4;
    for (var i = -8; i <= 24; i++) {
      ctx.beginPath();
      ctx.moveTo(640 + i * 56, 516);
      ctx.lineTo(640 + i * 104, NA.SCENE_BOTTOM);
      ctx.stroke();
    }
    [534, 556, 580].forEach(function (fy) {
      ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(NA.W, fy); ctx.stroke();
    });
    /* ceiling shadow */
    var ceil = ctx.createLinearGradient(0, 0, 0, 70);
    ceil.addColorStop(0, 'rgba(0,0,0,0.55)');
    ceil.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ceil;
    ctx.fillRect(0, 0, NA.W, 70);
  }

  function drawBookSpine(ctx, x, y, w, h, book) {
    ctx.save();
    ctx.translate(x + w / 2, y + h);
    ctx.rotate(book.lean || 0);
    ctx.fillStyle = book.color;
    ctx.fillRect(-w / 2, -h, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(-w / 2, -h, 2, h);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(w / 2 - 2, -h, 2, h);
    if (book.gilded) {
      ctx.fillStyle = '#d9b64a';
      ctx.fillRect(-w / 2 + 1, -h + 7, w - 2, 3.4);
      ctx.fillRect(-w / 2 + 1, -16, w - 2, 3.4);
      ctx.beginPath();
      ctx.arc(0, -h / 2, Math.min(4.2, w / 3.4), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(230,220,190,0.35)';
      ctx.fillRect(-w / 2 + 2, -h + 9, w - 4, 2);
    }
    ctx.restore();
  }
  NA.drawBookSpine = drawBookSpine;

  function drawBookshelf(ctx) {
    var r = R.bookshelf;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(r.x + 8, r.y + 10, r.w, r.h);
    ctx.fillStyle = '#33241a';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#241811';
    ctx.fillRect(r.x + 10, r.y + 12, r.w - 20, r.h - 24);
    ctx.fillStyle = '#4a3421';
    ctx.fillRect(r.x - 4, r.y - 8, r.w + 8, 14);
    ctx.fillRect(r.x - 4, r.y + r.h - 6, r.w + 8, 12);
    for (var shelf = 0; shelf < 3; shelf++) {
      var shelfY = r.y + 34 + shelf * 142;
      var baseY = shelfY + 108;
      var books = NA.shelfBooks(shelf);
      var totalW = books.reduce(function (a, b) { return a + b.w; }, 0);
      var unit = (r.w - 44) / totalW;
      var x = r.x + 22;
      books.forEach(function (book) {
        var w = book.w * unit;
        drawBookSpine(ctx, x, baseY - 104 * book.h, w - 1.4, 104 * book.h, book);
        x += w;
      });
      ctx.fillStyle = '#4a3421';
      ctx.fillRect(r.x + 8, baseY, r.w - 16, 9);
      ctx.fillStyle = 'rgba(255,220,160,0.12)';
      ctx.fillRect(r.x + 8, baseY, r.w - 16, 2);
    }
    /* a leaning stack + reading glasses on the bottom shelf */
    ctx.fillStyle = '#5c4326';
    ctx.fillRect(r.x + 30, r.y + r.h - 40, 74, 12);
    ctx.fillStyle = '#274156';
    ctx.fillRect(r.x + 36, r.y + r.h - 52, 64, 12);
  }

  function drawBrassCat(ctx, t) {
    var r = R.cat;
    var cx = r.x + r.w / 2, cy = r.y + r.h;
    ctx.save();
    ctx.fillStyle = '#8a6a2f';
    ctx.beginPath(); ctx.ellipse(cx, cy - 13, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 33, 11, 0, Math.PI * 2); ctx.fill();
    [[-9, -42], [9, -42]].forEach(function (e) {
      ctx.beginPath();
      ctx.moveTo(cx + e[0] - 5, cy - 38);
      ctx.lineTo(cx + e[0], cy + e[1] - 6);
      ctx.lineTo(cx + e[0] + 5, cy - 38);
      ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 15, cy - 6);
    ctx.quadraticCurveTo(cx + 30, cy - 10, cx + 27, cy - 30);
    ctx.stroke();
    /* eyes that catch the lamp */
    var glint = 0.55 + 0.45 * Math.sin(t / 900);
    ctx.fillStyle = 'rgba(140,255,190,' + glint.toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(cx - 4, cy - 34, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 4, cy - 34, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawPaintingCanvas(ctx, x, y, w, h, t) {
    var sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#101c2e');
    sky.addColorStop(0.55, '#274156');
    sky.addColorStop(0.56, '#16303c');
    sky.addColorStop(1, '#0d2129');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    /* moon */
    ctx.fillStyle = '#e8e2c8';
    ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,226,200,0.16)';
    ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.2, 24, 0, Math.PI * 2); ctx.fill();
    /* stars */
    var rand = seeded(4242);
    ctx.fillStyle = 'rgba(255,255,240,0.8)';
    for (var i = 0; i < 40; i++) ctx.fillRect(x + rand() * w, y + rand() * h * 0.5, 1.6, 1.6);
    /* sea sparkle */
    ctx.strokeStyle = 'rgba(190,220,230,0.35)';
    for (var j = 0; j < 16; j++) {
      var sy = y + h * (0.6 + rand() * 0.36);
      var sx = x + rand() * w * 0.9;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 8 + rand() * 18, sy); ctx.stroke();
    }
    /* rocks + lighthouse */
    ctx.fillStyle = '#131a20';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h);
    ctx.lineTo(x + w * 0.2, y + h * 0.66);
    ctx.lineTo(x + w * 0.42, y + h * 0.74);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.closePath(); ctx.fill();
    var lx = x + w * 0.27, lw = w * 0.11, top = y + h * 0.16, bot = y + h * 0.72;
    for (var band = 0; band < 5; band++) {
      ctx.fillStyle = band % 2 ? '#c8bfa8' : '#8c3232';
      var by = top + (bot - top) * band / 5;
      ctx.beginPath();
      ctx.moveTo(lx - lw / 2 + band * 1.1, by);
      ctx.lineTo(lx + lw / 2 - band * 1.1, by);
      ctx.lineTo(lx + lw / 2 - (band + 1) * 1.1, by + (bot - top) / 5);
      ctx.lineTo(lx - lw / 2 + (band + 1) * 1.1, by + (bot - top) / 5);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(lx - lw * 0.62, top - 12, lw * 1.24, 12);
    ctx.beginPath();
    ctx.moveTo(lx - lw * 0.7, top - 12);
    ctx.lineTo(lx, top - 26);
    ctx.lineTo(lx + lw * 0.7, top - 12);
    ctx.closePath(); ctx.fill();
    /* the beam, sweeping very slowly */
    var beamA = -0.32 + Math.sin(t / 2600) * 0.1;
    ctx.save();
    ctx.translate(lx, top - 6);
    ctx.rotate(beamA);
    var beam = ctx.createLinearGradient(0, 0, w * 0.75, 0);
    beam.addColorStop(0, 'rgba(255,240,180,0.5)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.78, -h * 0.13);
    ctx.lineTo(w * 0.78, h * 0.13);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx, top - 6, 5, 0, Math.PI * 2); ctx.fill();
  }
  NA.drawPaintingCanvas = drawPaintingCanvas;

  function drawPaintingAndSafe(ctx, t) {
    var s = NA.state;
    var r = R.painting;
    if (s.paintingMoved) {
      drawSafe(ctx, t);
      /* the painting, slid aside and tilted, still on its rail */
      ctx.save();
      ctx.translate(r.x - 200, r.y + 6);
      ctx.rotate(-0.035);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(7, 9, r.w, r.h);
      ctx.fillStyle = '#6a5226';
      ctx.fillRect(0, 0, r.w, r.h);
      ctx.fillStyle = '#8a6a2f';
      ctx.fillRect(5, 5, r.w - 10, r.h - 10);
      drawPaintingCanvas(ctx, 13, 13, r.w - 26, r.h - 26, t);
      ctx.restore();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r.x - 212, r.y - 8); ctx.lineTo(r.x + r.w + 8, r.y - 8); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(r.x + 7, r.y + 9, r.w, r.h);
      ctx.fillStyle = '#6a5226';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = '#8a6a2f';
      ctx.fillRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
      drawPaintingCanvas(ctx, r.x + 13, r.y + 13, r.w - 26, r.h - 26, t);
      /* brass plaque */
      ctx.fillStyle = '#c9a227';
      rr(ctx, r.x + r.w / 2 - 44, r.y + r.h - 4, 88, 15, 3); ctx.fill();
      ctx.fillStyle = '#3a2c08';
      ctx.font = 'italic 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('“she left by sea”', r.x + r.w / 2, r.y + r.h + 7);
    }
  }

  function drawSafe(ctx, t) {
    var s = NA.state;
    var r = R.safe;
    ctx.fillStyle = '#10151a';
    ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
    var steel = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    steel.addColorStop(0, '#3d4750');
    steel.addColorStop(0.5, '#2a323a');
    steel.addColorStop(1, '#1d242c');
    ctx.fillStyle = steel;
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,235,0.18)';
    ctx.lineWidth = 1.6;
    rr(ctx, r.x + 7, r.y + 7, r.w - 14, r.h - 14, 6); ctx.stroke();
    /* rivets */
    ctx.fillStyle = '#57636e';
    [[14, 14], [r.w - 14, 14], [14, r.h - 14], [r.w - 14, r.h - 14]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(r.x + p[0], r.y + p[1], 3.4, 0, Math.PI * 2); ctx.fill();
    });
    if (s.safeOpen) {
      ctx.fillStyle = '#05080b';
      rr(ctx, r.x + 16, r.y + 16, r.w - 32, r.h - 32, 5); ctx.fill();
      if (!NA.hasItem('ironKey')) {
        /* the iron key, glinting inside */
        ctx.save();
        ctx.translate(r.x + r.w / 2, r.y + r.h / 2 + 8);
        ctx.rotate(-0.5);
        ctx.strokeStyle = '#c7d2da';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(-26, 0, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(38, 0); ctx.stroke();
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(28, 12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(38, 0); ctx.lineTo(38, 16); ctx.stroke();
        ctx.restore();
        var glint = 0.4 + 0.6 * Math.abs(Math.sin(t / 620));
        ctx.fillStyle = 'rgba(255,240,190,' + glint.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(r.x + r.w / 2 + 30, r.y + r.h / 2 - 8, 3, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(200,215,225,0.5)';
        ctx.font = 'italic 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty, but for dust', r.x + r.w / 2, r.y + r.h / 2 + 4);
      }
      /* swung door edge */
      ctx.fillStyle = '#242d35';
      ctx.fillRect(r.x + r.w - 20, r.y + 10, 14, r.h - 20);
      return;
    }
    /* the rotary dial */
    var cx = r.x + 62, cy = r.y + r.h / 2, rad = 44;
    ctx.fillStyle = '#151b21';
    ctx.beginPath(); ctx.arc(cx, cy, rad + 7, 0, Math.PI * 2); ctx.fill();
    var dialGrad = ctx.createRadialGradient(cx - 12, cy - 14, 6, cx, cy, rad);
    dialGrad.addColorStop(0, '#5a6672');
    dialGrad.addColorStop(1, '#2c353e');
    ctx.fillStyle = dialGrad;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dfe7ec';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var n = 0; n < 40; n += 5) {
      var a = -Math.PI / 2 + (n / 40) * Math.PI * 2;
      ctx.fillText(String(n), cx + Math.cos(a) * (rad - 11), cy + Math.sin(a) * (rad - 11));
    }
    ctx.strokeStyle = 'rgba(223,231,236,0.55)';
    for (var k = 0; k < 40; k++) {
      var ta = -Math.PI / 2 + (k / 40) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ta) * (rad - 3), cy + Math.sin(ta) * (rad - 3));
      ctx.lineTo(cx + Math.cos(ta) * rad, cy + Math.sin(ta) * rad);
      ctx.stroke();
    }
    /* marker at top + hub */
    ctx.fillStyle = '#d9b64a';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - rad - 12);
    ctx.lineTo(cx + 6, cy - rad - 12);
    ctx.lineTo(cx, cy - rad - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a2129';
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7c8a96';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx - 8, cy); ctx.lineTo(cx + 8, cy); ctx.stroke();
    /* handle wheel */
    var hx = r.x + 140, hy = cy;
    ctx.strokeStyle = '#6b7885';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(hx, hy, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (var sp = 0; sp < 3; sp++) {
      var sa = sp * Math.PI * 2 / 3 + 0.5;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(sa) * 24, hy + Math.sin(sa) * 24);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(223,231,236,0.75)';
    ctx.font = '10px Georgia, serif';
    ctx.fillText('EST. 1911', r.x + r.w / 2, r.y + 22);
  }

  function drawDesk(ctx, t) {
    var s = NA.state;
    var r = R.desk;
    /* shadow + body */
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(r.x + 8, r.y + 46, r.w, r.h - 30);
    ctx.fillStyle = '#3a281a';
    ctx.fillRect(r.x + 14, r.y + 34, r.w - 28, r.h - 34);
    /* pedestal drawers, left */
    for (var i = 0; i < 3; i++) {
      var dy = r.y + 48 + i * 38;
      ctx.fillStyle = '#45301f';
      ctx.fillRect(r.x + 26, dy, 96, 32);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.strokeRect(r.x + 26, dy, 96, 32);
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.arc(r.x + 74, dy + 16, 4, 0, Math.PI * 2); ctx.fill();
    }
    /* the locked drawer, right */
    var d = R.drawer;
    if (s.drawerOpen) {
      ctx.fillStyle = '#17100a';
      ctx.fillRect(d.x, d.y, d.w, d.h);
      /* drawer box slid toward the viewer */
      ctx.fillStyle = '#54391f';
      ctx.fillRect(d.x - 4, d.y + d.h - 6, d.w + 8, 26);
      ctx.fillStyle = '#6b4a29';
      ctx.fillRect(d.x - 4, d.y + d.h - 6, d.w + 8, 7);
      ctx.fillStyle = '#2c1e10';
      ctx.fillRect(d.x + 8, d.y + d.h + 2, d.w - 16, 12);
      if (!NA.hasItem('uvTorch')) {
        ctx.fillStyle = '#7a4fd0';
        rr(ctx, d.x + 34, d.y + d.h - 1, 44, 11, 5); ctx.fill();
        ctx.fillStyle = '#e6dcff';
        ctx.beginPath(); ctx.arc(d.x + 78, d.y + d.h + 4, 5, 0, Math.PI * 2); ctx.fill();
      }
      if (!NA.hasItem('note')) {
        ctx.save();
        ctx.translate(d.x + 118, d.y + d.h + 5);
        ctx.rotate(0.16);
        ctx.fillStyle = '#e3d5ae';
        ctx.fillRect(-22, -8, 44, 17);
        ctx.strokeStyle = 'rgba(90,70,40,0.7)';
        for (var ln = 0; ln < 3; ln++) {
          ctx.beginPath(); ctx.moveTo(-17, -3 + ln * 5); ctx.lineTo(15, -3 + ln * 5); ctx.stroke();
        }
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#4d3520';
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(d.x + 5, d.y + 5, d.w - 10, d.h - 10);
      /* keyhole + pull */
      ctx.fillStyle = '#c9a227';
      rr(ctx, d.x + d.w / 2 - 26, d.y + 12, 52, 10, 5); ctx.fill();
      ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 38, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241a08';
      ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 36, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(d.x + d.w / 2 - 1.6, d.y + 36, 3.2, 7);
    }
    /* desktop */
    ctx.fillStyle = '#54391f';
    ctx.fillRect(r.x, r.y + 22, r.w, 16);
    ctx.fillStyle = 'rgba(255,220,160,0.14)';
    ctx.fillRect(r.x, r.y + 22, r.w, 3);
    /* blotter, papers, inkwell, spectacles */
    ctx.fillStyle = '#274536';
    ctx.fillRect(r.x + 118, r.y + 4, 150, 20);
    ctx.save();
    ctx.translate(r.x + 168, r.y + 12);
    ctx.rotate(-0.07);
    ctx.fillStyle = '#e8dcbc';
    ctx.fillRect(-42, -9, 84, 18);
    ctx.strokeStyle = 'rgba(90,70,40,0.55)';
    for (var p = 0; p < 3; p++) {
      ctx.beginPath(); ctx.moveTo(-36, -4 + p * 5); ctx.lineTo(30 - p * 9, -4 + p * 5); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#14181e';
    rr(ctx, r.x + 282, r.y + 2, 20, 18, 3); ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(r.x + 288, r.y - 3, 8, 6);
    ctx.strokeStyle = 'rgba(220,200,150,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(r.x + 96, r.y + 14, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(r.x + 116, r.y + 14, 9, 0, Math.PI * 2); ctx.stroke();
    /* legs */
    ctx.fillStyle = '#2c1e10';
    ctx.fillRect(r.x + 18, r.y + r.h - 12, 14, 14);
    ctx.fillRect(r.x + r.w - 32, r.y + r.h - 12, 14, 14);
    drawLamp(ctx, t);
  }

  function drawLamp(ctx, t) {
    var s = NA.state;
    var baseX = 394, baseY = 422;
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(baseX - 4, baseY - 58, baseX + 16, baseY - 84);
    ctx.stroke();
    ctx.fillStyle = '#6a5226';
    ctx.beginPath(); ctx.ellipse(baseX, baseY + 2, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    /* green banker's shade */
    ctx.save();
    ctx.translate(baseX + 22, baseY - 92);
    ctx.rotate(0.22);
    var shade = ctx.createLinearGradient(0, -20, 0, 16);
    shade.addColorStop(0, s.lampOn ? '#2e7d5b' : '#1d4a37');
    shade.addColorStop(1, s.lampOn ? '#1d5c40' : '#143528');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 21, 0, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = s.lampOn ? '#ffe9a8' : '#3a4a42';
    ctx.beginPath(); ctx.ellipse(0, 1, 40, 7, 0, 0, Math.PI); ctx.fill();
    ctx.restore();
    if (s.lampOn) {
      var flicker = 0.92 + 0.08 * Math.sin(t / 130) * Math.sin(t / 47);
      var glow = ctx.createRadialGradient(baseX + 26, baseY - 84, 8, baseX + 26, baseY - 84, 270);
      glow.addColorStop(0, 'rgba(255,214,140,' + (0.34 * flicker).toFixed(3) + ')');
      glow.addColorStop(0.55, 'rgba(255,196,110,' + (0.13 * flicker).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(255,196,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(baseX - 250, baseY - 360, 560, 430);
    }
  }

  function drawClock(ctx) {
    var r = R.clock;
    var cx = r.x + r.w / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(r.x + 6, r.y + 8, r.w, r.h);
    ctx.fillStyle = '#33241a';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,160,0.12)';
    rr(ctx, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 8); ctx.stroke();
    /* face */
    var fy = r.y + 62, fr = 40;
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(cx, fy, fr + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ece0c2';
    ctx.beginPath(); ctx.arc(cx, fy, fr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2416';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    numerals.forEach(function (num, i) {
      var a = -Math.PI / 2 + i * Math.PI / 6;
      ctx.fillText(num, cx + Math.cos(a) * (fr - 11), fy + Math.sin(a) * (fr - 11));
    });
    /* hands stopped at 11:47 — the clue in plain sight */
    var minuteA = -Math.PI / 2 + (NA.SECRETS.clockMinute / 60) * Math.PI * 2;
    var hourA = -Math.PI / 2 + (((NA.SECRETS.clockHour % 12) + NA.SECRETS.clockMinute / 60) / 12) * Math.PI * 2;
    ctx.strokeStyle = '#1c160c';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, fy); ctx.lineTo(cx + Math.cos(hourA) * 21, fy + Math.sin(hourA) * 21); ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(cx, fy); ctx.lineTo(cx + Math.cos(minuteA) * 31, fy + Math.sin(minuteA) * 31); ctx.stroke();
    ctx.fillStyle = '#8c3232';
    ctx.beginPath(); ctx.arc(cx, fy, 3.6, 0, Math.PI * 2); ctx.fill();
    /* glass case + still pendulum */
    ctx.fillStyle = 'rgba(160,200,215,0.07)';
    rr(ctx, r.x + 14, r.y + 122, r.w - 28, r.h - 148, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,230,0.16)';
    rr(ctx, r.x + 14, r.y + 122, r.w - 28, r.h - 148, 6); ctx.stroke();
    ctx.strokeStyle = '#8a6a2f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, r.y + 128); ctx.lineTo(cx, r.y + 246); ctx.stroke();
    var bob = ctx.createRadialGradient(cx - 5, r.y + 256, 3, cx, r.y + 262, 19);
    bob.addColorStop(0, '#e8c95e');
    bob.addColorStop(1, '#8a6a2f');
    ctx.fillStyle = bob;
    ctx.beginPath(); ctx.arc(cx, r.y + 262, 18, 0, Math.PI * 2); ctx.fill();
    /* weights */
    ctx.fillStyle = '#6a5226';
    rr(ctx, r.x + 22, r.y + 170, 11, 52, 5); ctx.fill();
    rr(ctx, r.x + r.w - 33, r.y + 196, 11, 52, 5); ctx.fill();
  }

  function drawWindow(ctx, t) {
    var r = R.window;
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
    var night = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
    night.addColorStop(0, '#0d1626');
    night.addColorStop(1, '#1c2c3e');
    ctx.fillStyle = night;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    /* moon + rooftops */
    ctx.fillStyle = '#e8e2c8';
    ctx.beginPath(); ctx.arc(r.x + 102, r.y + 44, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(232,226,200,0.14)';
    ctx.beginPath(); ctx.arc(r.x + 102, r.y + 44, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1018';
    ctx.beginPath();
    ctx.moveTo(r.x, r.y + r.h);
    ctx.lineTo(r.x, r.y + 196);
    ctx.lineTo(r.x + 34, r.y + 172);
    ctx.lineTo(r.x + 62, r.y + 196);
    ctx.lineTo(r.x + 62, r.y + r.h);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r.x + 58, r.y + r.h);
    ctx.lineTo(r.x + 58, r.y + 214);
    ctx.lineTo(r.x + 98, r.y + 190);
    ctx.lineTo(r.x + r.w, r.y + 216);
    ctx.lineTo(r.x + r.w, r.y + r.h);
    ctx.closePath(); ctx.fill();
    /* one lit window across the street */
    ctx.fillStyle = 'rgba(255,205,110,0.9)';
    ctx.fillRect(r.x + 84, r.y + 222, 9, 12);
    /* rain streaks, animated */
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    ctx.strokeStyle = 'rgba(180,210,235,0.4)';
    ctx.lineWidth = 1.2;
    var rand = seeded(777);
    for (var i = 0; i < 46; i++) {
      var rx = r.x + rand() * r.w;
      var speed = 0.14 + rand() * 0.2;
      var ry = r.y + ((rand() * r.h + t * speed) % (r.h + 24)) - 12;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + 13);
      ctx.stroke();
    }
    ctx.restore();
    /* mullions */
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(r.x + r.w / 2 - 4, r.y, 8, r.h);
    ctx.fillRect(r.x, r.y + r.h / 3 - 4, r.w, 8);
    ctx.fillRect(r.x, r.y + (2 * r.h) / 3 - 4, r.w, 8);
    ctx.fillRect(r.x - 10, r.y + r.h + 6, r.w + 20, 9);
  }

  function drawPlant(ctx) {
    var r = R.plant;
    var cx = r.x + r.w / 2;
    ctx.fillStyle = '#5c3423';
    ctx.beginPath();
    ctx.moveTo(cx - 24, r.y + 92);
    ctx.lineTo(cx + 24, r.y + 92);
    ctx.lineTo(cx + 17, r.y + r.h);
    ctx.lineTo(cx - 17, r.y + r.h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#74452e';
    ctx.fillRect(cx - 27, r.y + 82, 54, 13);
    var rand = seeded(31337);
    for (var i = 0; i < 17; i++) {
      var a = -Math.PI / 2 + (rand() - 0.5) * 1.7;
      var len = 52 + rand() * 52;
      var ex = cx + Math.cos(a) * len;
      var ey = r.y + 86 + Math.sin(a) * len;
      ctx.strokeStyle = i % 3 ? '#2e5c3a' : '#3c7a4c';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(cx, r.y + 86);
      ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.5, r.y + 86 + Math.sin(a) * len * 0.75, ex, ey + 12);
      ctx.stroke();
      ctx.fillStyle = i % 3 ? '#356845' : '#47895a';
      ctx.beginPath();
      ctx.ellipse(ex, ey + 12, 8, 4, a + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawChainLink(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = '#9aa7b2';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(-1, -1.4, 7, 3.8, 0, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    ctx.restore();
  }

  function drawDoorAndLocks(ctx, t) {
    var s = NA.state;
    var r = R.door;
    /* frame */
    ctx.fillStyle = '#241811';
    ctx.fillRect(r.x - 12, r.y - 12, r.w + 24, r.h + 12);
    if (s.escaped) {
      /* open doorway: dawn light spilling in */
      var dawn = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      dawn.addColorStop(0, '#f6e3b0');
      dawn.addColorStop(0.6, '#eec98a');
      dawn.addColorStop(1, '#d9a95e');
      ctx.fillStyle = dawn;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = 'rgba(255,250,230,0.75)';
      ctx.beginPath();
      ctx.moveTo(r.x + 30, r.y + r.h);
      ctx.lineTo(r.x + 70, r.y + 120);
      ctx.lineTo(r.x + r.w - 40, r.y + 120);
      ctx.lineTo(r.x + r.w + 60, r.y + r.h);
      ctx.closePath(); ctx.fill();
      /* the door itself, swung toward the viewer */
      ctx.fillStyle = '#3d2a1a';
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - 64, r.y + 34);
      ctx.lineTo(r.x - 64, r.y + r.h - 6);
      ctx.lineTo(r.x, r.y + r.h);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.stroke();
      return;
    }
    /* door slab */
    var wood = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0);
    wood.addColorStop(0, '#4a3421');
    wood.addColorStop(0.5, '#54391f');
    wood.addColorStop(1, '#3d2a1a');
    ctx.fillStyle = wood;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.2;
    for (var gx = r.x + 18; gx < r.x + r.w; gx += 22) {
      ctx.beginPath(); ctx.moveTo(gx, r.y + 6); ctx.lineTo(gx + 3, r.y + r.h - 6); ctx.stroke();
    }
    /* raised panels */
    [[26, 30, 146, 150], [26, 214, 146, 130], [26, 378, 146, 104]].forEach(function (p) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(r.x + p[0], r.y + p[1], p[2], p[3]);
      ctx.strokeStyle = 'rgba(255,220,160,0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x + p[0] + 6, r.y + p[1] + 6, p[2] - 12, p[3] - 12);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.strokeRect(r.x + p[0], r.y + p[1], p[2], p[3]);
    });
    /* room number */
    ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('13', r.x + r.w / 2, r.y + 112);
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillStyle = 'rgba(230,210,160,0.75)';
    ctx.fillText('A R C H I V E', r.x + r.w / 2, r.y + 132);
    /* handle + keyhole plate */
    var hx = r.x + 26, hy = r.y + 300;
    ctx.fillStyle = '#8a6a2f';
    rr(ctx, hx - 9, hy - 34, 18, 84, 8); ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 34, hy + 4); ctx.stroke();
    ctx.fillStyle = '#241a08';
    ctx.beginPath(); ctx.arc(hx, hy + 30, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(hx - 2, hy + 30, 4, 9);

    if (!s.chainOff) {
      /* anchor plates + sagging chain to the padlock */
      var lock = R.padlock;
      var lcx = lock.x + lock.w / 2, lcy = lock.y + 16;
      [[r.x + 4, r.y + 196], [r.x + r.w - 4, r.y + 196]].forEach(function (a) {
        ctx.fillStyle = '#39434c';
        rr(ctx, a[0] - 11, a[1] - 15, 22, 30, 4); ctx.fill();
        ctx.fillStyle = '#7c8a96';
        ctx.beginPath(); ctx.arc(a[0], a[1], 5, 0, Math.PI * 2); ctx.fill();
      });
      var anchors = [[r.x + 4, r.y + 196], [r.x + r.w - 4, r.y + 196]];
      anchors.forEach(function (a, side) {
        var steps = 11;
        for (var i = 0; i <= steps; i++) {
          var f = i / steps;
          var x = a[0] + (lcx - a[0]) * f;
          var y = a[1] + (lcy - a[1]) * f + Math.sin(f * Math.PI) * 13;
          drawChainLink(ctx, x, y, Math.atan2(lcy - a[1], lcx - a[0]) + (i % 2 ? 0.5 : -0.1));
        }
      });
      /* padlock */
      ctx.strokeStyle = '#aeb9c2';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(lcx, lock.y + 20, 16, Math.PI, 0);
      ctx.stroke();
      var brass = ctx.createLinearGradient(lock.x, lock.y, lock.x + lock.w, lock.y + lock.h);
      brass.addColorStop(0, '#d9b64a');
      brass.addColorStop(0.55, '#a87f24');
      brass.addColorStop(1, '#7c5c16');
      ctx.fillStyle = brass;
      rr(ctx, lock.x, lock.y + 18, lock.w, lock.h - 18, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(60,44,8,0.7)';
      ctx.lineWidth = 1.6;
      rr(ctx, lock.x + 4, lock.y + 22, lock.w - 8, lock.h - 26, 6); ctx.stroke();
      ctx.fillStyle = '#2c2008';
      ctx.beginPath(); ctx.arc(lcx, lock.y + 42, 5.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(lcx - 2.6, lock.y + 42, 5.2, 13);
    } else {
      /* chain in a heap on the floorboards */
      var rand = seeded(5150);
      for (var c = 0; c < 15; c++) {
        drawChainLink(ctx, r.x + 52 + rand() * 96, r.y + r.h - 16 + rand() * 12, rand() * Math.PI);
      }
      ctx.fillStyle = '#a87f24';
      rr(ctx, r.x + 128, r.y + r.h - 26, 30, 24, 5); ctx.fill();
    }
    /* bolt indicator by the frame */
    ctx.fillStyle = s.keypadDone ? '#57d98a' : '#39434c';
    ctx.beginPath(); ctx.arc(r.x + r.w + 2, r.y + 236, 4.6, 0, Math.PI * 2); ctx.fill();
  }

  function drawKeypadUnit(ctx, t) {
    var s = NA.state;
    var r = R.keypad;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    rr(ctx, r.x + 4, r.y + 6, r.w, r.h, 9); ctx.fill();
    var body = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    body.addColorStop(0, '#39434c');
    body.addColorStop(1, '#20282f');
    ctx.fillStyle = body;
    rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,235,0.2)';
    rr(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 7); ctx.stroke();
    /* status lamp */
    var lit = s.keypadDone ? '#57d98a' : (Math.sin(t / 480) > -0.2 ? '#e04a3a' : '#7c2a20');
    ctx.fillStyle = lit;
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 15, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(r.x + r.w / 2 - 1.8, r.y + 13.2, 1.8, 0, Math.PI * 2); ctx.fill();
    /* mini display */
    ctx.fillStyle = '#0d1a14';
    rr(ctx, r.x + 10, r.y + 27, r.w - 20, 19, 3); ctx.fill();
    ctx.fillStyle = s.keypadDone ? '#57d98a' : '#7fd8a4';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(s.keypadDone ? 'OPEN' : '····', r.x + r.w / 2, r.y + 37);
    /* digit keys */
    ctx.font = 'bold 12px Georgia, serif';
    for (var row = 0; row < 4; row++) {
      for (var col = 0; col < 3; col++) {
        var kx = r.x + 10 + col * 21, ky = r.y + 54 + row * 19;
        ctx.fillStyle = '#2c353e';
        rr(ctx, kx, ky, 17, 15, 3); ctx.fill();
        ctx.fillStyle = 'rgba(223,231,236,0.85)';
        var label = row < 3 ? String(row * 3 + col + 1) : ['C', '0', '↵'][col];
        ctx.fillText(label, kx + 8.5, ky + 8);
      }
    }
  }

  function drawRug(ctx) {
    var s = NA.state;
    var r = R.rug;
    ctx.save();
    /* perspective quad */
    var quad = [
      [r.x + 46, r.y], [r.x + r.w - 46, r.y],
      [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]
    ];
    ctx.beginPath();
    quad.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.closePath();
    ctx.fillStyle = '#5c2326';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(217,182,74,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x + 34, r.y + 8, r.w - 68, r.h - 16);
    ctx.strokeStyle = 'rgba(217,182,74,0.3)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(r.x + 52, r.y + 15, r.w - 104, r.h - 30);
    /* diamond medallion */
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    ctx.strokeStyle = 'rgba(232,220,190,0.5)';
    [[150, 30], [104, 21], [58, 12]].forEach(function (d) {
      ctx.beginPath();
      ctx.moveTo(cx - d[0], cy);
      ctx.lineTo(cx, cy - d[1]);
      ctx.lineTo(cx + d[0], cy);
      ctx.lineTo(cx, cy + d[1]);
      ctx.closePath(); ctx.stroke();
    });
    var rand = seeded(2024);
    ctx.fillStyle = 'rgba(232,220,190,0.28)';
    for (var i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 60 + rand() * (r.w - 120), r.y + 10 + rand() * (r.h - 20), 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (!s.rugLifted) {
      /* the crooked corner, begging to be lifted */
      ctx.fillStyle = '#7a3034';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 88, r.y + r.h);
      ctx.lineTo(r.x + r.w, r.y + r.h);
      ctx.lineTo(r.x + r.w - 30, r.y + r.h - 30);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(217,182,74,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 88, r.y + r.h);
      ctx.lineTo(r.x + r.w - 30, r.y + r.h - 30);
      ctx.stroke();
    } else if (!NA.hasItem('brassKey')) {
      /* brass key glinting on the boards */
      var kx = r.x + r.w - 64, ky = r.y + r.h - 14;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(0.6);
      ctx.strokeStyle = '#e8c95e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-13, 0, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(20, 0); ctx.stroke();
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 9); ctx.stroke();
      ctx.restore();
    } else {
      /* rug left folded back */
      ctx.fillStyle = '#4a1c1f';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 150, r.y + r.h);
      ctx.lineTo(r.x + r.w, r.y + r.h);
      ctx.lineTo(r.x + r.w - 62, r.y + 18);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(217,182,74,0.45)';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w - 150, r.y + r.h);
      ctx.lineTo(r.x + r.w - 62, r.y + 18);
      ctx.stroke();
    }
  }

  function drawDustAndVignette(ctx, t) {
    var rand = seeded(60606);
    ctx.fillStyle = 'rgba(255,238,200,0.35)';
    for (var i = 0; i < 42; i++) {
      var dx = (rand() * NA.W + Math.sin(t / 2400 + i) * 14 + NA.W) % NA.W;
      var dy = (rand() * 560 + t * 0.006 * (0.5 + rand())) % 580;
      ctx.globalAlpha = 0.1 + rand() * 0.3;
      ctx.beginPath(); ctx.arc(dx, dy, 1 + rand() * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!NA.state.lampOn) {
      ctx.fillStyle = 'rgba(4,8,16,0.42)';
      ctx.fillRect(0, 0, NA.W, NA.SCENE_BOTTOM);
    }
    var vig = ctx.createRadialGradient(640, 300, 340, 640, 320, 860);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, NA.W, NA.SCENE_BOTTOM);
  }

  NA.drawRoom = function (ctx, t, hover) {
    drawWallAndFloor(ctx, t);
    drawBookshelf(ctx);
    drawBrassCat(ctx, t);
    drawPaintingAndSafe(ctx, t);
    drawClock(ctx);
    drawWindow(ctx, t);
    drawPlant(ctx);
    drawDoorAndLocks(ctx, t);
    drawKeypadUnit(ctx, t);
    drawDesk(ctx, t);
    drawRug(ctx);
    drawDustAndVignette(ctx, t);
    if (hover && !NA.state.panel && !NA.state.escaped) {
      var r = hover.rect;
      ctx.save();
      ctx.strokeStyle = 'rgba(232,201,94,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = 'bold 14px Georgia, serif';
      var label = hover.label;
      var tw = ctx.measureText(label).width + 20;
      var lx = Math.max(6, Math.min(NA.W - tw - 6, r.x + r.w / 2 - tw / 2));
      var ly = Math.max(8, r.y - 38);
      ctx.fillStyle = 'rgba(16,20,26,0.88)';
      rr(ctx, lx, ly, tw, 26, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(217,182,74,0.6)';
      ctx.lineWidth = 1;
      rr(ctx, lx, ly, tw, 26, 6); ctx.stroke();
      ctx.fillStyle = '#ecdfba';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + tw / 2, ly + 14);
      ctx.restore();
    }
  };
})();
