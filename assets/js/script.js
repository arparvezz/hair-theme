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

  /* ---------- Stats and bestsellers: swipe on phones, static on larger screens ---------- */
  if (window.Swiper) {
    new Swiper(".stats__slider", {
      slidesPerView: "auto",
      speed: reduceMotion ? 0 : 400,
      watchOverflow: true,
      pagination: { el: ".stats__dots", clickable: true, bulletElement: "button" }
    });

    new Swiper(".best__slider", {
      slidesPerView: "auto",
      speed: reduceMotion ? 0 : 400,
      watchOverflow: true
    });
  }

  /* ---------- Footer link groups (phones) ---------- */
  var phone = window.matchMedia("(max-width: 767px)");

  document.querySelectorAll(".footer__col button").forEach(function (button) {
    function sync() { button.disabled = !phone.matches; }
    sync();
    phone.addEventListener("change", sync);

    button.addEventListener("click", function () {
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
    });
  });

  /* ---------- Video carousel ---------- */
  if (window.Swiper) {
    new Swiper(".videos__slider", {
      slidesPerView: "auto",
      slidesPerGroup: 1,
      speed: reduceMotion ? 0 : 450,
      watchOverflow: true,
      navigation: {
        prevEl: ".videos__arrow--prev",
        nextEl: ".videos__arrow--next",
        addIcons: false
      }
    });
  }

  var videos = document.querySelector(".videos");
  var pauseButton = document.querySelector(".videos__pause");

  function setPaused(paused) {
    videos.classList.toggle("is-paused", paused);
    pauseButton.setAttribute("aria-pressed", String(paused));
    pauseButton.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
    videos.querySelectorAll("video").forEach(function (video) {
      if (paused) video.pause(); else video.play().catch(function () {});
    });
  }

  if (reduceMotion) setPaused(true);

  pauseButton.addEventListener("click", function () {
    setPaused(!videos.classList.contains("is-paused"));
  });

  /* ---------- Tabs (shop by shade, press quotes) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (list) {
    var tabs = Array.from(list.querySelectorAll('[role="tab"]'));

    function select(tab) {
      tabs.forEach(function (item) {
        var active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
        document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
      });
    }

    list.addEventListener("click", function (event) {
      var tab = event.target.closest('[role="tab"]');
      if (tab) select(tab);
    });

    list.addEventListener("keydown", function (event) {
      var step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      var next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });

  /* ---------- Newsletter form ---------- */
  var signup = document.querySelector("[data-signup]");
  var signupStatus = signup.querySelector(".signup__status");

  function showError(field) {
    var wrap = field.closest(".signup__field");
    var old = wrap.querySelector(".signup__error");
    if (old) old.remove();

    var invalid = !field.checkValidity();
    wrap.classList.toggle("has-error", invalid);
    field.setAttribute("aria-invalid", String(invalid));
    field.removeAttribute("aria-describedby");
    if (!invalid) return false;

    var message = document.createElement("span");
    message.className = "signup__error";
    message.id = field.id + "-error";
    message.textContent = field.validity.valueMissing ? "This field is required" : "Enter a valid e-mail address";
    wrap.appendChild(message);
    field.setAttribute("aria-describedby", message.id);
    return true;
  }

  signup.addEventListener("submit", function (event) {
    var invalid = Array.from(signup.querySelectorAll("[required]")).filter(showError);
    signupStatus.textContent = "";

    if (invalid.length) {
      event.preventDefault();
      invalid[0].focus();
    } else if (signup.getAttribute("action") === "#") {
      event.preventDefault();
      signupStatus.textContent = "This form is not connected yet. Set its action in index.html.";
    }
  });

  signup.addEventListener("change", function (event) {
    if (event.target.required && event.target.getAttribute("aria-invalid") === "true") showError(event.target);
  });

  document.querySelector("[data-year]").textContent = new Date().getFullYear();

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
