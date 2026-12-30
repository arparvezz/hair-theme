(function () {
  "use strict";

  var root = document.querySelector("[data-product]");
  if (!root) return;

  var speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;

  /* ---------- Gallery ---------- */
  var mainImage = root.querySelector(".gallery__main");
  var thumbs = root.querySelector(".gallery__thumbs");
  var more = root.querySelector(".gallery__more");

  function showImage(button) {
    mainImage.src = button.dataset.image;
    mainImage.alt = button.dataset.alt;
    thumbs.querySelectorAll("button").forEach(function (item) {
      if (item === button) item.setAttribute("aria-current", "true"); else item.removeAttribute("aria-current");
    });
  }

  thumbs.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (button) showImage(button);
  });

  function atEnd() { return thumbs.scrollTop + thumbs.clientHeight >= thumbs.scrollHeight - 4; }

  thumbs.addEventListener("scroll", function () {
    more.classList.toggle("is-end", atEnd());
    more.setAttribute("aria-label", atEnd() ? "Back to first images" : "Show more images");
  });

  more.addEventListener("click", function () {
    var step = thumbs.children[1].offsetTop - thumbs.children[0].offsetTop;
    thumbs.scrollTo({ top: atEnd() ? 0 : thumbs.scrollTop + step, behavior: speed ? "smooth" : "auto" });
  });

  /* ---------- Color and length ---------- */
  var form = root.querySelector(".options");

  function money(value) { return "$" + (value % 1 ? value.toFixed(2) : value); }

  function update(event) {
    var color = form.querySelector('[name="color"]:checked');
    var length = form.querySelector('[name="length"]:checked');
    var price = Number(length.dataset[color.dataset.tier]);
    var title = length.value + '" Seamless ' + color.dataset.label + " Clip-Ins (" + length.dataset.weight + "g)";

    document.querySelectorAll("[data-title]").forEach(function (node) {
      var name = document.createElement("span"); // keeps "Clip-Ins" on one line
      name.className = "nowrap";
      name.textContent = "Clip-Ins";
      node.replaceChildren(title.split(name.textContent)[0], name, title.split(name.textContent)[1]);
    });
    root.querySelector("[data-color-name]").textContent = color.dataset.label;
    root.querySelector("[data-length-name]").textContent = length.value + '"';
    root.querySelector("[data-price]").textContent = money(price);
    root.querySelector("[data-installment]").textContent = "$" + (price / 4).toFixed(2);

    if (event && event.target.name === "color") {
      var first = thumbs.querySelector("button");
      var image = color.value === "off-black" ? "assets/images/product-main.webp" : "assets/images/swatch-" + color.value + ".webp";
      first.dataset.image = image;
      first.dataset.alt = "Close-up of " + color.dataset.label.toLowerCase() + " hair";
      first.querySelector("img").src = image;
      showImage(first);
    }
  }

  form.addEventListener("change", update);
  update(); // keeps the page right when the browser restores an earlier choice

  /* ---------- Add to bag (see bag.js) ---------- */
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    window.Bag.add({
      title: document.getElementById("product-title").textContent,
      price: Number(root.querySelector("[data-price]").textContent.replace("$", "")),
      image: thumbs.querySelector("button").dataset.image
    });
  });

  document.querySelector(".sticky-bag").addEventListener("click", function () { form.requestSubmit(); });

  /* ---------- Before / after ---------- */
  document.querySelectorAll(".compare").forEach(function (box) {
    var range = box.querySelector("input"); // keyboard and screen readers
    var line = box.querySelector(".compare__line"); // mouse and touch

    function split(value) {
      range.value = Math.max(0, Math.min(100, value));
      box.style.setProperty("--split", range.value + "%");
    }

    range.addEventListener("input", function () { split(Number(range.value)); });
    line.addEventListener("pointerdown", function (event) {
      event.preventDefault();
      line.setPointerCapture(event.pointerId);
    });
    line.addEventListener("pointermove", function (event) {
      if (!line.hasPointerCapture(event.pointerId)) return;
      var area = box.getBoundingClientRect();
      split((event.clientX - area.left) / area.width * 100);
    });
  });

  /* ---------- Sliders ---------- */
  if (!window.Swiper) return;

  function slider(element, options) {
    return new Swiper(element, Object.assign({ slidesPerView: "auto", speed: speed, watchOverflow: true, observer: true, observeParents: true }, options));
  }

  function arrows(wrap, name) {
    return { navigation: { prevEl: wrap.querySelector("." + name + "--prev"), nextEl: wrap.querySelector("." + name + "--next"), addIcons: false } };
  }

  document.querySelectorAll(".picks__carousel").forEach(function (wrap) {
    slider(wrap.querySelector(".swiper"), arrows(wrap, "picks__arrow"));
  });
  document.querySelectorAll(".pairs__panel").forEach(function (wrap) {
    slider(wrap.querySelector(".swiper"), arrows(wrap, "pairs__arrow"));
  });
  slider(".results__slider");
  slider(".guides__slider");
})();
