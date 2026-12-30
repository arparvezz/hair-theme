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
  var query = "";

  /* ---------- Filters: options in one group are "or", groups are "and" ---------- */
  function applyFilters() {
    var active = {};
    form.querySelectorAll("input:checked").forEach(function (input) {
      (active[input.name] = active[input.name] || []).push(input.value);
    });

    var groups = Object.keys(active);
    var shown = 0;

    cards.forEach(function (card) {
      var match = groups.every(function (name) {
        var values = card.dataset[name].split(" ");
        return active[name].some(function (value) { return values.indexOf(value) !== -1; });
      });
      card.hidden = !match;
      if (match) shown += 1;
    });

    var count = groups.length ? shown : Number(total);
    counters.forEach(function (counter) {
      counter.textContent = count + (count === 1 ? " product" : " products");
    });
    empty.hidden = shown > 0;
    pagination.hidden = groups.length > 0 || Boolean(query);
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
    dialog.querySelector(".quick-view__price").textContent = card.querySelector(".product-card__price").textContent;
    dialog.querySelector(".quick-view__link").href = card.querySelector(".product-card__title a").href;
    expand(false);
    dialog.showModal();
  });

  readMore.addEventListener("click", function () {
    expand(readMore.getAttribute("aria-expanded") !== "true");
  });

  /* ---------- Search: collection.html?q=words ---------- */
  query = (new URLSearchParams(location.search).get("q") || "").trim();

  if (query) {
    var words = query.toLowerCase().split(/\s+/);
    cards = cards.filter(function (card) {
      var name = title(card).toLowerCase();
      var match = words.every(function (word) { return name.indexOf(word) !== -1; });
      if (!match) card.remove();
      return match;
    });
    var note = root.querySelector(".search-note");
    note.querySelector("span").textContent = query;
    note.hidden = false;
    total = cards.length;
    applyFilters();
    pagination.hidden = true;
  }

  /* ---------- Our picks slider ---------- */
  if (window.Swiper) {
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
