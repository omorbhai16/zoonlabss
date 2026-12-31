/* =====================================================================
   Zoon Labss: NAVBAR (এই একটি ফাইল থেকেই পুরো ওয়েবসাইটের Navbar চলে)
   ---------------------------------------------------------------------
   Navbar-এ কিছু বদলাতে চাইলে শুধু নিচের HTML অংশটুকু (backtick ` ` এর ভেতরে) এডিট করুন।
   সেভ করে আপলোড করলেই সব পেজে (হোম, আর্টিকেল, আর্কাইভ, 404 সহ) বদলে যাবে।

   নিয়ম:
   - লিংকের শুরুতে {{root}} লিখুন (যেমন {{root}}about_us.html)। এটি নিজে নিজে সঠিক ফোল্ডার পথ বসিয়ে নেয়।
   - নতুন মেনু আইটেম যোগ করতে একটি <li><a href="{{root}}নাম.html">লেখা</a></li> কপি করে বসান।
   - বর্তমান পেজের মেনু হাইলাইট (aria-current) নিজে নিজে হয়, হাতে লিখতে হবে না।
   ===================================================================== */
(function () {
  var s = document.currentScript;
  if (!s) return;
  var root = s.src.replace(/components\/[^\/]*$/, "");

  var html = `
<header class="site-header">
<div class="wrap header-row">
  <a class="brand" href="{{root}}" aria-label="Zoon Labss home">
    <img class="brand-logo" src="{{root}}assets/logo.png" width="720" height="436" alt="Zoon Labss">
  </a>
  <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
  <nav class="nav" id="site-nav" aria-label="Main navigation">
    <ul class="nav-list">
      <li>
        <a href="{{root}}">Home</a>
      </li>
      <li>
        <a href="{{root}}ai_tools.html">AI &amp; Tools</a>
      </li>
      <li>
        <a href="{{root}}app_software.html">Apps &amp; Software</a>
      </li>
      <li>
        <a href="{{root}}games.html">Games</a>
      </li>
      <li>
        <a href="{{root}}product_gadget.html">Product &amp; Gadget</a>
      </li>
      <li>
        <a href="{{root}}blog.html">Blog</a>
      </li>
      <li>
        <a href="{{root}}about_us.html">About Us</a>
      </li>
      <li>
        <a href="{{root}}contact_us.html">Contact Us</a>
      </li>
    </ul>
  </nav>
</div>
</header>
`;

  s.insertAdjacentHTML("beforebegin", html.replace(/\{\{root\}\}/g, root));

  /* বর্তমান পেজ চিহ্নিত করা: মূল পেজে aria-current="page", আর্টিকেলে তার ক্যাটাগরিতে aria-current="true" */
  var rel = location.href.split(/[?#]/)[0];
  rel = rel.indexOf(root) === 0 ? rel.slice(root.length) : "";
  if (rel === "" || /\/$/.test(rel)) rel += "index.html";
  var parts = rel.split("/");
  var target = rel, mode = "page";
  if (parts.length > 2 && parts[1] === "articles") {
    target = parts[0] + ".html";
    mode = "true";
  }
  var links = document.querySelectorAll("#site-nav a");
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute("href") || "";
    var hp = h.slice(root.length) || "index.html"; /* Home links to the site root, which is index.html */
    if (hp === target) links[i].setAttribute("aria-current", mode);
  }
})();

/* ঋতুর অ্যানিমেশন: কোন ঋতু চলবে তা weather/weather.js ফাইলে ঠিক করা হয়। পুরো বন্ধ করতে নিচের লাইনটি মুছে দিন। */
(function (s) { if (!s) return; var j = document.createElement("script"); j.src = new URL("../weather/weather.js", s.src).href; document.head.appendChild(j); })(document.currentScript);

/* Light / Dark Mode (css/theme.css ও js/theme.js) */
(function (s) {
  if (!s) return;
  try { if (localStorage.getItem("zl_theme") === "dark") document.documentElement.setAttribute("data-theme", "dark"); } catch (e) {}
  s.insertAdjacentHTML("beforebegin", '<link rel="stylesheet" href="' + new URL("../css/theme.css", s.src).href + '">');
  var j = document.createElement("script"); j.src = new URL("../js/theme.js", s.src).href; document.head.appendChild(j);
})(document.currentScript);

/* =====================================================================
   নতুন বছরের ইন্ট্রো অ্যানিমেশন (newyear/intro.js)। সেটিংস শুধু এখানেই।
   পরীক্ষা করতে ঠিকানার শেষে ?newyear=1 যোগ করুন।
   ===================================================================== */
(function (s) {
  var CFG = {
    enabled: true,            /* false দিলে পুরো বন্ধ */
    frequency: "session",     /* "session" = ব্রাউজার সেশনে একবার, "daily" = দিনে একবার, "always" = প্রতিবার */
    homeOnly: false,          /* true দিলে শুধু হোমপেজে */
    showUntil: "2027-01-15",  /* এই তারিখের পর আর দেখাবে না (YYYY-MM-DD) */
    seconds: 10                /* অ্যানিমেশন কত সেকেন্ড চলবে (৫ থেকে ১৫) */
  };
  if (!s) return;
  try {
    var force = /[?&]newyear=1\b/.test(location.search);
    var now = new Date();
    var today = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
    if (!force) {
      if (!CFG.enabled || today > CFG.showUntil) return;
      if (CFG.homeOnly && new URL("../", s.src).pathname !== location.pathname.replace(/index\.html$/, "")) return;
      if (CFG.frequency !== "always") {
        var store = CFG.frequency === "daily" ? localStorage : sessionStorage;
        var mark = CFG.frequency === "daily" ? today : "1";
        if (store.getItem("zl_ny2027") === mark) return;
        store.setItem("zl_ny2027", mark);
      }
    }
    var secs = Math.min(15, Math.max(5, Number(CFG.seconds) || 8));
    var cover = document.createElement("div");
    cover.id = "zl-ny";
    cover.setAttribute("data-seconds", secs);
    cover.setAttribute("translate", "no");
    cover.className = "notranslate";
    cover.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;background:#040818;overflow:hidden";
    document.body.insertBefore(cover, document.body.firstChild);
    var remove = function () {
      if (cover.parentNode) cover.parentNode.removeChild(cover);
      document.documentElement.classList.remove("zl-ny-lock");
    };
    /* কোনো কারণে অ্যানিমেশন আটকে গেলেও ওয়েবসাইট দেখা যাবে */
    setTimeout(remove, (secs + 3) * 1000);
    var j = document.createElement("script");
    j.src = new URL("../newyear/intro.js", s.src).href;
    j.onerror = remove;
    document.head.appendChild(j);
  } catch (e) {
    var c = document.getElementById("zl-ny");
    if (c) c.parentNode.removeChild(c);
  }
})(document.currentScript);
