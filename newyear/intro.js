/* Zoon Labss: Happy New Year 2027 ইন্ট্রো। সেটিংস আছে components/navbar.js ফাইলে। */
(function () {
  "use strict";
  var me = document.currentScript, box = document.getElementById("zl-ny");
  if (!me || !box) return;
  var timers = [], raf = 0, done = false;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function finish(fast) {
    if (done) return;
    done = true;
    box.style.transition = "opacity " + (fast ? 0.35 : 1) + "s ease";
    box.style.opacity = "0";
    box.style.pointerEvents = "none";
    document.documentElement.classList.remove("zl-ny-lock");
    document.removeEventListener("keydown", onKey);
    setTimeout(function () {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", resize);
      if (box.parentNode) box.parentNode.removeChild(box);
    }, fast ? 400 : 1050);
  }
  function onKey(e) { if (e.key === "Escape") finish(true); }
  var resize = function () {};

  try {
    var total = Number(box.getAttribute("data-seconds")) * 1000;
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var font = function (f) { return new URL("fonts/" + f, me.src).href; };
    var css = document.createElement("style");
    css.textContent =
      "@font-face{font-family:'ZLCinzel';src:url('" + font("cinzel-latin-700-normal.woff2") + "') format('woff2');font-display:swap}" +
      "@font-face{font-family:'ZLCormorant';src:url('" + font("cormorant-garamond-latin-600-italic.woff2") + "') format('woff2');font-display:swap}" +
      "html.zl-ny-lock{overflow:hidden}" +
      "#zl-ny .bg{position:absolute;top:0;right:0;bottom:0;left:0;background:radial-gradient(60% 45% at 50% 46%,rgba(37,99,235,.34),transparent 70%),radial-gradient(45% 30% at 50% 105%,rgba(212,175,100,.2),transparent 70%),linear-gradient(#030611,#08112b 55%,#030611);animation:zlFade 1.2s both}" +
      "#zl-ny canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}" +
      "#zl-ny .txt{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;margin:0;line-height:1}" +
      "#zl-ny .hi,#zl-ny .yr{display:block;white-space:nowrap;opacity:0}" +
      "#zl-ny .hi{font:italic 600 clamp(2rem,min(10.5vw,13vh),6.5rem)/1.3 'ZLCormorant',Georgia,serif;filter:drop-shadow(0 0 10px rgba(147,197,253,.75)) drop-shadow(0 0 32px rgba(37,99,235,.7))}" +
      "#zl-ny .yr{font:700 clamp(4.5rem,min(23vw,33vh),17rem)/1.15 'ZLCinzel',Georgia,serif;filter:drop-shadow(0 0 7px rgba(247,213,128,.6)) drop-shadow(0 0 38px rgba(59,130,246,.8))}" +
      "#zl-ny .t{display:inline-block;padding:0 .12em;color:transparent;-webkit-background-clip:text;background-clip:text;background-repeat:no-repeat;background-size:60% 100%,100% 100%;background-position:-160% 0,0 0}" +
      "#zl-ny .hi .t{background-image:linear-gradient(105deg,transparent 30%,#fff 50%,transparent 70%),linear-gradient(#fff,#dbe7ff 55%,#b9ceff)}" +
      "#zl-ny .yr .t{background-image:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.95) 50%,transparent 70%),linear-gradient(#fff6d6 18%,#e9c775 43%,#a97c2f 56%,#f6dc99 70%,#c79a4b 86%)}" +
      "#zl-ny .hi.on{animation:zlRise 1.4s cubic-bezier(.2,.7,.2,1) both}" +
      "#zl-ny .yr.on{animation:zlZoom 1.1s cubic-bezier(.2,.7,.2,1) both}" +
      "#zl-ny .on .t{animation:zlSweep 1.6s .7s ease-in-out both}" +
      "#zl-ny button{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));font:14px system-ui,sans-serif;color:#cbd5e1;background:rgba(3,6,17,.5);border:1px solid rgba(203,213,225,.3);border-radius:99px;padding:7px 16px;cursor:pointer}" +
      "#zl-ny button:hover{color:#fff;border-color:#fff}#zl-ny button:focus-visible{outline:2px solid #93c5fd;outline-offset:2px}" +
      "@keyframes zlFade{from{opacity:0}to{opacity:1}}" +
      "@keyframes zlRise{from{opacity:0;transform:translateY(14px) scale(.93)}to{opacity:1;transform:none}}" +
      "@keyframes zlZoom{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:none}}" +
      "@keyframes zlSweep{from{background-position:-160% 0,0 0}to{background-position:260% 0,0 0}}" +
      "@media (prefers-reduced-motion:reduce){#zl-ny .hi.on,#zl-ny .yr.on{animation:zlFade .8s both!important}#zl-ny .on .t{animation:none}}" +
      "@media print{#zl-ny{display:none!important}}";
    document.head.appendChild(css);

    box.innerHTML = '<div class="bg"></div><canvas aria-hidden="true"></canvas>' +
      '<p class="txt"><span class="hi"><span class="t">Happy New Year</span></span> <span class="yr"><span class="t">2027</span></span></p>' +
      '<canvas aria-hidden="true"></canvas><button type="button" aria-label="Skip intro">Skip</button>';
    document.documentElement.classList.add("zl-ny-lock");
    box.querySelector("button").onclick = function () { finish(true); };
    document.addEventListener("keydown", onKey);

    var hi = box.querySelector(".hi"), yr = box.querySelector(".yr");
    var cv = box.querySelectorAll("canvas"), back = cv[0].getContext("2d"), front = cv[1].getContext("2d");
    var W, H, zones = [];
    var COLORS = ["#f3d58b", "#d9b25f", "#e5e9f0", "#aeb8cc", "#60a5fa"];
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    resize = function () {
      W = box.clientWidth; H = box.clientHeight;
      var d = Math.min(window.devicePixelRatio || 1, 2);
      [back, front].forEach(function (c) { c.canvas.width = W * d; c.canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); });
      zones = [hi.firstChild, yr.firstChild].map(function (n) { return n.getBoundingClientRect(); });
    };
    window.addEventListener("resize", resize);

    var began = false;
    var start = function () {
      if (began || done) return;
      began = true;
      resize();
      if (calm) {
        hi.classList.add("on");
        later(function () { yr.classList.add("on"); }, 300);
        later(finish, Math.min(total, 3500));
        return;
      }
      later(function () { hi.classList.add("on"); }, 500);
      later(function () { yr.classList.add("on"); }, 3000);
      later(finish, total - 1000);
      animate();
    };

    function animate() {
      var small = W < 700, bits = [], dust = [], bursts = [], form = [], t0 = performance.now(), prev = t0, nextBurst = 3;
      /* 2027-এর আকার থেকে আলোর কণার অবস্থান নেওয়া */
      var r = yr.firstChild.getBoundingClientRect(), off = document.createElement("canvas");
      off.width = Math.ceil(r.width); off.height = Math.ceil(r.height);
      var o = off.getContext("2d");
      o.font = getComputedStyle(yr).font; o.textAlign = "center"; o.textBaseline = "middle";
      o.fillText("2027", off.width / 2, off.height / 2);
      var px = o.getImageData(0, 0, off.width, off.height).data, step = small ? 5 : 7;
      for (var y = 0; y < off.height; y += step)
        for (var x = 0; x < off.width; x += step)
          if (px[(y * off.width + x) * 4 + 3] > 128)
            form.push({ x: r.left + x, y: r.top + y, sx: rnd(0, W), sy: rnd(0, H), d: rnd(0, 0.4), c: Math.random() < 0.8 ? "#f6d98f" : "#7fb2ff" });
      for (var i = 0; i < (small ? 35 : 80); i++) dust.push({ x: rnd(0, W), y: rnd(0, H), s: rnd(0.5, 1.8), v: rnd(4, 14), p: rnd(0, 7) });

      function piece() {
        var k = Math.random();
        return { type: k < 0.62 ? "confetti" : k < 0.9 ? "star" : "ribbon", x: rnd(0, W), y: rnd(-H * 0.5, -20), z: rnd(0.5, 1.3),
          v: rnd(60, 130), a: rnd(0, 7), va: rnd(-3, 3), p: rnd(0, 7), c: COLORS[(Math.random() * COLORS.length) | 0] };
      }
      for (i = 0; i < (small ? 55 : 130); i++) bits.push(piece());

      function star(c, x, y, s) {
        c.beginPath();
        c.moveTo(x, y - s);
        c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
        c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s);
        c.fill();
      }
      function covers(x, y) {
        return zones.some(function (z) { return x > z.left - 14 && x < z.right + 14 && y > z.top - 8 && y < z.bottom + 8; });
      }

      (function frame(now) {
        now = now || t0;
        var t = (now - t0) / 1000, dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;
        back.clearRect(0, 0, W, H); front.clearRect(0, 0, W, H);

        back.fillStyle = "#cfe0ff";
        dust.forEach(function (d) {
          d.y -= d.v * dt; if (d.y < 0) d.y = H;
          back.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + d.p);
          back.beginPath(); back.arc(d.x, d.y, d.s, 0, 6.3); back.fill();
        });

        /* দূরের হালকা আতশবাজি */
        if (t > nextBurst) {
          bursts.push({ x: rnd(0.12, 0.88) * W, y: rnd(0.08, 0.32) * H, t: t, c: COLORS[(Math.random() * COLORS.length) | 0] });
          nextBurst = t + rnd(0.6, 1.1);
        }
        bursts = bursts.filter(function (b) { return t - b.t < 1.4; });
        bursts.forEach(function (b) {
          var k = (t - b.t) / 1.4, rad = (small ? 55 : 100) * (1 - Math.pow(1 - k, 3));
          back.globalAlpha = 0.6 * (1 - k); back.fillStyle = b.c;
          for (var n = 0; n < 26; n++) {
            var a = n / 26 * 6.283, q = rad * (n % 2 ? 1 : 0.65);
            back.beginPath(); back.arc(b.x + Math.cos(a) * q, b.y + Math.sin(a) * q + 30 * k * k, 1.6, 0, 6.3); back.fill();
          }
        });

        /* কণা জড়ো হয়ে 2027 তৈরি করে, তারপর আসল লেখায় মিলিয়ে যায় */
        if (t > 1.6 && t < 3.9) {
          var fade = t < 3.1 ? 1 : Math.max(0, 1 - (t - 3.1) / 0.8);
          form.forEach(function (f) {
            var k = Math.min(1, Math.max(0, (t - 1.6 - f.d) / 1.1)), e = 1 - Math.pow(1 - k, 3);
            front.globalAlpha = k * fade; front.fillStyle = f.c;
            front.fillRect(f.sx + (f.x - f.sx) * e, f.sy + (f.y - f.sy) * e, 2.4, 2.4);
          });
        }

        /* কনফেটি, তারা ও ফিতা। লেখার উপরে কখনো আঁকা হয় না। */
        if (t > 3.1) bits.forEach(function (b, n) {
          b.y += b.v * b.z * dt; b.x += Math.sin(t * 1.4 + b.p) * 22 * dt; b.a += b.va * dt;
          if (b.y > H + 40) { bits[n] = piece(); bits[n].y = -30; return; }
          var near = b.z > 1;
          if (near && covers(b.x, b.y)) near = false;
          var c = near ? front : back, s = 6 * b.z;
          c.globalAlpha = Math.min(1, 0.35 + b.z * 0.55);
          c.fillStyle = c.strokeStyle = b.c;
          c.save(); c.translate(b.x, b.y);
          if (b.type === "star") star(c, 0, 0, s * (0.8 + 0.4 * Math.sin(t * 5 + b.p)));
          else if (b.type === "confetti") { c.rotate(b.a); c.scale(1, Math.cos(t * 3 + b.p)); c.fillRect(-s / 2, -s * 0.8, s, s * 1.6); }
          else {
            c.rotate(Math.sin(b.a) * 0.5); c.lineWidth = 2.2 * b.z; c.beginPath();
            for (var q = 0; q <= 8; q++) c.lineTo(Math.sin(q * 0.9 + t * 4 + b.p) * 5 * b.z, q * 4.5 * b.z - 18);
            c.stroke();
          }
          c.restore();
        });
        back.globalAlpha = front.globalAlpha = 1;
        raf = requestAnimationFrame(frame);
      })();
    }

    /* ফন্ট লোড হলে শুরু; দেরি হলে ০.৯ সেকেন্ড পর বিকল্প ফন্টে শুরু */
    later(start, 900);
    if (document.fonts && document.fonts.load)
      Promise.all([document.fonts.load("700 100px ZLCinzel"), document.fonts.load("italic 600 60px ZLCormorant")]).then(start, start);
  } catch (e) {
    finish(true);
  }
})();
