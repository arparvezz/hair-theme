/* Sample bag + drawers, shared by every page.
   Items are kept in this browser only (localStorage). When the shop goes live,
   replace load/save/add with your cart API and link the Checkout button. */
(function () {
  "use strict";

  var KEY = "bag";
  var drawer = document.getElementById("bag-drawer");
  var search = document.getElementById("search-drawer");
  var list = drawer.querySelector(".bag__items");
  var cart = document.querySelector("[data-cart]"); // only on cart.html
  var empty = drawer.querySelector(".bag__empty");
  var protections = document.querySelectorAll("[data-protection]"); // drawer and cart page stay in step
  var items = load();
  var isProtected = false;
  try { isProtected = localStorage.getItem("bagProtection") === "1"; } catch (e) {}

  /* ---------- Storage ---------- */
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(saved) ? saved.filter(function (item) {
        return item && typeof item.title === "string" && item.price >= 0 && item.qty > 0 && /^assets\/images\/[\w-]+\.webp$/.test(item.image);
      }) : [];
    } catch (e) { return []; }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
  }

  /* ---------- Drawing ---------- */
  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label, text, action, index) {
    var node = make("button", "", text);
    node.type = "button";
    node.dataset.action = action;
    node.dataset.index = index;
    node.setAttribute("aria-label", label);
    return node;
  }

  function row(item, index) {
    var node = make("li", "bag-item");
    var image = make("img");
    image.src = item.image;
    image.alt = "";
    var info = make("div", "bag-item__info", item.title);
    info.appendChild(make("span", "", "$" + (item.price % 1 ? item.price.toFixed(2) : item.price)));
    var qty = make("div", "bag-item__qty");
    var less = button("One less: " + item.title, "\u2212", "less", index);
    less.disabled = item.qty === 1;
    qty.append(less, make("span", "", item.qty), button("One more: " + item.title, "+", "more", index));
    var remove = button("Remove: " + item.title, "", "remove", index);
    remove.className = "bag-item__remove";
    remove.innerHTML = '<svg viewBox="0 0 15 17" aria-hidden="true"><path d="M1 4h13M5 4V1.5h5V4M2.5 4l.7 11.5h8.6L12.5 4"/></svg>';
    node.append(image, info, qty, remove);
    return node;
  }

  /* The wider row on cart.html */
  function cartRow(item, index) {
    var node = make("li", "cart-item");
    var image = make("img");
    image.src = item.image;
    image.alt = "";
    var info = make("div", "cart-item__info", item.title);
    info.appendChild(make("span", "", "$" + item.price.toFixed(2) + " USD"));
    var box = make("div", "cart-item__qty");
    box.appendChild(make("p", "", "Quantity"));
    var qty = make("div", "");
    var less = button("One less: " + item.title, "\u2212", "less", index);
    less.disabled = item.qty === 1;
    qty.append(less, make("span", "", item.qty), button("One more: " + item.title, "+", "more", index));
    box.appendChild(qty);
    var remove = button("Remove: " + item.title, "", "remove", index);
    remove.className = "cart-item__remove";
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>';
    node.append(image, info, box, remove);
    return node;
  }

  function render() {
    var count = 0;
    var sum = 0;
    items.forEach(function (item) { count += item.qty; sum += item.price * item.qty; });
    if (isProtected && count) sum += Number(protections[0].dataset.price);
    protections.forEach(function (input) { input.checked = isProtected; });

    list.replaceChildren.apply(list, items.map(row));
    empty.hidden = count > 0;
    drawer.classList.toggle("is-empty", !count);
    if (cart) {
      var cartList = cart.querySelector(".cart__items");
      cartList.replaceChildren.apply(cartList, items.map(cartRow));
      cart.classList.toggle("is-empty", !count);
    }
    document.querySelectorAll("[data-subtotal]").forEach(function (node) { node.textContent = "$" + sum.toFixed(2); });
    document.querySelectorAll("[data-bag-count]").forEach(function (node) { node.textContent = count; });
    document.querySelectorAll("[data-bag-open]").forEach(function (node) {
      node.setAttribute("aria-label", "Shopping bag, " + count + (count === 1 ? " item" : " items"));
    });
  }

  /* ---------- Changing the bag ---------- */
  function add(product) {
    var same = items.find(function (item) { return item.title === product.title; });
    if (same) same.qty += 1;
    else items.unshift({ title: product.title, price: product.price, image: product.image, qty: 1 });
    save();
    render();
    document.querySelectorAll("dialog[open]").forEach(function (open) { if (open !== drawer) open.close(); });
    if (cart && !drawer.open) return; // the cart page itself already shows the new item
    show(drawer);
    drawer.querySelector(".bag__scroll").scrollTop = 0;
  }

  function change(event) {
    var control = event.target.closest("[data-action]");
    if (!control) return;
    var area = event.currentTarget;
    var index = Number(control.dataset.index);
    var action = control.dataset.action;
    if (action === "more") items[index].qty += 1;
    if (action === "less") items[index].qty -= 1;
    if (action === "remove") items.splice(index, 1);
    save();
    render();
    var next = area.querySelector('[data-action="' + action + '"][data-index="' + index + '"]:not(:disabled)') || area.querySelector("button:not(:disabled)");
    if (!next) next = area === list ? drawer.querySelector("[data-close]") : cart.querySelector(".cart__empty a");
    next.focus();
  }

  list.addEventListener("click", change);
  if (cart) cart.querySelector(".cart__items").addEventListener("click", change);

  protections.forEach(function (input) {
    input.addEventListener("change", function () {
      isProtected = input.checked;
      try { localStorage.setItem("bagProtection", isProtected ? "1" : "0"); } catch (e) {}
      render();
    });
  });

  /* Any [data-add] button adds the product inside its closest [data-item] */
  document.addEventListener("click", function (event) {
    var control = event.target.closest("[data-add]");
    if (!control) return;
    var box = control.closest("[data-item]");
    add({
      title: box.querySelector("h3, h4").textContent.trim(),
      price: Number(box.querySelector("p").textContent.replace(/[^\d.]/g, "")),
      image: box.querySelector("img").getAttribute("src")
    });
  });

  /* ---------- Opening and closing ---------- */
  function show(dialog) { if (!dialog.open) dialog.showModal(); }

  document.querySelectorAll("[data-bag-open]").forEach(function (node) {
    node.addEventListener("click", function () { show(drawer); });
  });

  document.querySelectorAll("[data-search-toggle]").forEach(function (node) {
    node.addEventListener("click", function () {
      show(search);
      search.querySelector("input").focus();
    });
  });

  document.querySelectorAll("dialog").forEach(function (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        var area = dialog.getBoundingClientRect();
        var inside = event.clientX >= area.left && event.clientX <= area.right && event.clientY >= area.top && event.clientY <= area.bottom;
        if (!inside) dialog.close();
      } else if (event.target.closest("[data-close]")) {
        dialog.close();
      }
    });
  });

  /* ---------- Product rows in the drawer and on the cart page ---------- */
  if (window.Swiper) {
    document.querySelectorAll(".bag__slider").forEach(function (element) {
      new Swiper(element, {
        slidesPerView: "auto",
        watchOverflow: true,
        observer: true,
        observeParents: true,
        resizeObserver: true,
        scrollbar: { el: element.querySelector(".bag__scrollbar"), draggable: true }
      });
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === KEY) { items = load(); render(); }
  });

  window.Bag = { add: add };
  render();
})();
