/* Zoon Labss Biggapon (ads): reads biggapon/biggapon.json.
   [data-biggapon="ai_tools"] or "all" shows cards; [data-biggapon-media="ad-id"] shows that ad's image/video in its article. */
(function () {
  "use strict";
  var ROOT = new URL("../", document.currentScript.src).href;
  var LABELS = { product_gadget: "Product & Gadget", ai_tools: "AI & Tools", app_software: "Apps & Software", games: "Games", blog: "Blog" };
  var NAME = "[A-Za-z0-9_-]+";

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function category(ad) { return ad.category === "game" ? "games" : ad.category; }
  /* A file is accepted only from the ad's own company folder. */
  function file(ad, folder, value, ext) {
    if (typeof value !== "string" || !new RegExp("^" + NAME + "$").test(ad.company || "")) return null;
    var re = new RegExp("^" + ad.company + "/" + folder + "/(" + NAME + "/)*[A-Za-z0-9._-]+\\.(" + ext + ")$", "i");
    return re.test(value) && value.indexOf("..") < 0 ? ROOT + "biggapon/" + value : null;
  }
  function image(ad) { return file(ad, "image", ad.image, "jpe?g|png|webp|gif|avif"); }
  function video(ad) { return file(ad, "video", ad.video, "mp4|webm"); }
  function picture(src, alt) {
    var img = el("img", "thumb");
    img.src = src; img.alt = alt; img.loading = "lazy"; img.width = 1200; img.height = 675;
    img.onerror = function () { img.replaceWith(el("div", "thumb")); };
    return img;
  }
  function card(ad, href) {
    var box = el("article", "card");
    box.appendChild(image(ad) ? picture(image(ad), ad.imageAlt || ad.title) : el("div", "thumb"));
    if (ad.sponsor === true) box.appendChild(el("span", "badge ad-sponsor", "Sponsored"));
    var body = el("div", "card-body");
    var meta = el("div", "meta");
    meta.appendChild(el("span", "badge cat", LABELS[category(ad)]));
    var h = el("h3");
    var a = el("a", null, ad.title);
    a.href = href;
    h.appendChild(a);
    body.appendChild(meta);
    body.appendChild(h);
    body.appendChild(el("p", null, ad.description || ""));
    box.appendChild(body);
    return box;
  }
  function media(slot, ad) {
    var v = video(ad);
    if (ad.sponsor === true) slot.appendChild(el("span", "badge", "Sponsored"));
    if (image(ad)) slot.appendChild(picture(image(ad), ad.imageAlt || ad.title));
    if (v) {
      var player = el("video", "thumb");
      player.controls = true; player.preload = "metadata"; player.playsInline = true; player.src = v;
      slot.appendChild(player);
    }
  }

  fetch(ROOT + "biggapon/biggapon.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (ads) {
      ads = ads.filter(function (ad) { return ad && ad.id && ad.title && LABELS[category(ad)]; });
      document.querySelectorAll("[data-biggapon-media]").forEach(function (slot) {
        ads.forEach(function (ad) { if (ad.id === slot.getAttribute("data-biggapon-media")) media(slot, ad); });
      });
      document.querySelectorAll("[data-biggapon]").forEach(function (slot) {
        var want = slot.getAttribute("data-biggapon");
        var grid = el("div", "grid");
        ads.slice().sort(function (a, b) { return String(b.publishedAt).localeCompare(String(a.publishedAt)); })
          .forEach(function (ad) {
            var href = file(ad, "articles", ad.article, "html");
            if (ad.status === "active" && href && (want === "all" || category(ad) === want)) grid.appendChild(card(ad, href));
          });
        if (grid.firstChild) { slot.appendChild(grid); slot.hidden = false; }
      });
    })
    .catch(function (e) { console.warn("biggapon.json could not be loaded", e); });
})();
