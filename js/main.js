(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var panel = document.getElementById("nav-panel");
  var year = document.getElementById("year");
  var menuTimer = 0;

  if (year) year.textContent = String(new Date().getFullYear());

  if (header && !document.body.classList.contains("subpage")) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function setMenu(open) {
    if (!toggle || !panel || !header) return;
    window.clearTimeout(menuTimer);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    var label = toggle.querySelector(".sr-only");
    if (label) label.textContent = open ? "Close menu" : "Open menu";
    document.body.classList.toggle("nav-open", open);
    header.classList.toggle("is-open", open);
    if (open) {
      panel.removeAttribute("inert");
      panel.classList.add("is-open");
      var first = panel.querySelector("a");
      if (first) first.focus();
    } else {
      panel.classList.remove("is-open");
      menuTimer = window.setTimeout(function () {
        panel.setAttribute("inert", "");
      }, 480);
    }
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
    });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860 && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
      }
    });
  }

  var form = document.getElementById("contact-form");
  if (!form) return;

  var alertBox = document.getElementById("form-alert");
  var success = document.getElementById("form-success");
  var sendHeading = document.getElementById("send-heading");
  var emailTo = form.getAttribute("data-email") || "hello@skillstackmedia.com";

  var messages = {
    name: "Please enter your name.",
    email: "Please enter a valid email address.",
    audience: "Please tell us whether you are a company or a creator.",
    need: "Please choose the kind of help you want.",
    message: "Please tell us a little about the accounts.",
    consent: "Please confirm you have read the privacy policy."
  };

  form.setAttribute("novalidate", "");

  function fieldOf(el) {
    return el.closest(".field, .check");
  }

  function clearField(el) {
    var field = fieldOf(el);
    if (!field) return;
    field.classList.remove("is-invalid");
    el.removeAttribute("aria-invalid");
    var error = field.querySelector(".field-error");
    if (error) error.textContent = "";
  }

  function markInvalid(el, message) {
    var field = fieldOf(el);
    if (!field) return;
    field.classList.add("is-invalid");
    el.setAttribute("aria-invalid", "true");
    var error = field.querySelector(".field-error");
    if (error) error.textContent = message;
  }

  form.addEventListener("input", function (event) {
    var el = event.target;
    if (!el.name || !messages[el.name]) return;
    if (el.type !== "checkbox" && typeof el.value === "string") {
      /* keep the typed value; validity is checked on submit */
    }
    if (el.checkValidity()) clearField(el);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    ["name", "email", "phone", "message"].forEach(function (name) {
      var el = form.elements[name];
      if (el && typeof el.value === "string") el.value = el.value.trim();
    });

    var firstInvalid = null;
    Object.keys(messages).forEach(function (name) {
      var el = form.elements[name];
      if (!el) return;
      if (el.checkValidity()) {
        clearField(el);
      } else {
        markInvalid(el, messages[name]);
        if (!firstInvalid) firstInvalid = el;
      }
    });

    if (firstInvalid) {
      alertBox.textContent = "Check the highlighted fields and try again.";
      alertBox.hidden = false;
      firstInvalid.focus();
      return;
    }

    alertBox.hidden = true;
    var name = form.elements.name.value;
    if (form.elements.company_website.value) {
      showSuccess(name);
      return;
    }

    var lines = [
      "Name: " + name,
      "Email: " + form.elements.email.value,
      "Phone: " + (form.elements.phone.value || "Not provided"),
      "I am: " + form.elements.audience.value,
      "Help needed: " + form.elements.need.value,
      "",
      form.elements.message.value
    ];
    var subject = "Social media inquiry from " + name;
    window.location.href = "mailto:" + emailTo + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    showSuccess(name);
  });

  function showSuccess(name) {
    form.hidden = true;
    if (sendHeading) sendHeading.hidden = true;
    success.hidden = false;
    var nameSlot = document.getElementById("success-name");
    if (nameSlot) nameSlot.textContent = name;
    success.focus();
  }

  var reset = document.getElementById("reset-form");
  if (reset) {
    reset.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      success.hidden = true;
      if (sendHeading) sendHeading.hidden = false;
      alertBox.hidden = true;
      form.querySelectorAll(".is-invalid").forEach(function (field) {
        field.classList.remove("is-invalid");
      });
      form.querySelectorAll("[aria-invalid]").forEach(function (el) {
        el.removeAttribute("aria-invalid");
      });
      form.querySelectorAll(".field-error").forEach(function (error) {
        error.textContent = "";
      });
      form.elements.name.focus();
    });
  }
})();
