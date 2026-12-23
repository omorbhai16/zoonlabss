/* Zoon Labss: Light / Dark Mode বাটন (নিচে ডান কোণে) */
(function () {
  "use strict";
  var d = document, root = d.documentElement, NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
  };
  function init() {
    var btn = d.createElement("button");
    btn.type = "button";
    btn.className = "theme-toggle";
    var svg = d.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var path = d.createElementNS(NS, "path");
    svg.appendChild(path);
    btn.appendChild(svg);
    function show() {
      var dark = root.getAttribute("data-theme") === "dark";
      var label = dark ? "Switch to Light Mode" : "Switch to Dark Mode";
      path.setAttribute("d", dark ? ICONS.sun : ICONS.moon);
      btn.setAttribute("aria-label", label);
      btn.title = label;
    }
    btn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") !== "dark";
      if (dark) root.setAttribute("data-theme", "dark");
      else root.removeAttribute("data-theme");
      try { localStorage.setItem("zl_theme", dark ? "dark" : "light"); } catch (e) {}
      show();
    });
    show();
    d.body.appendChild(btn);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
