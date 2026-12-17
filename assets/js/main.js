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
    var closeMenu = function () {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    // Tap outside the bar, or press Escape, to fold the menu.
    document.addEventListener("click", function (e) {
      if (navLinks.classList.contains("open") && !e.target.closest(".nav-toggle, #nav-links")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  // ---------- Active section in the navbar ----------
  var anchors = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  function setActive(id) {
    anchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + id);
    });
  }

  // After a nav click, keep the clicked item highlighted until the scroll settles.
  var lockUntil = 0;
  anchors.forEach(function (a) {
    a.addEventListener("click", function () {
      lockUntil = Date.now() + 1200;
      setActive(a.getAttribute("href").slice(1));
    });
  });

  function atBottom() {
    return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        if (Date.now() < lockUntil || atBottom()) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    anchors.forEach(function (a) {
      var section = document.querySelector(a.getAttribute("href"));
      if (section) observer.observe(section);
    });

    // The last section is short and may never reach the observer band:
    // highlight it once the page is scrolled to the bottom.
    var lastHref = anchors.length ? anchors[anchors.length - 1].getAttribute("href") : null;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        if (Date.now() < lockUntil) return;
        if (lastHref && atBottom()) setActive(lastHref.slice(1));
      });
    }, { passive: true });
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
