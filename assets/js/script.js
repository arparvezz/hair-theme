(function () {
  "use strict";

  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Announcement slider ---------- */
  if (window.Swiper) {
    new Swiper(".announcement__slider", {
      loop: true,
      speed: reduceMotion ? 0 : 500,
      autoplay: reduceMotion ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: {
        prevEl: ".announcement__arrow--prev",
        nextEl: ".announcement__arrow--next",
        addIcons: false
      }
    });
  }

  /* ---------- Shop by method: slider + filters ---------- */
  var methodSlider = null;
  var methodCards = document.querySelectorAll(".method-card");
  var pills = document.querySelectorAll(".methods__filters .pill");

  if (window.Swiper) {
    methodSlider = new Swiper(".methods__slider", {
      slidesPerView: "auto", // card width and gap are set in style.css
      speed: reduceMotion ? 0 : 450,
      watchOverflow: true,
      navigation: {
        prevEl: ".round-arrow--prev",
        nextEl: ".round-arrow--next",
        addIcons: false
      }
    });
  }

  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var filter = pill.dataset.filter;

      pills.forEach(function (item) {
        var active = item === pill;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      methodCards.forEach(function (card) {
        card.hidden = filter !== "all" && card.dataset.tags.split(" ").indexOf(filter) === -1;
      });

      if (methodSlider) {
        methodSlider.update();
        methodSlider.slideTo(0, 0);
      }
    });
  });

  /* ---------- Corner offer ribbon (stays closed until the tab is closed) ---------- */
  var ribbon = document.querySelector("[data-offer-ribbon]");

  try { ribbon.hidden = sessionStorage.getItem("offerClosed") === "1"; } catch (e) {}

  ribbon.querySelector(".offer-ribbon__close").addEventListener("click", function () {
    ribbon.hidden = true;
    try { sessionStorage.setItem("offerClosed", "1"); } catch (e) {}
  });

  /* ---------- Search panel ---------- */
  var searchToggle = document.querySelector("[data-search-toggle]");
  var searchPanel = document.getElementById("search-panel");

  function setSearch(open) {
    searchPanel.hidden = !open;
    searchToggle.setAttribute("aria-expanded", String(open));
    if (open) searchPanel.querySelector("input").focus();
  }

  searchToggle.addEventListener("click", function () {
    setMenu(false);
    setSearch(searchPanel.hidden);
  });

  /* ---------- Mobile menu ---------- */
  var header = document.querySelector(".header");
  var menuToggle = document.querySelector(".header__toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (open) header.scrollIntoView();
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menuToggle.addEventListener("click", function () {
    setSearch(false);
    setMenu(!body.classList.contains("menu-open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });

  window.matchMedia("(min-width: 1100px)").addEventListener("change", function (event) {
    if (event.matches) setMenu(false);
  });

  /* ---------- Escape closes whatever is open ---------- */
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (body.classList.contains("menu-open")) { setMenu(false); menuToggle.focus(); }
    if (!searchPanel.hidden) { setSearch(false); searchToggle.focus(); }
  });
})();
