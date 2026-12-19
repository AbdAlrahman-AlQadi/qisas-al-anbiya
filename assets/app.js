// قصص الأنبياء — تفاعل بسيط: تبويبات + تشغيل الحلقة عند الطلب
(function () {
  "use strict";

  // التبويبات
  var tabs = document.querySelectorAll(".tab");
  var paneEls = document.querySelectorAll(".tabpane");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var name = tab.getAttribute("data-tab");
      tabs.forEach(function (t) { t.classList.toggle("is-on", t === tab); });
      Array.prototype.forEach.call(paneEls, function (p) {
        p.classList.toggle("is-hidden", p.id !== "pane-" + name);
      });
      if (history.replaceState) history.replaceState(null, "", "#" + name);
      var top = document.querySelector(".tabs");
      if (top) window.scrollTo({ top: top.offsetTop - 8, behavior: "smooth" });
    });
  });

  if (location.hash === "#story" || location.hash === "#video") {
    var wanted = location.hash.slice(1);
    var btn = document.querySelector('.tab[data-tab="' + wanted + '"]');
    if (btn) btn.click();
  }

  // تشغيل الحلقة: نحمّل مشغل يوتيوب الرسمي وقت الضغط فقط
  document.querySelectorAll(".ep").forEach(function (ep) {
    var btn = ep.querySelector(".ep-play");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var id = ep.getAttribute("data-video");
      var thumb = ep.querySelector(".ep-thumb");
      if (!id || !thumb) return;
      var frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&hl=ar";
      frame.title = "حلقة من قناة الشيخ نبيل العوضي";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true;
      frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      thumb.innerHTML = "";
      thumb.appendChild(frame);
    });
  });
})();
