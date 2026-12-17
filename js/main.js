(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setStuck() {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 4);
  }

  setStuck();
  window.addEventListener("scroll", setStuck, { passive: true });

  function closeNav() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    nav.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function openNav() {
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    nav.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeNav();
      else openNav();
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 700) closeNav();
    });
  }

  /* Work filters ------------------------------------------------ */
  var filterBar = document.querySelector(".filters");
  var cards = document.querySelectorAll(".work-card");
  var live = document.getElementById("filter-status");

  if (filterBar && cards.length) {
    filterBar.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-filter]");
      if (!btn) return;

      var value = btn.getAttribute("data-filter");
      filterBar.querySelectorAll("[data-filter]").forEach(function (el) {
        el.setAttribute("aria-pressed", el === btn ? "true" : "false");
      });

      var visible = 0;
      cards.forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        var match = value === "all" || tags.indexOf(value) !== -1;
        card.classList.toggle("is-hidden", !match);
        if (match) visible += 1;
      });

      var empty = document.getElementById("empty-state");
      if (empty) {
        if (visible === 0) empty.removeAttribute("hidden");
        else empty.setAttribute("hidden", "");
      }

      if (live) {
        var label = btn.textContent.trim();
        live.textContent =
          visible + " project" + (visible === 1 ? "" : "s") + " shown in " + label + ".";
      }
    });
  }

  /* Lightbox --------------------------------------------------- */
  var stage = document.querySelector("[data-lightbox-root]");
  if (!stage) return;

  var items = Array.prototype.slice.call(
    stage.querySelectorAll("[data-lightbox]")
  );
  if (!items.length) return;

  var dialog = document.createElement("div");
  dialog.className = "lightbox";
  dialog.setAttribute("hidden", "");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML =
    '<button type="button" class="lightbox__close" aria-label="Close">Close</button>' +
    '<button type="button" class="lightbox__prev" aria-label="Previous image">&#8249;</button>' +
    '<img alt="">' +
    '<button type="button" class="lightbox__next" aria-label="Next image">&#8250;</button>' +
    '<p class="lightbox__caption"></p>';
  document.body.appendChild(dialog);

  var imgEl = dialog.querySelector("img");
  var capEl = dialog.querySelector(".lightbox__caption");
  var closeBtn = dialog.querySelector(".lightbox__close");
  var prevBtn = dialog.querySelector(".lightbox__prev");
  var nextBtn = dialog.querySelector(".lightbox__next");
  var index = 0;
  var lastFocus = null;

  function sourceFor(button) {
    var image = button.querySelector("img");
    return {
      src: button.getAttribute("data-full") || (image && image.currentSrc) || (image && image.src),
      alt: image ? image.alt : "",
      caption: button.getAttribute("data-caption") || ""
    };
  }

  function show(i) {
    index = (i + items.length) % items.length;
    var data = sourceFor(items[index]);
    imgEl.src = data.src;
    imgEl.alt = data.alt || "";
    capEl.textContent = data.caption;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    dialog.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function close() {
    dialog.setAttribute("hidden", "");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  items.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      open(i);
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", function () {
    show(index - 1);
  });
  nextBtn.addEventListener("click", function () {
    show(index + 1);
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) close();
  });

  document.addEventListener("keydown", function (event) {
    if (dialog.hasAttribute("hidden")) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
})();
