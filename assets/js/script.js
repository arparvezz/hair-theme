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

  if (window.Swiper && document.querySelector(".methods__slider")) {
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
  if (window.Swiper && document.querySelector(".stats__slider")) {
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
  if (window.Swiper && document.querySelector(".videos__slider")) {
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

  if (videos) {
    var pauseButton = videos.querySelector(".videos__pause");
    var setPaused = function (paused) {
      videos.classList.toggle("is-paused", paused);
      pauseButton.setAttribute("aria-pressed", String(paused));
      pauseButton.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
      videos.querySelectorAll("video").forEach(function (video) {
        if (paused) video.pause(); else video.play().catch(function () {});
      });
    };

    if (reduceMotion) setPaused(true);

    pauseButton.addEventListener("click", function () {
      setPaused(!videos.classList.contains("is-paused"));
    });
  }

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

  /* ---------- Forms: newsletter, offer and contact form ---------- */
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

  document.querySelectorAll("[data-signup]").forEach(function (form) {
    var status = form.querySelector(".signup__status");

    form.addEventListener("submit", function (event) {
      var invalid = Array.from(form.querySelectorAll("[required]")).filter(showError);
      status.textContent = "";

      if (invalid.length) {
        event.preventDefault();
        invalid[0].focus();
      } else if (form.getAttribute("action") === "#") {
        event.preventDefault();
        status.textContent = "This form is not connected yet. Set its action in the HTML.";
      }
    });

    form.addEventListener("change", function (event) {
      if (event.target.required && event.target.getAttribute("aria-invalid") === "true") showError(event.target);
    });
  });

  document.querySelector("[data-year]").textContent = new Date().getFullYear();

  /* ---------- Corner offer ribbon (stays closed until the tab is closed) ---------- */
  var ribbon = document.querySelector("[data-offer-ribbon]");

  if (ribbon) {
    try { ribbon.hidden = sessionStorage.getItem("offerClosed") === "1"; } catch (e) {}

    ribbon.querySelector(".offer-ribbon__close").addEventListener("click", function () {
      ribbon.hidden = true;
      try { sessionStorage.setItem("offerClosed", "1"); } catch (e) {}
    });
  }

  /* ---------- "Text a Hair Stylist" card ---------- */
  var stylistTab = document.querySelector(".side-tab");
  var stylistCard = document.getElementById("stylist-card");

  if (stylistTab && stylistCard) {
    var showStylist = function (open) {
      stylistCard.hidden = !open;
      stylistTab.setAttribute("aria-expanded", String(open));
      try { sessionStorage.setItem("stylistSeen", "1"); } catch (e) {}
    };
    var closeStylist = function () { showStylist(false); stylistTab.focus(); };

    stylistTab.addEventListener("click", function () { showStylist(stylistCard.hidden); });
    stylistCard.querySelector(".stylist-card__close").addEventListener("click", closeStylist);
    stylistCard.querySelector(".stylist-card__later").addEventListener("click", closeStylist);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !stylistCard.hidden && !document.querySelector("dialog[open]")) closeStylist();
    });

    var seen = true;
    try { seen = sessionStorage.getItem("stylistSeen") === "1"; } catch (e) {}
    if (!seen && stylistCard.hasAttribute("data-auto") && window.matchMedia("(min-width: 1100px)").matches) {
      setTimeout(function () {
        if (stylistCard.hidden && !document.querySelector("dialog[open]")) showStylist(true);
      }, 3000);
    }
  }

  /* ---------- Mobile menu ---------- */
  var header = document.querySelector(".header");
  var menuToggle = document.querySelector(".header__toggle");
  var nav = document.getElementById("site-nav");

  if (!header || !nav) return; // gift card and password pages have no menu

  function setMenu(open) {
    if (open) header.scrollIntoView();
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  menuToggle.addEventListener("click", function () {
    setMenu(!body.classList.contains("menu-open"));
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });

  nav.querySelectorAll(".nav__more").forEach(function (button) {
    button.addEventListener("click", function () {
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
    });
  });

  window.matchMedia("(min-width: 1100px)").addEventListener("change", function (event) {
    if (event.matches) setMenu(false);
  });

  /* ---------- Escape closes the menu ---------- */
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (body.classList.contains("menu-open")) { setMenu(false); menuToggle.focus(); }
  });
})();
