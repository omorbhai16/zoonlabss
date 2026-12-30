/* Zoon Labss Update News: zoon_update.json থেকে বক্স তৈরি করে (zoon_update.html পেজে) */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me) return;
  var ROOT = new URL("../", me.src).href;
  var ARTICLE = /^zoon_update\/articles\/[A-Za-z0-9_-]+\.html$/;
  var IMAGE = /^zoon_update\/zoon_update_photo\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+\.(webp|png|jpe?g)$/i;

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = ROOT + "css/adda.css";
  document.head.appendChild(css);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function card(item) {
    var box = el("article", "adda-card");
    if (item.image && IMAGE.test(item.image)) {
      var img = el("img");
      img.src = ROOT + item.image;
      img.alt = item.imageAlt || item.title;
      img.loading = "lazy";
      img.width = 1200;
      img.height = 675;
      box.appendChild(img);
    }
    var body = el("div", "adda-body");
    var date = new Date(item.publishedAt + "T00:00:00Z").toLocaleDateString("en-US",
      { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
    body.appendChild(el("p", "adda-meta", (item.tag ? item.tag + " · " : "") + date));
    var h = el("h3");
    var a = el("a", null, item.title);
    a.href = ROOT + item.article;
    h.appendChild(a);
    body.appendChild(h);
    if (item.description) body.appendChild(el("p", null, item.description));
    box.appendChild(body);
    return box;
  }
  function init() {
    var targets = document.querySelectorAll("[data-update]");
    if (!targets.length) return;
    fetch(ROOT + "zoon_update.json")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        var items = data.filter(function (i) {
          var ok = i && i.title && ARTICLE.test(i.article) && /^\d{4}-\d{2}-\d{2}$/.test(i.publishedAt);
          if (!ok) console.warn("[Zoon Labss Update News] record skipped:", i);
          return ok;
        }).sort(function (a, b) { return b.publishedAt.localeCompare(a.publishedAt); });
        Array.prototype.forEach.call(targets, function (t) {
          var limit = +t.getAttribute("data-update") || items.length;
          items.slice(0, limit).forEach(function (i) { t.appendChild(card(i)); });
          var wrap = t.closest("[data-update-wrap]");
          if (wrap && items.length) wrap.hidden = false;
        });
      })
      .catch(function (e) { console.error("[Zoon Labss Update News]", e); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
