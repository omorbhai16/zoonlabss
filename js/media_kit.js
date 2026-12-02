/* Zoon Labss Media Kit page: one clickable box per month, read from media_kit.json.
   Add a record to media_kit.json and the new month box appears here automatically.
   It is NOT part of the Home page (script.js never reads media_kit.json).
   Safe DOM methods only (textContent), local paths only. */
(function () {
  "use strict";
  var me = document.currentScript;
  var list = document.getElementById("mk-months");
  var status = document.getElementById("mk-status");
  if (!me || !list || !status) return;
  var ROOT = new URL("../", me.src).href;
  var ID = /^(\d{4})-(0[1-9]|1[0-2])$/;
  var DATE = /^\d{4}-\d{2}-\d{2}$/;
  var ARTICLE = /^media_kit\/articles\/[A-Za-z0-9_-]+\.html$/;
  var IMAGE = /^media_kit\/Mediakit_monthly_data_photo\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+\.(webp|avif|png|jpe?g)$/i;
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }
  function str(v) { return typeof v === "string" && v.trim() !== ""; }
  function say(text, type) { status.textContent = text; status.setAttribute("data-type", type || ""); status.hidden = !text; }
  function dateText(iso) {
    var p = DATE.test(iso || "") ? iso.split("-") : null;
    return p ? MONTHS[+p[1] - 1] + " " + +p[2] + ", " + p[0] : "";
  }
  function validate(r) {
    if (!r || typeof r !== "object") return "not an object";
    if (!ID.test(String(r.id))) return 'id must look like "2026-11"';
    if (!ARTICLE.test(String(r.article))) return "article must be media_kit/articles/<file>.html";
    if (r.image != null && !IMAGE.test(String(r.image))) return "image must be media_kit/Mediakit_monthly_data_photo/<Month>/<file>";
    if (r.reportDate != null && !DATE.test(String(r.reportDate))) return "reportDate must be YYYY-MM-DD";
    return null;
  }

  function box(r) {
    var m = ID.exec(r.id);
    var name = MONTHS[+m[2] - 1] + " " + m[1];
    var art = el("article", "mk-month");
    if (r.image) {
      var img = document.createElement("img");
      img.className = "mk-thumb";
      img.src = ROOT + r.image;
      img.alt = str(r.imageAlt) ? r.imageAlt : name + " audience report preview";
      img.width = 1200; img.height = 675;
      img.loading = "lazy"; img.decoding = "async";
      img.addEventListener("error", function () {
        img.replaceWith(el("div", "mk-thumb-empty", "Preview unavailable"));
      });
      art.appendChild(img);
    } else {
      art.appendChild(el("div", "mk-thumb-empty", "Report"));
    }
    var body = el("div", "mk-month-body");
    var h = el("h3");
    var a = el("a", null, str(r.title) ? r.title : name + " Audience Report");
    a.href = ROOT + r.article;
    h.appendChild(a);
    body.appendChild(h);
    var d = dateText(r.reportDate);
    if (d) body.appendChild(el("p", "mk-date", "Report date: " + d));
    if (str(r.description)) body.appendChild(el("p", null, r.description));
    var hi = Array.isArray(r.highlights) ? r.highlights.filter(function (x) { return x && str(x.label) && str(x.value); }).slice(0, 3) : [];
    if (hi.length) {
      var ul = el("ul", "mk-chips");
      hi.forEach(function (x) { ul.appendChild(el("li", null, x.label + ": " + x.value)); });
      body.appendChild(ul);
    }
    body.appendChild(el("span", "mk-open", "View full report \u2192"));
    art.appendChild(body);
    return art;
  }

  say("Loading monthly reports\u2026");
  fetch(ROOT + "media_kit.json", { headers: { Accept: "application/json" } })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      if (!Array.isArray(data)) throw new Error("media_kit.json must contain a JSON array");
      var seen = {}, items = [];
      data.forEach(function (r, i) {
        var err = validate(r);
        if (!err && seen[r.id]) err = "duplicate id";
        if (err) { console.warn("[Zoon Labss] media_kit.json record #" + (i + 1) + " skipped: " + err); return; }
        seen[r.id] = true; items.push(r);
      });
      items.sort(function (a, b) { return a.id < b.id ? 1 : -1; });
      if (!items.length) { say("No monthly reports have been published yet. A new report is added on the 30th of each month.", "empty"); return; }
      say("");
      items.forEach(function (r) { list.appendChild(box(r)); });
    })
    .catch(function (e) { console.error(e); say("The monthly reports could not be loaded right now. Please try again later.", "error"); });
})();
