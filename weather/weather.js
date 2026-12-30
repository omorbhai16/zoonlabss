/* Zoon Labss: ঋতুর অ্যানিমেশন বেছে নেওয়ার ফাইল */
(function () {
  "use strict";
  /* এখানে ঋতু বদলান। অ্যানিমেশন বন্ধ রাখতে "" লিখুন। */
  var SEASON = "winter";

  /* নতুন ঋতুর অ্যানিমেশন বানালে তার ফাইলের নাম এখানে যোগ করুন */
  var FILES = {
    "winter": "winter/snow.js"
    // "summer": "summer/summer.js",
    // "monsoon": "monsoon/rain.js",
    // "autumn": "autumn/autumn.js",
    // "late-autumn": "late-autumn/late-autumn.js",
    // "spring": "spring/spring.js"
  };

  var me = document.currentScript;
  if (!me || !FILES[SEASON]) return;
  var s = document.createElement("script");
  s.src = new URL(FILES[SEASON], me.src).href;
  document.head.appendChild(s);
})();
