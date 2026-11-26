(function () {
  "use strict";

  /* ---- Menu mobile ---- */
  var menuButton = document.querySelector(".menu-toggle");
  var navigation = document.querySelector(".site-nav");

  if (menuButton && navigation) {
    var closeMenu = function () {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Ouvrir le menu");
      navigation.classList.remove("is-open");
    };

    menuButton.addEventListener("click", function () {
      var isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
      navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    var desktop = window.matchMedia("(min-width: 901px)");
    var onChange = function () { if (desktop.matches) closeMenu(); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
  }

  /* ---- Année en cours ---- */
  var year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---- Apparition au défilement ---- */
  var items = document.querySelectorAll("[data-reveal]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("reveal-in"); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal-in");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(function (el) { io.observe(el); });
})();
