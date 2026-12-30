(function () {
  "use strict";

  var root = document.querySelector("[data-collection]");
  if (!root) return;

  var body = document.body;
  var form = root.querySelector(".filters");
  var grid = root.querySelector(".product-grid");
  var cards = Array.from(grid.children);
  var counters = root.querySelectorAll("[data-count]");
  var total = root.querySelector("[data-total]").dataset.total;
  var empty = root.querySelector(".product-grid__empty");
  var pagination = root.querySelector(".pagination");
  var sorts = root.querySelectorAll("[data-sort]");
  var pageSize = Number(grid.dataset.pageSize) || 0; // only on search.html
  var page = 1;

  /* ---------- Filters: options in one group are "or", groups are "and" ---------- */
  function applyFilters() {
    var active = {};
    form.querySelectorAll("input:checked").forEach(function (input) {
      (active[input.name] = active[input.name] || []).push(input.value);
    });

    var groups = Object.keys(active);
    var shown = 0;
    page = 1;

    cards.forEach(function (card) {
      var match = groups.every(function (name) {
        var values = card.dataset[name].split(" ");
        return active[name].some(function (value) { return values.indexOf(value) !== -1; });
      });
      card.hidden = !match;
      card.dataset.match = match ? "1" : "";
      if (match) shown += 1;
    });

    var count = groups.length ? shown : Number(total);
    counters.forEach(function (counter) {
      counter.textContent = count + (count === 1 ? " product" : " products");
    });
    empty.hidden = shown > 0;
    if (pageSize) showPage(); else pagination.hidden = groups.length > 0;
  }

  /* ---------- Page buttons on the search page ---------- */
  function showPage() {
    var matches = Array.from(grid.children).filter(function (card) { return card.dataset.match; });
    var pages = Math.ceil(matches.length / pageSize);

    matches.forEach(function (card, index) {
      card.hidden = Math.floor(index / pageSize) !== page - 1;
    });

    pagination.hidden = pages < 2;
    pagination.replaceChildren();
    for (var number = 1; number <= pages; number += 1) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = number;
      button.dataset.page = number;
      button.setAttribute("aria-label", "Page " + number);
      if (number === page) button.setAttribute("aria-current", "page");
      pagination.appendChild(button);
    }
  }

  if (pageSize) {
    pagination.addEventListener("click", function (event) {
      var button = event.target.closest("[data-page]");
      if (!button) return;
      page = Number(button.dataset.page);
      showPage();
      root.scrollIntoView();
      pagination.querySelector('[aria-current="page"]').focus({ preventScroll: true });
    });
  }

  form.addEventListener("change", function (event) {
    if (event.target.type === "checkbox") applyFilters();
  });
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  form.addEventListener("reset", function () {
    setTimeout(function () { applySort("featured"); applyFilters(); });
  });
  root.querySelector("[data-clear]").addEventListener("click", function () { form.reset(); });

  /* ---------- Sort ---------- */
  function title(card) { return card.querySelector(".product-card__title").textContent; }

  function applySort(value) {
    var order = {
      "price-asc": function (a, b) { return a.dataset.price - b.dataset.price; },
      "price-desc": function (a, b) { return b.dataset.price - a.dataset.price; },
      "title-asc": function (a, b) { return title(a).localeCompare(title(b)); },
      "title-desc": function (a, b) { return title(b).localeCompare(title(a)); }
    }[value];

    var sorted = order ? cards.slice().sort(order) : cards;
    sorted.forEach(function (card) { grid.appendChild(card); });
    sorts.forEach(function (select) { select.value = value; });
    if (pageSize) { page = 1; showPage(); }
  }

  sorts.forEach(function (select) {
    select.addEventListener("change", function () { applySort(select.value); });
  });

  /* ---------- Open and close filter groups ---------- */
  form.querySelectorAll(".filter-group button").forEach(function (button) {
    button.addEventListener("click", function () {
      button.setAttribute("aria-expanded", String(button.getAttribute("aria-expanded") !== "true"));
    });
  });

  /* ---------- Filter panel (tablet and phone) ---------- */
  var openButton = root.querySelector(".collection__open");

  function setPanel(open) {
    body.classList.toggle("filters-open", open);
    if (open) {
      form.setAttribute("role", "dialog");
      form.setAttribute("aria-modal", "true");
      form.querySelector(".filters__close").focus();
    } else {
      form.removeAttribute("role");
      form.removeAttribute("aria-modal");
    }
  }

  function closePanel() {
    if (!body.classList.contains("filters-open")) return;
    setPanel(false);
    openButton.focus();
  }

  openButton.addEventListener("click", function () { setPanel(true); });
  form.querySelector(".filters__close").addEventListener("click", closePanel);
  form.querySelector(".filters__apply").addEventListener("click", closePanel);

  document.addEventListener("click", function (event) {
    if (body.classList.contains("filters-open") && !form.contains(event.target) && event.target !== openButton) closePanel();
  });

  document.addEventListener("keydown", function (event) {
    if (!body.classList.contains("filters-open")) return;
    if (event.key === "Escape") closePanel();
    if (event.key !== "Tab") return;

    var items = Array.from(form.querySelectorAll("button, select, input")).filter(function (item) { return item.offsetParent; });
    var first = items[0];
    var last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  window.matchMedia("(min-width: 1100px)").addEventListener("change", function (event) {
    if (event.matches) setPanel(false);
  });

  /* ---------- Quick view ---------- */
  var dialog = document.querySelector(".quick-view");
  var text = dialog.querySelector(".quick-view__text");
  var readMore = dialog.querySelector(".quick-view__more");

  function expand(open) {
    text.classList.toggle("is-open", open);
    readMore.setAttribute("aria-expanded", String(open));
    readMore.textContent = open ? "Read less" : "Read more";
  }

  grid.addEventListener("click", function (event) {
    var button = event.target.closest("[data-quick-view]");
    if (!button) return;
    var card = button.closest(".product-card");
    var image = card.querySelector("img");
    var preview = dialog.querySelector("img");
    preview.src = image.getAttribute("src");
    preview.alt = image.alt;
    dialog.querySelector("h3").textContent = title(card);
    dialog.querySelector(".quick-view__price").textContent = (card.querySelector(".product-card__price ins") || card.querySelector(".product-card__price")).textContent;
    dialog.querySelector(".quick-view__link").href = card.querySelector(".product-card__title a").href;
    expand(false);
    dialog.showModal();
  });

  readMore.addEventListener("click", function () {
    expand(readMore.getAttribute("aria-expanded") !== "true");
  });

  /* ---------- Search page: search.html?q=words ---------- */
  var heading = document.querySelector("[data-search-title]");

  if (heading) {
    var query = (new URLSearchParams(location.search).get("q") || "").trim();
    var words = query.toLowerCase().split(/\s+/);

    cards = cards.filter(function (card) {
      var text = (title(card) + " " + card.dataset.keywords).toLowerCase();
      var match = words.every(function (word) { return text.indexOf(word) !== -1; });
      if (!match) card.remove();
      return match;
    });
    total = cards.length;
    applyFilters();

    if (query) {
      heading.textContent = total + (total === 1 ? " result" : " results") + " for \u201c" + query + "\u201d";
      document.title = "Search: " + query + " | " + document.title.split(" | ").pop();
      document.getElementById("search-input").value = query;
    }
  }

  /* ---------- Our picks slider ---------- */
  if (window.Swiper && document.querySelector(".picks__slider")) {
    new Swiper(".picks__slider", {
      slidesPerView: "auto",
      speed: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450,
      watchOverflow: true,
      navigation: {
        prevEl: ".picks__arrow--prev",
        nextEl: ".picks__arrow--next",
        addIcons: false
      }
    });
  }
})();
