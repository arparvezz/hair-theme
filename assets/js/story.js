(function () {
  "use strict";

  if (!window.Swiper) return;

  var speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;

  new Swiper(".guides__slider", { slidesPerView: "auto", speed: speed, watchOverflow: true });

  new Swiper(".loved__slider", {
    slidesPerView: "auto",
    speed: speed,
    watchOverflow: true,
    navigation: { prevEl: ".loved__arrow--prev", nextEl: ".loved__arrow--next", addIcons: false }
  });
})();
