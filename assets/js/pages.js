(function () {
  "use strict";

  var speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;

  /* ---------- Text a stylist: reviews ---------- */
  if (window.Swiper && document.querySelector(".con-reviews__slider")) {
    new Swiper(".con-reviews__slider", {
      loop: true,
      speed: speed,
      navigation: { prevEl: ".con-reviews__arrow--prev", nextEl: ".con-reviews__arrow--next", addIcons: false },
      pagination: {
        el: ".con-reviews__dots",
        clickable: true,
        renderBullet: function (index, className) {
          return '<button class="' + className + '" type="button" aria-label="Go to review ' + (index + 1) + '"></button>';
        }
      }
    });
  }

  /* ---------- Hair extensions 101: play the video in place ---------- */
  document.querySelectorAll("[data-video]").forEach(function (box) {
    box.addEventListener("click", function () {
      if (!box.dataset.video) {
        var note = box.nextElementSibling;
        note.textContent = "No video yet. Put its address in data-video in the HTML.";
        note.hidden = false;
        return;
      }
      var player = document.createElement("div");
      var video = document.createElement("video");
      player.className = box.className;
      video.src = box.dataset.video;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      player.appendChild(video);
      box.replaceWith(player);
      video.focus();
    });
  });
})();
