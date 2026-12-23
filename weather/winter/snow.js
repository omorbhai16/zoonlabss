/* Zoon Labss: শীতের তুষারপাত। আলাদা, স্বাধীন ফিচার: এটি সরালে সাইটের আর কিছু বদলায় না। */
(function () {
  "use strict";
  if (window.__zlSnow || !document.currentScript) return;
  window.__zlSnow = true;
  /* ভিজিটরের ডিভাইসে "Reduce motion" চালু থাকলে তুষার দেখানো হয় না */
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ---------- সেটিংস: ইচ্ছে মতো বদলাতে পারেন ---------- */
  var DENSITY = 9000;   // কম সংখ্যা = বেশি তুষার
  var MAX_PILE = 18;    // বক্সের উপরে সর্বোচ্চ কত px জমবে
  var STICK = 55;       // প্রতিটি দানা কতটা তুষার জমায়
  var BRUSH = 10;       // মাউস বা আঙুলের দুপাশে কত px তুষার গুটিয়ে নেয়
  var MAX_BALL = 26;    // তুষারের দলা সর্বোচ্চ কত বড় হবে (ব্যাসার্ধ, px)
  /* তুষার শুধু এই বক্সগুলোর উপরে জমে। নতুন বক্সে চাইলে HTML-এ data-snow লিখুন। */
  var BOXES = [
    ".search input", ".search button", ".toolbar input", ".card", ".btn",
    ".info-card", ".mk-feature", ".mk-month", ".mk-report", ".mk-report-stats div",
    ".contact-list a", ".state", ".toc", ".disclosure", ".note", ".email-template",
    ".share a", ".share button", ".ad-box", ".adda-card", ".zl-tr-btn", "[data-snow]"
  ].join(",");
  var COL = 4;          // জমা তুষারের প্রতি কলামের প্রস্থ (px)

  var link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("snow.css", document.currentScript.src).href;

  var canvas = document.createElement("canvas");
  canvas.className = "zl-snow";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;left:0;top:0;margin:0;max-width:none;max-height:none;z-index:2000;pointer-events:none";
  /* willReadFrequently: canvas সাধারণ মেমরিতে থাকে, গ্রাফিক্স কার্ডের উপর চাপ কম পড়ে */
  var ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  var W = 0, H = 0, flakes = [], balls = [], boxes = [];
  var piles = new Map();
  var last = 0, nextScan = 0, quietUntil = 0;
  var lastScroll = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }

  /* দানাগুলো প্রতি ফ্রেমে সরাসরি আঁকা হয়, আগে বানানো কোনো ছবির উপর নির্ভর করে না;
     তাই ব্রাউজারের গ্রাফিক্স রিসেট হলেও তুষারপাত হারিয়ে যায় না।
     সাদা পেজেও যেন দেখা যায়, তাই হালকা নীল কিনারা। */
  function dot(x, y, r) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, 6.2832);
  }
  function paintDots() {
    ctx.fillStyle = "#eef6ff";
    ctx.strokeStyle = "#9fc4ea";
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
  }

  function newFlake(anywhere) {
    var r = rand(1.5, 3.8);
    return { x: rand(0, W), y: anywhere ? rand(0, H) : rand(-40, -5), r: r,
             v: 22 + r * 11, phase: rand(0, 6.28), sway: rand(6, 20) };
  }
  function resize() {
    W = document.documentElement.clientWidth;
    H = window.innerHeight;
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = W * d;
    canvas.height = H * d;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    var n = Math.round(Math.min(160, Math.max(45, W * H / DENSITY)));
    while (flakes.length < n) flakes.push(newFlake(true));
    flakes.length = n;
    nextScan = 0;
  }

  /* আঁকার আগে প্রতিবার দেখা হয় canvas স্ক্রিনে আসলে কোথায় ও কত বড় দেখাচ্ছে, যাতে
     বক্সের অবস্থান আর তুষারের অবস্থান সবসময় হুবহু মেলে (জুম, স্কেল বা সাইজ বদলালেও) */
  function align() {
    if (W !== document.documentElement.clientWidth || H !== window.innerHeight) resize();
    var c = canvas.getBoundingClientRect();
    if (!c.width || !c.height) return;
    var sx = canvas.width / c.width, sy = canvas.height / c.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(sx, 0, 0, sy, -c.left * sx, -c.top * sy);
  }

  /* স্ক্রিনে থাকা বক্সগুলো খোঁজা (অন্য কিছুর নিচে ঢাকা থাকলে বাদ) */
  function scan() {
    boxes = [];
    Array.prototype.forEach.call(document.querySelectorAll(BOXES), function (node) {
      var r = node.getBoundingClientRect();
      if (r.width < 40 || r.top < 8 || r.top > H - 4 || r.right < 0 || r.left > W) return;
      var seen = [0.25, 0.5, 0.75].filter(function (f) {
        var hit = document.elementFromPoint(r.left + r.width * f, r.top + 3);
        return hit && node.contains(hit);
      }).length;
      if (seen < 2) return;
      var radius = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
      boxes.push({ node: node, inset: Math.min(radius, r.height / 2) * 0.4 });
    });
    piles.forEach(function (p, node) {
      if (!node.isConnected) piles.delete(node);
    });
  }

  function pileFor(box, width) {
    var n = Math.max(3, Math.floor(width / COL));
    var p = piles.get(box.node);
    if (!p || p.h.length !== n) {
      p = { h: new Float32Array(n), max: Math.min(MAX_PILE, 5 + width * 0.035),
            spill: [0, 0], busy: false };
      piles.set(box.node, p);
    }
    return p;
  }

  function addBall(x, y, r, vx, vy) {
    if (balls.length < 450) balls.push({ x: x, y: y, r: r, vx: vx, vy: vy });
  }

  /* দানা বক্সে পড়লে ছোট ঢিবির মতো জমা হয় */
  function deposit(p, i) {
    var w = [0.1, 0.2, 0.4, 0.2, 0.1];
    for (var k = -2; k <= 2; k++) {
      var j = Math.max(0, Math.min(p.h.length - 1, i + k));
      p.h[j] += STICK * w[k + 2] / COL;
    }
    p.busy = true;
  }

  /* বেশি জমলে পাশে গড়িয়ে নিচে পড়ে যায় */
  function settle(p, left, top, width) {
    var h = p.h, n = h.length, i, move;
    for (var pass = 0; pass < 2; pass++) {
      for (i = 0; i < n - 1; i++) {
        var j = pass ? n - 2 - i : i;
        if (Math.min(h[j], h[j + 1]) < 0.3) continue; // সরানো জায়গা ফাঁকাই থাকে
        var diff = h[j] - h[j + 1];
        if (Math.abs(diff) > 1.5) {
          move = (diff - (diff > 0 ? 1.5 : -1.5)) * 0.35;
          h[j] -= move;
          h[j + 1] += move;
        }
      }
    }
    for (i = 0; i < n; i++) {
      var limit = (i === 0 || i === n - 1) ? 3 : p.max;
      if (h[i] > limit) {
        p.spill[i < n / 2 ? 0 : 1] += (h[i] - limit) * COL;
        h[i] = limit;
      }
    }
    [0, 1].forEach(function (side) {
      if (p.spill[side] < 30) return;
      var dir = side ? 1 : -1;
      addBall(side ? left + width : left, top - 2, rand(2.2, 3.8), dir * rand(20, 55), rand(-15, 5));
      p.spill[side] -= 30;
    });
  }

  /* স্ক্রল করলে: বক্সের সব তুষার একটি দলা হয়ে পড়ে */
  function gather(p, left, top, x, vx) {
    var sum = 0, i;
    for (i = 0; i < p.h.length; i++) sum += p.h[i] * COL;
    if (sum < 100) return; // দু-একটি দানায় দলা হয় না
    for (i = 0; i < p.h.length; i++) p.h[i] = 0;
    p.spill = [0, 0];
    p.busy = false;
    var r = Math.max(6, Math.min(MAX_BALL, Math.sqrt(sum / Math.PI) * 0.8));
    x = Math.max(left, Math.min(left + p.h.length * COL, x));
    if (balls.length < 450) balls.push({ x: x, y: top - r, r: r, vx: vx, vy: -60, big: true, turn: 0 });
  }

  function drawBall(o) {
    ctx.beginPath();
    dot(o.x, o.y, o.r);
    paintDots();
    /* ভেতরের হালকা ছোপ ঘুরতে থাকে, তাই দলাটি গড়াচ্ছে বলে মনে হয় */
    ctx.beginPath();
    for (var k = 0; k < 3; k++) {
      var a = o.turn + k * 2.1;
      dot(o.x + Math.cos(a) * o.r * 0.5, o.y + Math.sin(a) * o.r * 0.5, o.r * (0.22 - k * 0.04));
    }
    ctx.fillStyle = "#cde2f8";
    ctx.fill();
  }

  /* স্ক্রল করলে ঝাঁকুনিতে সব জমা তুষার পড়ে যায় */
  function shake() {
    release();
    piles.forEach(function (p, node) {
      if (!p.busy || !node.isConnected) return;
      var r = node.getBoundingClientRect();
      if (r.top > -20 && r.top < H + 20) {
        var left = r.left + (r.width - p.h.length * COL) / 2;
        gather(p, left, r.top, left + p.h.length * COL / 2, rand(-40, 40));
      }
    });
    piles.clear();
  }

  function drawPile(p, left, top) {
    var h = p.h, n = h.length, any = false, i;
    for (i = 0; i < n; i++) if (h[i] > 0.4) { any = true; break; }
    p.busy = any;
    if (!any) return;
    ctx.beginPath();
    ctx.moveTo(left, top + 1);
    for (i = 0; i < n; i++) {
      var y = top + 1 - h[i];
      var next = top + 1 - h[Math.min(n - 1, i + 1)];
      ctx.quadraticCurveTo(left + i * COL + COL / 2, y, left + (i + 1) * COL, (y + next) / 2);
    }
    ctx.lineTo(left + n * COL, top + 1);
    ctx.closePath();
    ctx.fillStyle = "#eef6ff";
    ctx.strokeStyle = "#a3c4e8";
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (now - last < 30) return; // সেকেন্ডে প্রায় ৩০ ফ্রেম: মসৃণ, কিন্তু হালকা
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (now > nextScan) { scan(); nextScan = now + 400; }
    align();

    var live = [];
    boxes.forEach(function (box) {
      var r = box.node.getBoundingClientRect();
      var width = r.width - box.inset * 2;
      if (!box.node.isConnected || width < 30) return;
      var p = pileFor(box, width);
      var left = r.left + box.inset + (width - p.h.length * COL) / 2;
      live.push({ p: p, left: left, top: r.top, width: p.h.length * COL });
    });

    /* পড়তে থাকা দানা: লেখার উপর দিয়ে চলে যায়, শুধু বক্সের উপরে আটকায় */
    ctx.beginPath();
    flakes.forEach(function (f, idx) {
      var oldY = f.y;
      f.y += f.v * dt;
      f.phase += dt * 1.3;
      f.x += Math.sin(f.phase) * f.sway * dt;
      if (now > quietUntil) {
        for (var k = 0; k < live.length; k++) {
          var b = live[k];
          var i = Math.floor((f.x - b.left) / COL);
          if (i < 0 || i >= b.p.h.length) continue;
          var surface = b.top - b.p.h[i];
          if (oldY <= surface && f.y >= surface) {
            deposit(b.p, i);
            flakes[idx] = newFlake(false);
            return;
          }
        }
      }
      if (f.y > H + 6 || f.x < -20 || f.x > W + 20) { flakes[idx] = newFlake(false); return; }
      dot(f.x, f.y, f.r);
    });
    paintDots();

    live.forEach(function (b) {
      if (!b.p.busy) return;
      settle(b.p, b.left, b.top, b.width);
      drawPile(b.p, b.left, b.top);
    });

    ctx.beginPath();
    balls = balls.filter(function (o) {
      o.vy += 650 * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      if (o.y > H + 10) return false;
      if (o.big) o.turn += (o.vx / o.r) * dt + 3 * dt;
      else dot(o.x, o.y, o.r);
      return true;
    });
    paintDots();
    balls.forEach(function (o) { if (o.big) drawBall(o); });
    if (held) {
      if (now - held.time > 450 || !held.node.isConnected) release();
      else if (held.sum > 0) {
        var hr = radius(held.sum);
        drawBall({ x: held.x, y: held.node.getBoundingClientRect().top - hr, r: hr, turn: held.turn });
      }
    }
  }

  /* মাউস বা আঙুল যতটুকু পথ যায়, শুধু ততটুকুর তুষার গুটিয়ে দলা হয়; বাকিটা থেকে যায় */
  var held = null; // এখন যে দলাটি গড়ানো হচ্ছে

  function radius(sum) {
    return Math.max(3, Math.min(MAX_BALL, Math.sqrt(sum / Math.PI) * 0.8));
  }
  /* দলাটি ছেড়ে দিলে নিচে পড়ে যায় */
  function release() {
    if (!held) return;
    if (held.sum > 0 && balls.length < 450) {
      var r = radius(held.sum);
      balls.push({ x: held.x, y: held.node.getBoundingClientRect().top - r, r: r,
                   vx: held.vx, vy: -40, big: r > 6, turn: held.turn });
    }
    held = null;
  }
  function sweep(x, y) {
    var found = null;
    boxes.forEach(function (box) {
      var p = piles.get(box.node);
      if (found || !p || (!p.busy && !(held && held.node === box.node))) return;
      var r = box.node.getBoundingClientRect();
      var width = p.h.length * COL;
      var left = r.left + (r.width - width) / 2;
      var extra = held && held.node === box.node ? radius(held.sum) : 0;
      if (y < r.top - p.max - 14 - extra || y > r.top + 12) return;
      if (x < left - BRUSH || x > left + width + BRUSH) return;
      found = { node: box.node, p: p, left: left, width: width };
    });
    if (!found) return release();
    if (held && held.node !== found.node) release();
    if (!held) held = { node: found.node, sum: 0, x: x, vx: 0, turn: 0, time: 0 };

    var p = found.p;
    var from = Math.max(0, Math.floor((Math.min(held.x, x) - BRUSH - found.left) / COL));
    var to = Math.min(p.h.length - 1, Math.floor((Math.max(held.x, x) + BRUSH - found.left) / COL));
    for (var i = from; i <= to; i++) {
      held.sum += p.h[i] * COL;
      p.h[i] = 0;
    }
    var nx = Math.max(found.left, Math.min(found.left + found.width, x));
    held.vx = Math.max(-90, Math.min(90, (nx - held.x) * 6));
    held.turn += (nx - held.x) / radius(held.sum);
    held.x = nx;
    held.time = performance.now();
  }

  function start() {
    document.head.appendChild(link);
    document.documentElement.appendChild(canvas);
    resize();
    lastScroll = window.pageYOffset;
    window.addEventListener("resize", resize);
    canvas.addEventListener("contextrestored", resize);
    window.addEventListener("scroll", function () {
      nextScan = 0;
      if (Math.abs(window.pageYOffset - lastScroll) < 6) return;
      lastScroll = window.pageYOffset;
      quietUntil = performance.now() + 350;
      shake();
    }, { passive: true });
    window.addEventListener("pointerup", release, { passive: true });
    window.addEventListener("touchend", release, { passive: true });
    window.addEventListener("pointermove", function (e) { sweep(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener("pointerdown", function (e) { sweep(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      sweep(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    requestAnimationFrame(frame);
  }
  /* পেজ পুরো লোড হওয়ার অপেক্ষা না করে সাথে সাথে তুষারপাত শুরু */
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
