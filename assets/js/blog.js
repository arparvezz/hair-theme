(function () {
  "use strict";

  var speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;

  function dots(el) { return { el: el, clickable: true, bulletElement: "button" }; }

  /* ---------- Blog: big slider and categories ---------- */
  if (window.Swiper && document.querySelector(".blog-hero__slider")) {
    new Swiper(".blog-hero__slider", {
      slidesPerView: "auto", // slide width and gap are set in blog.css
      rewind: true,
      speed: speed,
      navigation: { prevEl: ".blog-arrow--prev", nextEl: ".blog-arrow--next", addIcons: false },
      pagination: dots(".blog-hero__dots")
    });

    new Swiper(".blog-cats", { slidesPerView: "auto", speed: speed, watchOverflow: true });
  }

  /* ---------- Card rows: a grid on large screens, a slider on phones ---------- */
  var phone = window.matchMedia("(max-width: 767px)");

  if (window.Swiper) {
    document.querySelectorAll("[data-phone-slider]").forEach(function (box) {
      var slider = null;

      function sync() {
        if (phone.matches && !slider) {
          slider = new Swiper(box, {
            slidesPerView: "auto",
            slidesPerGroup: Number(box.dataset.phoneSlider) || 1, // cards moved per swipe
            speed: speed,
            watchOverflow: true,
            pagination: dots(box.querySelector(".blog-dots"))
          });
        } else if (!phone.matches && slider) {
          slider.destroy(true, true);
          slider = null;
        }
      }

      sync();
      phone.addEventListener("change", sync);
    });
  }

  /* ---------- Blog: blog.html?q=waves and blog.html?tag=care ---------- */
  var results = document.querySelector("[data-blog-results]");

  if (results) {
    var params = new URLSearchParams(location.search);
    var query = (params.get("q") || "").trim();
    var tag = params.get("tag") || "";

    if (query || tag) {
      var cards = results.querySelectorAll("[data-tags]");
      var current = document.querySelector('.blog-cat[data-tag="' + CSS.escape(tag) + '"]');
      var words = query.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;

      cards.forEach(function (card) {
        var text = (card.textContent + " " + card.dataset.tags).toLowerCase();
        var match = words.every(function (word) { return text.indexOf(word) !== -1; });
        if (tag && tag !== "all") match = match && card.dataset.tags.split(" ").indexOf(tag) !== -1;
        card.hidden = !match;
        if (match) shown += 1;
      });

      var title = query ? "Results for \u201c" + query + "\u201d" : current ? current.textContent.trim() : "All Posts";
      results.querySelector("[data-results-title]").textContent = title;
      results.querySelector(".blog-results__empty").hidden = shown > 0;
      if (current) current.setAttribute("aria-current", "page");
      document.getElementById("blog-q").value = query;
      document.title = title + " | Your Brand";
      document.querySelectorAll("[data-blog-home]").forEach(function (part) { part.hidden = true; });
      results.hidden = false;
    }
  }

  var categoryMenu = document.querySelector("[data-category-menu]");

  if (categoryMenu) {
    categoryMenu.addEventListener("change", function () {
      if (categoryMenu.value) location.href = "blog.html?tag=" + categoryMenu.value;
    });
  }

  /* ---------- Copying text ---------- */
  function copy(text, status, done) {
    function fallback() {
      var field = document.createElement("textarea");
      field.value = text;
      field.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(field);
      field.select();
      var worked = document.execCommand("copy");
      field.remove();
      status.textContent = worked ? done : "Could not copy. Please copy it by hand.";
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { status.textContent = done; }, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- Article: share buttons ---------- */
  var share = document.querySelector(".share");

  if (share) {
    var url = encodeURIComponent(location.href);
    var heading = encodeURIComponent(document.querySelector("h1").textContent);

    share.querySelector('[data-share="facebook"]').href += "?u=" + url;
    share.querySelector('[data-share="pinterest"]').href += "?url=" + url + "&description=" + heading;
    share.querySelector('[data-share="mail"]').href = "mailto:?subject=" + heading + "&body=" + url;
    share.querySelector('[data-share="copy"]').addEventListener("click", function () {
      copy(location.href, share.querySelector(".share__status"), "Link copied");
    });
  }

  /* ---------- Article: play the video in place ---------- */
  document.querySelectorAll("[data-video]").forEach(function (box) {
    box.addEventListener("click", function () {
      if (!box.dataset.video) {
        var note = box.nextElementSibling;
        note.textContent = "No video yet. Put its address in data-video in the HTML.";
        note.hidden = false;
        return;
      }
      var video = document.createElement("video");
      video.className = box.className;
      video.src = box.dataset.video;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      box.replaceWith(video);
      video.focus();
    });
  });

  /* ---------- FAQ: search, and links that open an answer ---------- */
  var faqSearch = document.querySelector("[data-faq-search]");

  if (faqSearch) {
    var input = faqSearch.querySelector("input");
    var home = document.querySelector("[data-faq-home]");
    var note = document.querySelector(".faq-status");

    var filter = function () {
      var terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      var found = 0;

      document.querySelectorAll(".faq-group").forEach(function (group) {
        var any = false;
        group.querySelectorAll("details").forEach(function (item) {
          var text = item.textContent.toLowerCase();
          var match = terms.every(function (term) { return text.indexOf(term) !== -1; });
          item.hidden = !match;
          if (match) { any = true; found += 1; }
        });
        group.hidden = !any;
      });

      home.hidden = terms.length > 0;
      note.textContent = !terms.length ? "" : found ? found + (found === 1 ? " answer" : " answers") : "Nothing found. Try another word.";
    };

    input.addEventListener("input", filter);
    faqSearch.addEventListener("submit", function (event) { event.preventDefault(); filter(); });

    var openAnswer = function () {
      var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target && target.tagName === "DETAILS") { target.open = true; target.scrollIntoView(); }
    };
    window.addEventListener("hashchange", openAnswer);
    openAnswer();
  }

  /* ---------- Gift card ---------- */
  var giftCopy = document.querySelector("[data-gift-copy]");

  if (giftCopy) {
    giftCopy.addEventListener("click", function () {
      copy(document.querySelector("[data-gift-code]").textContent.trim(), document.querySelector(".gift__status"), "Code copied");
    });
    document.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
  }

  /* ---------- Password page: "Enter with password" ---------- */
  document.querySelectorAll("[data-open]").forEach(function (button) {
    var dialog = document.querySelector(button.dataset.open);
    button.addEventListener("click", function () { dialog.showModal(); });
    dialog.addEventListener("click", function (event) {
      var area = dialog.getBoundingClientRect();
      var outside = event.clientX < area.left || event.clientX > area.right || event.clientY < area.top || event.clientY > area.bottom;
      if ((event.target === dialog && outside) || event.target.closest("[data-close]")) dialog.close();
    });
  });
})();
