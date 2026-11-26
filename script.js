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

  /* ---- Formulaire de contact (Web3Forms) ---- */
  var contactForm = document.querySelector("#contact-form");

  if (contactForm) {
    var accessKey = contactForm.elements.namedItem("access_key");
    var submitButton = contactForm.querySelector(".contact-submit");
    var submitLabel = contactForm.querySelector(".form-submit-label");
    var status = contactForm.querySelector(".form-status");
    var fields = [
      { input: contactForm.elements.namedItem("name"), emptyMessage: "Indiquez votre nom et prénom." },
      { input: contactForm.elements.namedItem("email"), emptyMessage: "Indiquez votre adresse e-mail." },
      { input: contactForm.elements.namedItem("message"), emptyMessage: "Parlez-nous de votre projet." }
    ];

    var setStatus = function (message, state) {
      status.textContent = message;
      status.dataset.state = state || "";
    };

    var getError = function (field) {
      if (!field.input.value.trim()) return field.emptyMessage;
      if (field.input.type === "email" && !field.input.checkValidity()) return "Saisissez une adresse e-mail valide.";
      return "";
    };

    var showError = function (field) {
      var message = getError(field);
      document.getElementById(field.input.getAttribute("aria-describedby")).textContent = message;
      if (message) field.input.setAttribute("aria-invalid", "true");
      else field.input.removeAttribute("aria-invalid");
      return !message;
    };

    fields.forEach(function (field) {
      field.input.addEventListener("input", function () {
        if (field.input.hasAttribute("aria-invalid")) showError(field);
      });
    });

    var hasAccessKey = function () {
      return accessKey.value.trim() && accessKey.value !== "YOUR_WEB3FORMS_ACCESS_KEY";
    };

    if (!hasAccessKey()) {
      submitButton.disabled = true;
      setStatus("Le formulaire sera bientôt disponible. En attendant, écrivez-nous à contact@nexeria.io.", "unavailable");
    }

    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (submitButton.disabled) return;

      var firstInvalid = null;
      fields.forEach(function (field) {
        field.input.value = field.input.value.trim();
        if (!showError(field) && !firstInvalid) firstInvalid = field.input;
      });
      if (firstInvalid) {
        setStatus("Vérifiez les champs indiqués.", "error");
        firstInvalid.focus();
        return;
      }

      if (!hasAccessKey()) {
        setStatus("Le formulaire n’est pas encore disponible. Écrivez-nous à contact@nexeria.io.", "unavailable");
        return;
      }

      var data = Object.fromEntries(new FormData(contactForm));
      data.phone = data.phone.trim();
      if (!data.phone) delete data.phone;
      submitButton.disabled = true;
      submitLabel.textContent = "Envoi en cours…";
      setStatus("Envoi de votre message…", "pending");

      try {
        var response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data)
        });
        var result = await response.json();
        if (!response.ok || result.success !== true) throw new Error("Web3Forms a refusé le message.");
        contactForm.reset();
        setStatus("Merci, votre message a bien été envoyé. Nous vous répondrons bientôt.", "success");
      } catch (error) {
        setStatus("L’envoi a échoué. Réessayez ou écrivez-nous à contact@nexeria.io.", "error");
      } finally {
        submitLabel.textContent = "Envoyer mon message";
        submitButton.disabled = false;
      }
    });
  }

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
