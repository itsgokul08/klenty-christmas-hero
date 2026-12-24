/* Klenty homepage: Christmas layer. Adds the scenery, lights and snow that christmas.css styles.
   Load with `defer`. No dependencies. Keep the three .mp3 files in the same folder. */
(function () {
  var W = 2400;
  var BULBS = ["#ff5a6e", "#ffd05c", "#4fd39a", "#7cc8ff", "#c79bff"];
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var add = function (el, where, html) { if (el) el.insertAdjacentHTML(where, html); };

  var f = function (n) { return n.toFixed(1); };

  // rolling snow line
  function drift(H, y, amp, phase) {
    var d = "M0 " + H + "L0 " + f(y);
    for (var x = 0; x <= W; x += 40) {
      d += "L" + x + " " + f(y + Math.sin(x / 210 + phase) * amp + Math.sin(x / 83 + phase * 2) * amp * 0.3);
    }
    return d + "L" + W + " " + H + "Z";
  }

  // snow bank in front of the village picture; joins it to the pale section below
  function bank() {
    return '<svg class="xm-scene" aria-hidden="true" width="' + W + '" height="70" viewBox="0 0 ' + W + ' 70">' +
      '<path fill="#cfd0f0" d="' + drift(70, 34, 9, 1.2) + '"/><path fill="#f3f6fd" d="' + drift(70, 48, 8, 3.4) + '"/></svg>';
  }

  // string lights: one swag every 200px
  function lights() {
    var wire = "", bulbs = "", n = 0;
    for (var x = 0; x < W; x += 200) {
      wire += "M" + x + " 4Q" + (x + 100) + " 50 " + (x + 200) + " 4";
      for (var i = 0; i < 5; i++) {
        var t = (i + 0.5) / 5, bx = x + 200 * t, by = 4 + 92 * t * (1 - t);
        var c = BULBS[n++ % 5];
        bulbs += '<g class="xm-bulb"><circle cx="' + f(bx) + '" cy="' + f(by + 12) + '" r="15" fill="' + c + '" opacity=".2"/>' +
          '<rect x="' + f(bx - 2.5) + '" y="' + f(by - 1) + '" width="5" height="6" rx="1" fill="#0c2b24"/>' +
          '<path fill="' + c + '" d="M' + f(bx - 3) + " " + f(by + 5) + "h6c3.4 4.6 2 12-3 15-5-3-6.400-10.400-3-15z\"/></g>";
      }
    }
    return '<svg class="xm-lights" aria-hidden="true" width="' + W + '" height="60" viewBox="0 0 ' + W + ' 60">' +
      '<path d="' + wire + '" fill="none" stroke="#0c2b24" stroke-width="2"/>' + bulbs + "</svg>";
  }

  /* ---- snow that sits on things ----
     Drawn to the real size of what it sits on: 0,0 is the top-left corner of the card or button.
     The lower edge never rises above `lip`, and it reaches past the rounded corners, so no gap can show.
     o = { up: height above the edge, lip: least cover below it, drip: longest drip, over: overhang, r: corner radius, step } */
  function snowPath(w, o, seed) {
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var L = -o.over, Rt = w + o.over, corner = o.r + 2, p = [], x, i;
    var d = "M" + f(L) + " " + f(corner - 2) + "C" + f(L - 1) + " " + f(-o.up * 0.5) + " " + f(L + o.up * 0.5) + " " + f(-o.up * 0.75) + " " + f(o.r + o.up) + " " + f(-o.up * 0.8);
    // soft mounds along the top
    var n = Math.max(2, Math.round(w / (o.step * 5))), a = o.r + o.up, b = w - a, px = a, py = -o.up * 0.8;
    for (i = 1; i <= n; i++) {
      x = a + ((b - a) * i) / n;
      var y = i === n ? -o.up * 0.8 : -o.up * (0.65 + rnd() * 0.45), mid = (px + x) / 2;
      d += "C" + f(mid) + " " + f(py) + " " + f(mid) + " " + f(y) + " " + f(x) + " " + f(y);
      px = x; py = y;
    }
    d += "C" + f(Rt - o.up * 0.5) + " " + f(-o.up * 0.75) + " " + f(Rt + 1) + " " + f(-o.up * 0.5) + " " + f(Rt) + " " + f(corner - 2);
    // lower edge, right to left: round drips with calm stretches between them
    p.push([Rt - o.over * 0.5 - 1, corner + o.drip * 0.3]);
    x = w - o.r - 2;
    var low = false;
    while (x > o.r + o.step) {
      p.push([x, low ? o.lip + o.drip * (0.3 + rnd() * 0.7) : o.lip + rnd() * 1.2]);
      x -= o.step * (low ? 0.7 + rnd() * 0.5 : 0.6 + rnd() * 1.1);
      low = !low;
    }
    p.push([o.r + 2, o.lip]);
    p.push([L + o.over * 0.5 + 1, corner + o.drip * 0.45]);
    px = Rt; py = corner - 2;
    p.forEach(function (q, k) {
      if (!k) d += "Q" + f(Rt) + " " + f(q[1]) + " " + f(q[0]) + " " + f(q[1]);
      else { var c = (px + q[0]) / 2; d += "C" + f(c) + " " + f(py) + " " + f(c) + " " + f(q[1]) + " " + f(q[0]) + " " + f(q[1]); }
      px = q[0]; py = q[1];
    });
    return d + "Q" + f(L) + " " + f(py) + " " + f(L) + " " + f(corner - 2) + "Z";
  }
  function snowShape(w, o, seed) {
    var d = snowPath(w, o, seed);
    return '<path class="xm-shade" transform="translate(0 ' + (o.drip > 8 ? 2.5 : 1.8) + ')" d="' + d + '"/><path class="xm-white" d="' + d + '"/>';
  }
  // on a real element: measured, and redrawn when its size changes
  function snowOn(el, cls, o, seed) {
    add(el, "beforeend", '<svg class="xm-cap ' + cls + '" aria-hidden="true"></svg>');
    var svg = el.lastElementChild, was = 0;
    var fit = function () {
      var w = el.offsetWidth;
      if (!w || w === was) return;
      was = w;
      svg.style.cssText = "left:" + -el.clientLeft + "px;top:" + -el.clientTop + "px;width:" + w + "px;height:1px";
      svg.innerHTML = snowShape(w, o, seed);
    };
    fit();
    new ResizeObserver(fit).observe(el);
  }
  // on a card inside the hero picture: x, y, w are the card's place in the 1160 x 1060 picture
  function snowOnPicture(x, y, w, seed) {
    return '<svg class="xm-cap" aria-hidden="true" viewBox="0 0 ' + w + ' 10" style="left:' + x / 11.6 + "%;top:" + y / 10.6 + "%;width:" + w / 11.6 + '%">' +
      snowShape(w, { up: 13, lip: 6, drip: 13, over: 5, r: 9, step: 22 }, seed) + "</svg>";
  }

  var HAT = '<svg class="xm-hat" aria-hidden="true" viewBox="0 0 64 52">' +
    '<path fill="#c21f3e" d="M10 38C12 18 26 5 40 7c10 1 17 9 18 20-5-5-9-7-13-6 5 6 7 11 8 17z"/>' +
    '<path fill="#9a1130" d="M45 21c-4-3-9-4-13-3 6 3 10 10 12 20h9c-1-6-3-11-8-17z"/>' +
    '<rect x="4" y="35" width="54" height="13" rx="6.500" fill="#fff" stroke="#c9cfe6" stroke-width="1.500"/>' +
    '<circle cx="57" cy="29" r="6.500" fill="#fff" stroke="#c9cfe6" stroke-width="1.500"/></svg>';

  function candy(selector, o) {
    document.querySelectorAll(selector).forEach(function (b, i) {
      b.classList.add("xm-candy");
      snowOn(b, "xm-btnCap", o, 77 + i * 31);
    });
  }

  /* ---- place everything ---- */
  var hero = $(".heroSectionWrap"), heroBg = $(".heroBgWrap"), cta = $(".ctaSection");
  if (!hero || !heroBg) return;

  add($(".k_navbar .k_logo_wrapper a"), "beforeend", HAT);
  candy(".heroSectionBtn, .ctaSectionBtn", { up: 8, lip: 3.5, drip: 8, over: 3, r: 10, step: 11 });
  candy(".k_navbar .showDemoRequest, .useCasePanelLink", { up: 5, lip: 2.5, drip: 5, over: 2, r: 10, step: 9 });

  add(hero, "afterbegin", '<div class="xm-clip">' +
    '<div class="xm-village"></div>' + bank() +
    '<canvas class="xm-snow" aria-hidden="true"></canvas><canvas class="xm-gifts" aria-hidden="true"></canvas></div>');

  var img = $(".heroSectionImg");
  if (img) {
    // the <img> stays where it is; it only paints as soon as it has loaded instead of when the browser finds time
    img.decoding = "sync";
    var frame = img.parentElement;
    frame.classList.add("xm-heroImg");
    add(frame, "afterbegin", '<span class="xm-moon"></span>');
    // snow on the Dialer, Sales Sequence and Call Coaching cards (positions follow the picture)
    add(frame, "beforeend", snowOnPicture(693, 137, 440, 11) + snowOnPicture(16, 472, 440, 23) + snowOnPicture(571, 798, 440, 47));
    var ready = function () { frame.classList.add("xm-ready"); };
    // decode() resolves once the picture can be painted, so the snow never shows without its cards
    if (img.decode) img.decode().then(ready, function () { if (img.complete && img.naturalWidth) ready(); else img.addEventListener("load", ready); }); else img.addEventListener("load", ready);
  }

  document.querySelectorAll(".featureSectionCard").forEach(function (c, i) {
    snowOn(c, "", { up: 11, lip: 5, drip: 13, over: 4, r: 12, step: 24 }, 101 + i * 17);
  });
  add($(".compareSectionBox"), "afterbegin", lights());
  if (cta) {
    add(cta, "afterbegin", '<div class="xm-clip">' +
      '<div class="xm-village"></div>' + bank() +
      '<canvas class="xm-snow" aria-hidden="true"></canvas></div>' +
      '<p class="xm-greeting">Happy holidays from all of us at Klenty</p>');
  }

  /* ---- Santa ----
     In the hero he circles the sky and drops gifts onto the snow. On scroll he flies down the page:
     beside the content on wide screens, crossing only in the gaps between sections, and lands in
     the footer village at the end of the page. `still` = reduced motion: just parked in the footer. */
  function santa(still) {
    var footer = $(".footerWrap"), nav = $(".k_navbar"), bar = $(".kai-banner");
    if (!footer) return;
    add(document.body, "beforeend", '<div class="xm-santa" aria-hidden="true"><i class="xm-fly"></i><i class="xm-park"></i></div>' +
      '<i class="xm-giftSheet" aria-hidden="true"></i><canvas class="xm-sky" aria-hidden="true"></canvas>');
    var el = $(".xm-santa"), sky = $("canvas.xm-sky"), BASE = 380, RATIO = 608 / 1878;
    var m = {}; // measurements, in page pixels

    function measure() {
      var sy = window.scrollY, vw = document.documentElement.clientWidth, vh = window.innerHeight;
      var top = function (s) { var e = $(s); return e ? e.getBoundingClientRect().top + sy : 0; };
      var bottom = function (s) { var e = $(s); return e ? e.getBoundingClientRect().bottom + sy : 0; };
      m.vw = vw; m.vh = vh;
      m.end = Math.max(1, document.documentElement.scrollHeight - vh);
      m.heroTop = top(".heroSectionWrap"); m.heroBottom = bottom(".heroSectionWrap");
      // upper lane: between the navbar and the review badge
      var navB = (bar ? bar.offsetHeight : 0) + (nav ? nav.offsetHeight : 0), gap = top(".heroSectionG2Review") - navB;
      m.topY = navB + gap / 2; m.topW = Math.max(80, Math.min(210, (gap * 0.9) / RATIO));
      // lower lane: over the village; when the picture is stacked under the text, above the picture instead
      var btn = bottom(".heroSectionBtnWrap"), imgT = top(".heroSectionImg"), imgB = bottom(".heroSectionImg");
      if (imgT < btn) {
        var low = Math.max(btn, imgB);
        m.lowY = low + (m.heroBottom - low) * 0.4;
        m.lowW = Math.max(190, Math.min(380, vw * 0.24));
      } else {
        m.lowY = imgT + (imgB - imgT) * 0.07;
        m.lowW = Math.min(190, vw * 0.36);
      }
      // the empty bands between sections
      m.cross = [[".useCaseSectionHeading", 62], [".compareSectionBox", 52], [".integrationSectionTitle", 60],
        [".testimonialSectionHeading", 60], [".xm-greeting", 46]].map(function (c) { return top(c[0]) - c[1]; });
      m.side = (vw - 1200) / 2;
      // where there is room beside the content he crosses at every second gap: fewer, longer, calmer passes
      if (m.side >= 100) m.cross = m.cross.filter(function (c, i) { return i % 2 === 0; });
      m.reach = vh * 0.5;
      m.cross.forEach(function (c, i) { if (i) m.reach = Math.min(m.reach, (c - m.cross[i - 1]) / 2); });
      m.reach = Math.max(200, m.reach);
      // landing spot: on the snow, left of the tree in the footer picture
      var fb = footer.getBoundingClientRect().bottom + sy;
      var ih = vw < 1200 ? 430 : vw / (2560 / 1097), iw = Math.max(vw, ih * (2560 / 1097));
      m.landW = Math.max(180, Math.min(460, iw * 0.26));
      m.landX = Math.max(m.landW / 2 + 6, (vw - iw) * 0.63 + iw * 0.44);
      m.ground = fb - ih * 0.055;
      m.landY = m.ground - (m.landW * RATIO) / 2;
    }

    if (still) {
      el.classList.add("xm-landed", "xm-static");
      var park = function () {
        measure();
        el.style.transform = "translate(" + (m.landX - BASE / 2) + "px," + (m.landY - (BASE * RATIO) / 2) + "px) scale(" + m.landW / BASE + ")";
      };
      park();
      new ResizeObserver(park).observe(document.body);
      return;
    }

    var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
    var ease = function (t) { t = clamp(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
    var mix = function (a, b, t) { return a + (b - a) * t; };

    /* The flight path. Every part joins the next without a step or a kink, so he never jumps. */

    // hero circuit, u = 0..1: right along the lower lane, turn off screen, back along the upper lane, turn
    var RUN = 0.43;
    function circuit(u) {
      var k, t, x, w, y;
      var end = m.vw + m.lowW * 0.62, start = -m.lowW * 0.62;
      var lowY = function (k) { return m.lowY + 12 - Math.sin(k * Math.PI) * 34; };
      if (u < RUN) { k = u / RUN; return { x: mix(start, end, k), y: lowY(k), w: m.lowW, face: 1 }; }
      if (u < 0.5) { t = ease((u - RUN) / (0.5 - RUN)); return { x: end, y: mix(lowY(1), m.topY, t), w: mix(m.lowW, m.topW, t), face: t < 0.5 ? 1 : -1 }; }
      if (u < 0.5 + RUN) { k = (u - 0.5) / RUN; return { x: mix(end, start, k), y: m.topY + Math.sin(k * Math.PI * 2) * 3, w: m.topW, face: -1 }; }
      t = ease((u - 0.5 - RUN) / (0.5 - RUN));
      return { x: start, y: mix(m.topY, lowY(0), t), w: mix(m.topW, m.lowW, t), face: t < 0.5 ? -1 : 1 };
    }

    // between the hero and the footer. `s` is the smoothed scroll; y comes back in page pixels.
    // `pin` = how firmly he is tied to the page (1 in the gaps between sections, 0 beside the content)
    function descent(s) {
      var R = m.reach, y = s + m.vh * 0.42, wide = m.side >= 100;
      var w = wide ? clamp(m.side * 0.98, 98, 210) : Math.min(170, m.vw * 0.4), big = Math.max(w, Math.min(200, m.vw * 0.42));
      var out = wide ? m.side / 2 : -w * 0.7, x = m.vw - out, face = -1, pin = 0, off = 0, grow = 0;
      m.cross.forEach(function (c, i) {
        var d = (y - c) / R, dir = i % 2 ? 1 : -1;
        x += dir * (m.vw - out * 2) * ease((d + 0.74) / 1.48);
        if (d > 0.75) face = -dir;
        if (d > -1 && d < 1) {
          off += d * R * (1 - d * d * d * d * (3 - 2 * d * d)); // hold the height of the gap while crossing
          var near = ease((1 - Math.abs(d)) * 1.8);
          pin = Math.max(pin, near); grow = Math.max(grow, near);
        }
      });
      return { x: x, y: y - off, w: mix(w, big, grow), face: face, pin: pin };
    }

    // place on screen for smoothed scroll `a`, real scroll `s` and circuit phase `u`.
    // `near` is the real scroll with its steps rounded off; once parked he is fixed to the page itself
    function place(a, near, s, u) {
      var p = descent(a), leave = ease(a / ((m.heroBottom - m.heroTop) * 0.75));
      if (leave < 1) {
        var c = circuit(u);
        p = { x: mix(c.x, p.x, leave), y: mix(c.y, p.y, leave), w: mix(c.w, p.w, leave), face: leave < 0.5 ? c.face : p.face, pin: Math.max(p.pin, 1 - leave) };
      }
      var run = Math.min(m.vh * 0.75, 640), q = clamp((a - (m.end - 30 - run)) / run, 0, 1); // down 30px before the very end
      if (q > 0) {
        var e = ease(q);
        // a glide: across first, then settling, like a landing plane
        p.x = mix(p.x, m.landX, ease(q * 1.12)); p.w = mix(p.w, m.landW, e);
        p.y = mix(p.y, m.landY, e) - Math.sin(e * Math.PI) * 26;
        p.face = 1; p.pin = Math.max(p.pin, e);
      }
      p.land = q;
      p.y -= mix(a, mix(near, s, Math.pow(q, 6)), p.pin);
      return p;
    }

    /* gifts and sparkles. Hero gifts are drawn behind the text; the rest on the full-screen canvas. */
    var sheet = new Image(), bits = [], heroCv = $(".xm-gifts"), ctxH = heroCv.getContext("2d"), ctxS = sky.getContext("2d");
    sheet.src = getComputedStyle($(".xm-giftSheet")).backgroundImage.replace(/^url\(["']?|["']?\)$/g, "");
    function fit(cv, ctx, w, h) {
      var d = Math.min(devicePixelRatio || 1, 1.5);
      if (cv.width === Math.round(w * d) && cv.height === Math.round(h * d)) return;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    // `at`: "hero" and "pile" are kept in page pixels, "air" in screen pixels so scrolling never throws them about
    function gift(x, y, o) {
      bits.push({ gift: true, img: Math.floor(Math.random() * 5), x: x, y: y, vx: o.vx, vy: o.vy, r: 0, spin: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 4),
        sway: Math.random() * 6.28, size: o.size, age: 0, life: o.life, at: o.at, ground: o.ground, hop: 2, hit: 9 });
    }
    function spark(x, y, at, burst) {
      var a = Math.random() * 6.28, v = burst ? 40 + Math.random() * 80 : 12;
      bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: burst ? -Math.abs(Math.sin(a)) * v : 10 + Math.random() * 30, size: 1 + Math.random() * 2.2,
        star: Math.random() < 0.4, sway: Math.random() * 6.28, age: 0, life: burst ? 0.4 + Math.random() * 0.3 : 0.7 + Math.random() * 0.9, at: at });
    }
    // snow kicked up where a gift lands: sprays out to both sides, then falls back
    function puff(x, y, at, size, n) {
      for (var i = 0; i < n; i++) {
        var side = i % 2 ? 1 : -1, big = i < n * 0.3;
        bits.push({ snow: true, x: x + side * size * Math.random() * 0.45, y: y - 1, vx: side * (15 + Math.random() * 75), vy: -(big ? 25 : 60) - Math.random() * 95,
          size: big ? 2.6 + Math.random() * 1.8 : 1 + Math.random() * 1.6, age: 0, life: 0.6 + Math.random() * 0.5, at: at });
      }
    }
    // only the part of the canvas that was drawn on is wiped, which keeps scrolling light
    var boxH = null, boxS = null;
    function wipe(ctx, b) { if (b) ctx.clearRect(b[0], b[1], b[2] - b[0], b[3] - b[1]); }
    function grow(b, x, y, r) {
      if (!b) return [x - r, y - r, x + r, y + r];
      b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r);
      return b;
    }
    function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
    function drop(b, dt, fresh) {
      b.hit += dt;
      if (b.rest) { b.r *= Math.exp(-dt * 12); return; }
      b.vy = Math.min(b.vy + 700 * dt, 520); // falls quickly, then steadies like something light
      b.vx *= Math.exp(-dt * 1.1);
      b.x += (b.vx + Math.sin(b.age * 4 + b.sway) * 16) * dt; b.y += b.vy * dt;
      // leaves the sack spinning, comes down upright with a gentle rock
      b.r = b.hop < 2 ? b.r * Math.exp(-dt * 9) : b.spin * Math.exp(-b.age * 3.2) + Math.sin(b.age * 5 + b.sway) * 0.24;
      if (!b.ground || b.vy <= 0 || b.y + b.size * 0.45 < b.ground) return;
      b.y = b.ground - b.size * 0.45;
      if (b.hop === 2) for (var i = 0; i < 4; i++) fresh.push([b.x, b.ground, b.at]);
      if (b.hop > 0 && b.vy > 90) fresh.push([b.x, b.ground, b.at, b.size, b.hop === 2 ? 16 : 7]);
      if (b.hop > 0 && b.vy > 90) { b.hit = 0; b.hop--; b.vy *= -0.36; b.vx *= 0.45; }
      else { b.rest = true; b.hop = 0; if (b.at !== "pile") b.life = b.age + 3.4; }
    }
    function paint(dt, s, slid) {
      wipe(ctxH, boxH); wipe(ctxS, boxS);
      boxH = boxS = null;
      var fresh = [], cell = sheet.naturalHeight;
      bits = bits.filter(function (b) {
        b.age += dt;
        if (b.age > b.life) return false;
        if (b.gift) drop(b, dt, fresh); else { if (b.snow) { b.vy += 260 * dt; b.vx *= Math.exp(-dt * 1.8); } b.x += b.vx * dt; b.y += b.vy * dt; }
        if (b.at === "air") b.y -= slid * 0.4; // carried along a little by the page
        if (b.at === "pile") b.x = clamp(b.x, b.size * 0.55, m.vw - b.size * 0.55);
        var onHero = b.at === "hero", c = onHero ? ctxH : ctxS, shift = onHero ? m.heroTop : b.at === "pile" ? s : 0, y = b.y - shift;
        if (!onHero && y > m.vh + 50) return b.at === "pile";
        var out = clamp((b.life - b.age) / 0.5, 0, 1); // 1 while alive, 0 when gone
        if (b.gift) {
          if (!cell) return true;
          if (onHero) boxH = grow(boxH, b.x, y, b.size * 2 + 60); else boxS = grow(boxS, b.x, y, b.size * 2 + 60);
          if (b.ground) { // shadow on the snow, tighter and darker as the gift comes down
            var high = clamp((b.ground - b.y) / 200, 0, 1), sw = b.size * (0.5 + high * 0.35);
            if (high < 1 && b.ground - b.y < 60 + b.size) {
              c.globalAlpha = 0.28 * (1 - high) * out; c.fillStyle = "#26235e";
              c.beginPath(); c.ellipse(b.x, b.ground - shift + 1, sw, b.size * 0.12, 0, 0, 6.283); c.fill();
            }
          }
          if (!b.rest && b.hop === 2 && b.vy > 60) { // a short gold tail while it falls
            c.fillStyle = "#ffd98a";
            for (var i = 1; i < 5; i++) { c.globalAlpha = (0.5 - i * 0.1) * out; dot(c, b.x - b.vx * i * 0.022, y - b.size * 0.3 - b.vy * i * 0.022, 2.4 - i * 0.4); }
          }
          var squash = Math.exp(-b.hit * 9) * Math.cos(b.hit * 24) * 0.26, z = b.size * Math.min(1, 0.35 + b.age * 3.5) * (b.at === "air" ? 0.5 + 0.5 * out : 1);
          c.globalAlpha = out;
          c.save();
          if (b.hop === 2) { c.translate(b.x, y); c.rotate(b.r); c.translate(0, z * 0.45); } // in the air it turns about its middle
          else { c.translate(b.x, y + z * 0.45 + (onHero && b.rest ? (1 - out) * z * 0.5 : 0)); c.rotate(b.r); c.scale(1 + squash, 1 - squash); } // on the snow it squashes from its base, then sinks in
          c.drawImage(sheet, b.img * cell, 0, cell, cell, -z / 2, -z * 0.95, z, z);
          c.restore();
        } else if (b.snow) {
          if (onHero) boxH = grow(boxH, b.x, y, 12); else boxS = grow(boxS, b.x, y, 12);
          c.fillStyle = "#a9bdf2"; c.globalAlpha = out * 0.4; dot(c, b.x, y, b.size * 1.7); // cool rim, so it shows on white snow too
          c.fillStyle = "#fff"; c.globalAlpha = out * 0.95; dot(c, b.x, y, b.size);
        } else {
          if (onHero) boxH = grow(boxH, b.x, y, 14); else boxS = grow(boxS, b.x, y, 14);
          var glow = out * (0.65 + 0.35 * Math.sin(b.age * 16 + b.sway)), q = b.size;
          c.fillStyle = "#ffcf6b"; c.globalAlpha = glow;
          if (b.star) { // four-pointed twinkle
            q *= 2.1; c.beginPath(); c.moveTo(b.x, y - q); c.quadraticCurveTo(b.x, y, b.x + q, y); c.quadraticCurveTo(b.x, y, b.x, y + q);
            c.quadraticCurveTo(b.x, y, b.x - q, y); c.quadraticCurveTo(b.x, y, b.x, y - q); c.fill();
          } else dot(c, b.x, y, q);
          c.globalAlpha = glow * 0.22; dot(c, b.x, y, b.size * 2.8);
        }
        return true;
      });
      fresh.forEach(function (q) { if (q[4]) puff(q[0], q[1], q[2], q[3], q[4]); else spark(q[0], q[1], q[2], true); });
      ctxH.globalAlpha = ctxS.globalAlpha = 1;
    }

    var phase = 0.1, clock = 0, last = 0, lastS = 0, a = 0, va = 0, b1 = 0, vb = 0, off = { x: 0, y: 0, w: 0 }, pos = null, rot = 0;
    var face = 1, want = 1, turn = 0, landed = false, flown = 0, since = 0, pour = 0, checked = 0, vx = 0, vy = 0;

    // the announcement bar opens and closes on scroll and moves the page, so keep the measurements fresh
    function refresh() {
      var hero = m.heroTop, ground = m.ground, was = pos && place(a, b1, lastS, phase);
      measure();
      bits.forEach(function (b) {
        var d = b.at === "hero" ? m.heroTop - hero : b.at === "pile" ? m.ground - ground : 0;
        b.y += d; if (b.ground) b.ground += d;
      });
      if (was) carry(was);
    }
    // the path has just changed under him: keep him where he is and let the difference melt away
    function carry(was) {
      var is = place(a, b1, lastS, phase);
      off.x += was.x - is.x; off.y += was.y - is.y; off.w += was.w - is.w;
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (now - checked > 500) { checked = now; refresh(); }
      var dt = clamp((now - last) / 1000, 0, 0.05), s = clamp(window.scrollY, 0, m.end), i;
      last = now;
      if (!dt) return;
      if (!paused) {
        clock += dt;
        // one pass over the hero takes 6 to 8 seconds whatever the screen width
        phase = (phase + (dt * RUN) / clamp((m.vw + m.lowW * 1.24) / 230, 5, 8)) % 1;
      }
      var ds = s - lastS;
      lastS = s;

      // smoothed scroll: a spring without bounce, so wheel clicks and flicks turn into one even glide
      if (Math.abs(s - a) > m.vh * 1.1) { // a long jump (End key, link): skip the middle, fly in from where he is
        var was = place(a, b1, s, phase);
        a = s - (s > a ? 1 : -1) * m.vh * 0.5; va = 0; b1 = s; vb = 0;
        carry(was);
        off.y = clamp(off.y, -m.vh, m.vh);
      }
      var before = b1;
      for (i = 0; i < 4; i++) { va += ((s - a) * 42 - va * 13) * (dt / 4); a += va * (dt / 4); vb += ((s - b1) * 400 - vb * 40) * (dt / 4); b1 += vb * (dt / 4); }
      if (Math.abs(s - a) < 0.05 && Math.abs(va) < 1) { a = b1 = s; va = vb = 0; }
      var fade = Math.exp(-dt * 3.2);
      off.x *= fade; off.y *= fade; off.w *= fade;

      var g = place(a, b1, s, phase), nx = g.x + off.x, ny = g.y + off.y, nw = g.w + off.w;
      if (pos) {
        var soft = 1 - Math.exp(-dt * 10);
        vx += ((nx - pos.x) / dt - vx) * soft;
        vy += ((ny - pos.y) / dt + vb * g.pin - vy) * soft; // on-screen speed, without the page's own movement
      }
      pos = { x: nx, y: ny, w: nw };

      // turn round only when he has really changed direction, not on every little scroll back
      var dir = g.land > 0.55 ? 1 : Math.abs(vx) > 60 ? (vx > 0 ? 1 : -1) : g.face;
      turn = dir === want ? 0 : turn + dt;
      if (turn > 0.12) { want = dir; turn = 0; }
      face += (want - face) * (1 - Math.exp(-dt * 9));
      var tilt = clamp(Math.atan2(vy, Math.abs(vx) + 320), -0.26, 0.26) * (1 - ease(g.land * 1.05));
      rot += (tilt * (face < 0 ? -1 : 1) - rot) * (1 - Math.exp(-dt * 6));

      var away = Math.abs(off.x) + Math.abs(off.y), near = g.land > 0.985 && away < (landed ? 90 : 5);
      var overHero = s < m.heroBottom - m.heroTop && pos.y + s < m.heroBottom;
      var sackX = pos.x - pos.w * 0.4 * face, sackY = pos.y - pos.w * RATIO * 0.12;
      if (near !== landed) {
        landed = near;
        el.classList.toggle("xm-landed", landed);
        document.body.classList.toggle("xm-down", landed);
        if (landed && !paused) {
          sound.play("land");
          pour = 12; since = 0; // the last gifts tumble out one after another around the sleigh
        } else {
          bits.forEach(function (b) { if (b.at === "pile") { b.at = "air"; b.y -= s; b.life = b.age + 0.4; } });
        }
      }
      if (landed && pour && !paused && (since += dt) > 0.085) {
        since = 0; pour--;
        gift(sackX, sackY + s, { vx: (-110 + Math.random() * 340) * (m.landW / 330), vy: -230 - Math.random() * 170, size: m.landW * (0.075 + Math.random() * 0.035),
          life: 1e9, ground: m.ground + 2 + Math.random() * m.landW * 0.06, at: "pile" });
      }
      if (!landed && !paused) {
        var speed = Math.abs(vx) + Math.abs(vy), seen = sackX > -10 && sackX < m.vw + 10 && sackY > -40 && sackY < m.vh;
        if (overHero && s < 200 && phase < RUN && pos.x > m.vw * 0.12) sound.play("fly");
        // one gift for every so many pixels flown, so the trail is even at any speed; now and then one while he waits
        flown += Math.hypot(vx, vy + (overHero ? 0 : va * (1 - g.pin))) * dt; since += dt;
        if (seen && since > 0.12 && (flown > (overHero ? clamp(m.vw * 0.042, 26, 62) : 85) || since > 1.5)) {
          gift(sackX, sackY + (overHero ? s : 0), { vx: vx * 0.5 - face * (30 + Math.random() * 50), vy: -170 - Math.random() * 100,
            size: clamp(pos.w * 0.1, 15, 34) * (0.8 + Math.random() * 0.45), at: overHero ? "hero" : "air", life: overHero ? 20 : 2.1,
            ground: overHero ? m.heroBottom - 8 - Math.random() * 34 : 0 });
          flown = since = 0;
        }
        if (seen && Math.random() < (speed > 40 ? 50 : 8) * dt) {
          spark(pos.x - pos.w * (0.1 + Math.random() * 0.4) * face, pos.y + (overHero ? s : 0) + pos.w * RATIO * (0.2 + Math.random() * 0.3), overHero ? "hero" : "air");
        }
      }
      var idle = paused ? 0 : 1 - ease(g.land * 1.05);
      el.style.transform = "translate3d(" + (pos.x + Math.sin(clock * 1.3) * 5 * idle - BASE / 2).toFixed(2) + "px," +
        (pos.y + Math.sin(clock * 2.4) * 4 * idle - (BASE * RATIO) / 2).toFixed(2) + "px,0) rotate(" + rot.toFixed(4) + "rad) scale(" +
        ((pos.w / BASE) * face).toFixed(4) + "," + (pos.w / BASE).toFixed(4) + ")";
      if (bits.length || boxH || boxS) paint(paused ? 0 : dt, s, b1 - before);
    }
    function resize() {
      refresh();
      fit(heroCv, ctxH, m.vw, m.heroBottom - m.heroTop + 4);
      fit(sky, ctxS, m.vw, m.vh);
    }
    resize();
    a = b1 = lastS = clamp(window.scrollY, 0, m.end);
    new ResizeObserver(resize).observe(document.body);
    window.addEventListener("resize", resize);
    requestAnimationFrame(function (now) { last = now; frame(now); });
  }

  /* ---- sound: soft carols from the start, and Santa's voice ----
     The carols start with the page where the browser allows it. Most browsers hold all sound back until the visitor's
     first click, tap or key press; then they start at that moment. "Ho ho ho" on a pass over the hero (at most every
     45 seconds, 3 times a visit), "Merry Christmas" when he lands in the footer; the carols dip while he speaks. */
  function voice() {
    var here = ((document.currentScript || {}).src || "").replace(/[^\/]*$/, "");
    var load = function (src, volume) { var c = new Audio(/^data:/.test(src) ? src : here + src); c.preload = "auto"; c.volume = volume; return c; };
    // carols at half the theme's volume (was 0.6), and a little quieter again while Santa speaks
    var LOUD = 0.3, SOFT = 0.1, music = load("christmas-carols.mp3", LOUD), clips = { fly: load("santa-ho-ho-ho.mp3", 0.6), land: load("santa-merry-christmas.mp3", 0.6) };
    // "Ho ho ho" over the hero is switched off (fly: 0); only "Merry Christmas" on landing is said
    var wait = { fly: 45000, land: 20000 }, left = { fly: 0, land: 4 }, heard = {}, names = Object.keys(clips), fading = 0;
    var ready = false, muted = false, held = false, icon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/>';
    music.loop = true;
    try { muted = localStorage.getItem("xm-muted") === "1"; } catch (e) {}
    add(document.body, "beforeend", '<button type="button" class="xm-sound"></button>');
    var b = $(".xm-sound");
    function label() {
      var text = muted ? "Turn sound on" : ready ? "Mute sound" : "Play carols";
      b.innerHTML = icon + (muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>') + "</svg>" + (ready || muted ? "" : "<span>Play carols</span>");
      b.setAttribute("aria-label", text); b.title = text;
    }
    function fade(to) {
      clearInterval(fading);
      fading = setInterval(function () {
        var d = to - music.volume;
        music.volume = Math.abs(d) < 0.02 ? to : music.volume + d * 0.2;
        if (music.volume === to) clearInterval(fading);
      }, 40);
    }
    function sing() { return muted || held || document.hidden ? null : music.play(); }
    function stop() { names.forEach(function (k) { clips[k].pause(); }); music.pause(); }
    function say(k) {
      names.forEach(function (n) { clips[n].pause(); });
      clips[k].muted = false; clips[k].currentTime = 0; heard[k] = Date.now();
      fade(SOFT);
      var p = clips[k].play(); if (p) p.catch(function () { fade(LOUD); });
    }
    names.forEach(function (k) { clips[k].addEventListener("ended", function () { fade(LOUD); }); });
    function open() { // sound is allowed from here on
      if (ready) return;
      ready = true;
      ["pointerup", "keydown"].forEach(function (t) { document.removeEventListener(t, unlock, true); });
      label();
    }
    // iPhones want each clip started once during a tap
    function prime(skip) {
      names.forEach(function (k) {
        var c = clips[k], p;
        if (k === skip) return;
        c.muted = true; p = c.play();
        if (p) p.then(function () { if (c.muted) { c.pause(); c.currentTime = 0; c.muted = false; } }, function () { c.muted = false; });
      });
    }
    function unlock(e) {
      if (ready || b.contains(e.target)) return; // the button looks after itself
      open();
      if (muted) return prime();
      var p = sing(); if (p) p.catch(function () {});
      if (document.body.classList.contains("xm-down") && !held) { left.land--; prime("land"); say("land"); } else prime();
    }
    ["pointerup", "keydown"].forEach(function (t) { document.addEventListener(t, unlock, true); });
    b.addEventListener("click", function () {
      if (muted || !ready) {
        var first = !ready;
        muted = false; open();
        var p = sing(); if (p) p.catch(function () {});
        if (!held && document.body.classList.contains("xm-down")) { if (first) prime("land"); say("land"); }
        else if (first) prime();
      } else { muted = true; stop(); }
      try { localStorage.setItem("xm-muted", muted ? "1" : "0"); } catch (e) {}
      label();
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else begin();
    });
    function begin() {
      var p = sing(); if (!p) return;
      music.volume = LOUD;
      p.then(open, function () {}); // refused: starts on the first click, tap or key instead
    }
    label(); begin();
    return {
      hold: function (on) { held = on; if (on) stop(); else if (ready) begin(); },
      play: function (k) {
        if (!ready || muted || held || document.hidden || left[k] < 1 || Date.now() - (heard[k] || 0) < wait[k]) return;
        left[k]--; say(k);
      }
    };
  }

  /* ---- snowfall: runs only while its section is on screen ---- */
  var paused = false, snows = [];
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { voice(); santa(true); return; }

  function snowfall(canvas) {
    var ctx = canvas.getContext("2d"), flakes = [], w = 0, h = 0, visible = false, raf = 0, last = 0, quiet = [];
    function size() {
      var dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // text areas: flakes fade out behind them so the words stay clean
      var box = canvas.getBoundingClientRect();
      quiet = [].map.call(canvas.closest("section").querySelectorAll("h1, h2, .heroSectionDesc, .xm-greeting"), function (el) {
        var q = el.getBoundingClientRect();
        return [q.left - box.left, q.top - box.top, q.right - box.left, q.bottom - box.top];
      });
      var count = Math.min(150, Math.round((w * h) / 7500));
      flakes = [];
      for (var i = 0; i < count; i++) {
        var z = Math.random();
        flakes.push({ x: Math.random() * w, y: Math.random() * h, r: 0.8 + z * z * 2.6, v: 16 + z * 34, p: Math.random() * 6.28, a: 0.4 + z * 0.5 });
      }
      draw(0);
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      flakes.forEach(function (k) {
        k.p += dt * 0.8;
        k.y += k.v * dt;
        k.x += Math.sin(k.p) * 10 * dt;
        if (k.y > h + 4) { k.y = -4; k.x = Math.random() * w; }
        var clear = 1;
        quiet.forEach(function (q) {
          var dx = Math.max(q[0] - k.x, 0, k.x - q[2]), dy = Math.max(q[1] - k.y, 0, k.y - q[3]);
          clear = Math.min(clear, Math.max(dx, dy) / 30);
        });
        if (!clear) return;
        ctx.globalAlpha = k.a * clear;
        ctx.beginPath();
        ctx.arc(k.x, k.y, k.r, 0, 6.283);
        ctx.fill();
      });
    }
    function tick(now) {
      draw(Math.min((now - last) / 1000, 0.05));
      last = now;
      raf = requestAnimationFrame(tick);
    }
    function update() {
      var run = visible && !paused && !document.hidden;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    size();
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; update(); }).observe(canvas);
    document.addEventListener("visibilitychange", update);
    return update;
  }
  document.querySelectorAll(".xm-snow").forEach(function (c) { snows.push(snowfall(c)); });
  var sound = voice();
  santa(false);

})();
