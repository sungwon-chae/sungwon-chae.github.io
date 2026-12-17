(function () {
  var root = document.documentElement;

  // ---------- Light / dark theme ----------
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
    });
  }

  // ---------- Mobile navigation ----------
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ---------- Active section in the navbar ----------
  var anchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          anchors.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    anchors.forEach(function (a) {
      var section = document.querySelector(a.getAttribute("href"));
      if (section) observer.observe(section);
    });
  }

  // ---------- Abstract / BibTeX panels ----------
  document.querySelectorAll(".pub-btn[data-panel]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var body = btn.closest(".pub-body");
      var name = btn.getAttribute("data-panel");
      body.querySelectorAll(".pub-btn[data-panel]").forEach(function (other) {
        var panel = body.querySelector('.pub-panel[data-panel="' + other.getAttribute("data-panel") + '"]');
        var open = other === btn && other.getAttribute("aria-expanded") !== "true";
        other.setAttribute("aria-expanded", open ? "true" : "false");
        if (panel) panel.hidden = !open;
      });
    });
  });

  // ---------- Copy BibTeX ----------
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy") ? resolve() : reject();
      } catch (e) {
        reject(e);
      }
      document.body.removeChild(ta);
    });
  }

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    var label = btn.querySelector("span");
    btn.addEventListener("click", function () {
      var code = btn.parentElement.querySelector("code");
      copyText(code.textContent).then(
        function () {
          btn.classList.add("copied");
          label.textContent = "Copied";
          setTimeout(function () {
            btn.classList.remove("copied");
            label.textContent = "Copy";
          }, 1600);
        },
        function () {
          label.textContent = "Select & copy";
        }
      );
    });
  });

  // ---------- Figure viewer ----------
  var box = document.getElementById("lightbox");
  if (box) {
    var boxImg = box.querySelector("img");
    var boxCap = box.querySelector("figcaption");
    var closeBtn = box.querySelector(".lightbox-close");
    var lastFocus = null;

    function openBox(trigger) {
      lastFocus = trigger;
      boxImg.src = trigger.getAttribute("data-full");
      boxImg.alt = trigger.querySelector("img").alt;
      boxCap.textContent = trigger.getAttribute("data-caption") || "";
      box.hidden = false;
      document.body.classList.add("no-scroll");
      closeBtn.focus();
    }

    function closeBox() {
      box.hidden = true;
      document.body.classList.remove("no-scroll");
      boxImg.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    }

    document.querySelectorAll(".thumb[data-full]").forEach(function (t) {
      t.addEventListener("click", function () {
        openBox(t);
      });
    });
    box.addEventListener("click", closeBox);
    document.addEventListener("keydown", function (e) {
      if (!box.hidden && (e.key === "Escape" || e.key === "Tab")) {
        e.preventDefault();
        if (e.key === "Escape") closeBox();
      }
    });
  }
})();
