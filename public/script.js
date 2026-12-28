
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Theme Initialization (Zero FOUC) ---------- */
  function particleRGB() {
    return root.classList.contains("light") ? "37,99,235" : "96,165,250";
  }

  function applyTheme(mode) {
    if (mode === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
    try {
      localStorage.setItem("sm-theme", mode);
    } catch (e) {}

    var knob = document.querySelector(".theme-switch .knob");
    if (knob) {
      knob.innerHTML =
        mode === "light"
          ? '<i class="fa-solid fa-sun"></i>'
          : '<i class="fa-solid fa-moon"></i>';
    }
  }

  var savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("sm-theme") || "dark";
  } catch (e) {}
  applyTheme(savedTheme);

  /* ---------- Structural-Node & Truss Canvas ---------- */
  var pCanvas, pCtx;
  var pNodes = [];
  var pRAF = null;
  var viewW = 0;
  var viewH = 0;
  var pointer = { x: -9999, y: -9999, active: false };

  function initCanvas() {
    pCanvas = document.getElementById("bg-canvas");
    if (!pCanvas) return;
    pCtx = pCanvas.getContext("2d");
    resizeCanvas();

    window.addEventListener("resize", resizeCanvas, { passive: true });

    if (finePointer && !reduceMotion) {
      window.addEventListener(
        "mousemove",
        function (e) {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
          pointer.active = true;
        },
        { passive: true }
      );
      window.addEventListener(
        "mouseleave",
        function () {
          pointer.active = false;
        },
        { passive: true }
      );
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (pRAF) {
          cancelAnimationFrame(pRAF);
          pRAF = null;
        }
      } else if (!reduceMotion && !pRAF) {
        animateCanvas();
      }
    });

    if (!reduceMotion) {
      animateCanvas();
    } else {
      drawFrame();
    }
  }

  function resizeCanvas() {
    if (!pCanvas || !pCtx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    pCanvas.width = Math.floor(viewW * dpr);
    pCanvas.height = Math.floor(viewH * dpr);
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedNodes();
    if (reduceMotion) drawFrame();
  }

  function seedNodes() {
    var count = Math.min(72, Math.max(24, Math.floor((viewW * viewH) / 18000)));
    pNodes = [];
    for (var i = 0; i < count; i++) {
      pNodes.push({
        x: Math.random() * viewW,
        y: Math.random() * viewH,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: 1.3 + Math.random() * 1.6
      });
    }
  }

  function drawFrame() {
    if (!pCtx) return;
    var rgb = particleRGB();
    var maxDist = viewW < 680 ? 115 : 150;
    pCtx.clearRect(0, 0, viewW, viewH);

    for (var i = 0; i < pNodes.length; i++) {
      var p = pNodes[i];

      pCtx.beginPath();
      pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      pCtx.fillStyle = "rgba(" + rgb + ", 0.48)";
      pCtx.fill();

      for (var j = i + 1; j < pNodes.length; j++) {
        var q = pNodes[j];
        var dx = p.x - q.x;
        var dy = p.y - q.y;
        var distSq = dx * dx + dy * dy;
        if (distSq < maxDist * maxDist) {
          var dist = Math.sqrt(distSq);
          var alpha = 0.16 * (1 - dist / maxDist);
          pCtx.beginPath();
          pCtx.moveTo(p.x, p.y);
          pCtx.lineTo(q.x, q.y);
          pCtx.strokeStyle = "rgba(" + rgb + ", " + alpha.toFixed(3) + ")";
          pCtx.lineWidth = 1;
          pCtx.stroke();
        }
      }

      if (pointer.active) {
        var pdx = p.x - pointer.x;
        var pdy = p.y - pointer.y;
        var pDistSq = pdx * pdx + pdy * pdy;
        if (pDistSq < 190 * 190) {
          var pDist = Math.sqrt(pDistSq);
          var pAlpha = 0.26 * (1 - pDist / 190);
          pCtx.beginPath();
          pCtx.moveTo(p.x, p.y);
          pCtx.lineTo(pointer.x, pointer.y);
          pCtx.strokeStyle = "rgba(" + rgb + ", " + pAlpha.toFixed(3) + ")";
          pCtx.lineWidth = 1;
          pCtx.stroke();
        }
      }
    }
  }

  function animateCanvas() {
    for (var i = 0; i < pNodes.length; i++) {
      var p = pNodes[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > viewW) p.vx *= -1;
      if (p.y < 0 || p.y > viewH) p.vy *= -1;
    }
    drawFrame();
    pRAF = requestAnimationFrame(animateCanvas);
  }

  /* ---------- Active Navigation Link Sync ---------- */
  function normalizePage(href) {
    if (!href) return "";
    try {
      var u = new URL(href, window.location.origin);
      var clean = u.pathname.replace(/\/+$/, "").split("/").pop() || "index.html";
      if (!clean.includes(".")) clean += ".html";
      return clean.toLowerCase() + (u.search || "");
    } catch (e) {
      return "";
    }
  }

  window.syncActiveNav = function () {
    var currentPath =
      window.location.pathname.replace(/\/+$/, "").split("/").pop() ||
      "index.html";
    if (!currentPath.includes(".")) currentPath += ".html";
    var currentFull = currentPath.toLowerCase() + (window.location.search || "");

    document.querySelectorAll(".nav-links a").forEach(function (a) {
      var raw = a.getAttribute("href") || "";
      if (raw.startsWith("#")) return;
      var target = normalizePage(raw);
      var isMatch =
        target === currentFull ||
        (window.location.search === "" && target === currentPath.toLowerCase());
      a.classList.toggle("active", isMatch);
      if (isMatch) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  };

  /* ---------- Staggered Scroll Reveal Engine ---------- */
  var revealIO = null;

  window.observeReveals = function (scope) {
    var rootEl = scope || document;
    var items = rootEl.querySelectorAll(".reveal:not(.in)");
    if (!items.length) return;

    items.forEach(function (el) {
      if (!el.style.getPropertyValue("--delay")) {
        var parent = el.parentElement;
        if (parent) {
          var siblings = Array.prototype.filter.call(
            parent.children,
            function (c) {
              return c.classList && c.classList.contains("reveal");
            }
          );
          var idx = siblings.indexOf(el);
          if (idx > 0 && idx < 12) {
            el.style.setProperty("--delay", Math.min(idx * 55, 360) + "ms");
          }
        }
      }

      if (reduceMotion || !revealIO) {
        el.classList.add("in");
      } else {
        revealIO.observe(el);
      }
    });
  };

  /* ---------- DOM Ready ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("ready");
    applyTheme(root.classList.contains("light") ? "light" : "dark");
    initCanvas();

    /* Inject Scroll Progress Bar & Back-to-Top if absent */
    var progressBar = document.getElementById("scroll-progress");
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.id = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.prepend(progressBar);
    }

    var backTop = document.getElementById("back-to-top");
    if (!backTop) {
      backTop = document.createElement("button");
      backTop.id = "back-to-top";
      backTop.className = "back-to-top";
      backTop.type = "button";
      backTop.setAttribute("aria-label", "Back to top");
      backTop.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
      document.body.appendChild(backTop);
    }

    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    /* Theme Switch Click */
    var themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", function () {
        applyTheme(root.classList.contains("light") ? "dark" : "light");
        if (reduceMotion) drawFrame();
      });
    }

    /* Navigation Drawer & Backdrop */
    var navToggle = document.getElementById("nav-toggle");
    var navLinks = document.getElementById("nav-links");
    var backdrop = document.querySelector(".nav-backdrop");

    if (navToggle && navLinks) {
      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.className = "nav-backdrop";
        document.body.appendChild(backdrop);
      }

      function openMenu() {
        navLinks.classList.add("open");
        backdrop.classList.add("open");
        navToggle.setAttribute("aria-expanded", "true");
        if (window.innerWidth < 720) {
          document.body.classList.add("menu-locked");
        }
      }

      function closeMenu() {
        navLinks.classList.remove("open");
        backdrop.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-locked");
      }

      navToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        if (navLinks.classList.contains("open")) {
          closeMenu();
        } else {
          openMenu();
        }
      });

      backdrop.addEventListener("click", closeMenu);

      navLinks.addEventListener("click", function (e) {
        if (e.target.closest("a")) closeMenu();
      });

      document.addEventListener("click", function (e) {
        if (
          navLinks.classList.contains("open") &&
          !navLinks.contains(e.target) &&
          !navToggle.contains(e.target)
        ) {
          closeMenu();
        }
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && navLinks.classList.contains("open")) {
          closeMenu();
          navToggle.focus();
        }
      });

      window.addEventListener(
        "resize",
        function () {
          if (window.innerWidth >= 1280 && navLinks.classList.contains("open")) {
            closeMenu();
          }
        },
        { passive: true }
      );
    }

    window.syncActiveNav();

    /* Loader Fade-Out */
    function hideLoader() {
      var loader = document.getElementById("loader");
      if (loader && !loader.classList.contains("hidden")) {
        loader.classList.add("hidden");
        setTimeout(function () {
          loader.style.display = "none";
        }, 380);
      }
    }
    if (document.readyState === "complete") {
      hideLoader();
    } else {
      window.addEventListener("load", hideLoader);
      setTimeout(hideLoader, 1200);
    }

    /* Typing Role Effect */
    var typeEl = document.getElementById("hero-role");
    var defaultRoles = [
      "Civil Engineering Student · MEC (DU)",
      "Structural & BIM Design Enthusiast",
      "Engineering Research & Review Writer",
      "Champion — Truss Formers Competition",
      "Youth & Humanitarian Volunteer Leader"
    ];

    if (typeEl) {
      if (reduceMotion) {
        var r0 = (window.PORTFOLIO_ROLES && window.PORTFOLIO_ROLES[0]) || defaultRoles[0];
        typeEl.textContent = r0;
      } else {
        var ri = 0;
        var ci = 0;
        var deleting = false;

        (function tick() {
          var activeRoles =
            window.PORTFOLIO_ROLES && window.PORTFOLIO_ROLES.length
              ? window.PORTFOLIO_ROLES
              : defaultRoles;
          var word = activeRoles[ri % activeRoles.length] || "";
          if (!deleting) {
            ci++;
            if (ci > word.length) {
              deleting = true;
              setTimeout(tick, 1650);
              return;
            }
          } else {
            ci--;
            if (ci < 0) {
              deleting = false;
              ri = (ri + 1) % activeRoles.length;
              ci = 0;
            }
          }
          typeEl.innerHTML =
            word.substring(0, ci) + '<span class="cursor">|</span>';
          setTimeout(tick, deleting ? 32 : 68);
        })();
      }
    }

    /* Scroll Progress, Sticky Nav & Back-to-Top */
    var nav = document.querySelector(".navbar");
    var scrollTicking = false;

    function updateScrollUI() {
      var y = window.scrollY || window.pageYOffset;
      if (nav) nav.classList.toggle("scrolled", y > 28);
      if (backTop) backTop.classList.toggle("visible", y > 420);

      if (progressBar) {
        var docH =
          document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docH > 0 ? Math.min(Math.max(y / docH, 0), 1) : 0;
        progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }
      scrollTicking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!scrollTicking) {
          requestAnimationFrame(updateScrollUI);
          scrollTicking = true;
        }
      },
      { passive: true }
    );
    updateScrollUI();

    /* Scroll Reveal Observer + MutationObserver for CMS Content */
    if ("IntersectionObserver" in window && !reduceMotion) {
      revealIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              revealIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
    }
    window.observeReveals(document);

    /* Animated Counters (Cubic Ease-Out) */
    var counterIO = null;
    function animateCounter(el) {
      if (el.dataset.counted) return;
      el.dataset.counted = "1";
      var target = parseInt(el.getAttribute("data-target"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) {
        el.textContent = target + suffix;
        return;
      }
      var dur = 1250;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      }
      requestAnimationFrame(step);
    }

    if ("IntersectionObserver" in window) {
      counterIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
    }

    window.bindCounters = function (scope) {
      var list = (scope || document).querySelectorAll(".num[data-target]");
      list.forEach(function (el) {
        if (counterIO) counterIO.observe(el);
        else animateCounter(el);
      });
    };
    window.bindCounters(document);

    /* Interactive Card Spotlight & Gentle 3D Tilt (Desktop Pointer Only) */
    if (finePointer && !reduceMotion) {
      document.addEventListener(
        "mousemove",
        function (e) {
          var card = e.target.closest && e.target.closest(".glass");
          if (!card) return;
          var rect = card.getBoundingClientRect();
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          card.style.setProperty("--mx", x + "px");
          card.style.setProperty("--my", y + "px");

          if (card.hasAttribute("data-tilt")) {
            var rx = ((y / rect.height - 0.5) * -4.5).toFixed(2);
            var ry = ((x / rect.width - 0.5) * 4.5).toFixed(2);
            card.style.transform =
              "perspective(900px) rotateX(" +
              rx +
              "deg) rotateY(" +
              ry +
              "deg) translateY(-3px)";
          }
        },
        { passive: true }
      );

      document.querySelectorAll("[data-tilt]").forEach(function (card) {
        card.addEventListener("mouseleave", function () {
          card.style.transform = "";
        });
      });
    }

    /* Category Filter Bars */
    document.querySelectorAll("[data-filter-target]").forEach(function (bar) {
      var targetSel = bar.getAttribute("data-filter-target");
      var container = document.querySelector(targetSel);
      if (!container) return;

      bar.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-filter]");
        if (!btn) return;
        var cat = btn.getAttribute("data-filter");

        bar.querySelectorAll("[data-filter]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });

        container.querySelectorAll("[data-cat]").forEach(function (item) {
          var cats = (item.getAttribute("data-cat") || "").split(/\s+/);
          var match = cat === "all" || cats.indexOf(cat) !== -1;
          item.hidden = !match;
        });
      });
    });

    /* One-Click Copy to Clipboard Buttons */
    document.addEventListener("click", function (e) {
      var copyBtn = e.target.closest && e.target.closest("[data-copy]");
      if (!copyBtn) return;
      var text = copyBtn.getAttribute("data-copy") || "";
      if (!text || !navigator.clipboard) return;
      var orig = copyBtn.dataset.origLabel || copyBtn.textContent;
      copyBtn.dataset.origLabel = orig;
      navigator.clipboard.writeText(text).then(function () {
        copyBtn.textContent = "Copied ✓";
        copyBtn.classList.add("copied");
        setTimeout(function () {
          copyBtn.textContent = orig;
          copyBtn.classList.remove("copied");
        }, 2000);
      });
    });

    /* Backend-Connected Contact Form + WhatsApp Composer */
    var contactForm = document.getElementById("quick-contact-form");
    if (contactForm) {
      var statusNote = document.createElement("p");
      statusNote.style.cssText =
        "margin:12px 0 0;font-size:0.88rem;font-weight:500;display:none";
      contactForm.appendChild(statusNote);

      contactForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameEl = document.getElementById("qc-name");
        var emailEl = document.getElementById("qc-email");
        var topicEl = document.getElementById("qc-topic");
        var msgEl = document.getElementById("qc-message");
        var submitBtn = contactForm.querySelector('button[type="submit"]');

        var name = (nameEl?.value || "").trim();
        var email = (emailEl?.value || "").trim();
        var topic = (topicEl?.value || "Portfolio Inquiry").trim();
        var msg = (msgEl?.value || "").trim();

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';
        }
        statusNote.style.display = "none";

        fetch("/api", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            op: "contact_submit",
            name: name,
            email: email,
            topic: topic,
            message: msg
          })
        })
          .then(function (r) {
            return r.json().then(function (d) {
              if (!r.ok) throw new Error(d.error || "Failed to send");
              return d;
            });
          })
          .then(function () {
            statusNote.textContent =
              "✓ Message sent directly to Sarwar's inbox! Thank you for reaching out.";
            statusNote.style.color = "var(--emerald)";
            statusNote.style.display = "block";
            contactForm.reset();
          })
          .catch(function () {
            var targetMail = window.PORTFOLIO_EMAIL || "mdsmsakib2003@gmail.com";
            var subject = encodeURIComponent(topic + (name ? " — from " + name : ""));
            var body = encodeURIComponent(
              (name ? "Name: " + name + "\n" : "") +
                (email ? "Email: " + email + "\n\n" : "") +
                msg
            );
            window.location.href =
              "mailto:" + targetMail + "?subject=" + subject + "&body=" + body;
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML =
                '<i class="fa-regular fa-paper-plane"></i> Send Message';
            }
          });
      });

      var waBtn = document.getElementById("qc-whatsapp");
      if (waBtn) {
        waBtn.addEventListener("click", function () {
          var name = (document.getElementById("qc-name")?.value || "").trim();
          var topic = (document.getElementById("qc-topic")?.value || "").trim();
          var msg = (document.getElementById("qc-message")?.value || "").trim();
          var text = encodeURIComponent(
            "Hello Sarwar" +
              (name ? ", I'm " + name : "") +
              (topic ? " (" + topic + ")" : "") +
              (msg ? ":\n\n" + msg : "!")
          );
          window.open("https://wa.me/8801521736354?text=" + text, "_blank", "noopener");
        });
      }
    }

    /* Upgraded Touch-Swipeable Lightbox */
    var lightbox = document.getElementById("lightbox");
    var lbImg = document.getElementById("lightbox-img");
    var lbCap = document.getElementById("lightbox-cap");
    var lbCount = document.getElementById("lightbox-count");

    if (lightbox && !lbCount) {
      lbCount = document.createElement("div");
      lbCount.id = "lightbox-count";
      lbCount.className = "lightbox-count";
      lightbox.prepend(lbCount);
    }

    var currentGroup = [];
    var currentIndex = 0;

    function infoOf(shot) {
      var img = shot.querySelector("img");
      return {
        src:
          shot.getAttribute("data-full") ||
          (img ? img.getAttribute("src") : ""),
        title:
          shot.getAttribute("data-title") ||
          (img ? img.getAttribute("alt") : ""),
        link: shot.getAttribute("data-link") || ""
      };
    }

    function renderLightbox() {
      if (!lbImg || !currentGroup.length) return;
      var c = currentGroup[currentIndex];
      lbImg.src = c.src;
      lbImg.alt = c.title || "Enlarged view";

      if (lbCount) {
        lbCount.textContent =
          currentIndex + 1 + " / " + currentGroup.length;
        lbCount.hidden = currentGroup.length <= 1;
      }

      if (!lbCap) return;
      lbCap.innerHTML = "";

      if (c.title) {
        var t = document.createElement("span");
        t.textContent = c.title;
        lbCap.appendChild(t);
      }

      if (/^https?:\/\//i.test(c.link)) {
        var a = document.createElement("a");
        a.href = c.link;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Visit website ↗";
        lbCap.appendChild(a);
      }
    }

    function openLightbox(shot) {
      var grp = shot.getAttribute("data-group") || "";
      var els = grp
        ? Array.prototype.slice.call(
            document.querySelectorAll('.shot[data-group="' + grp + '"]')
          )
        : [shot];
      currentGroup = els.map(infoOf);
      currentIndex = Math.max(0, els.indexOf(shot));
      renderLightbox();
      if (lightbox) {
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
      }
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    function showIndex(delta) {
      if (!currentGroup.length) return;
      currentIndex =
        (currentIndex + delta + currentGroup.length) % currentGroup.length;
      renderLightbox();
    }

    document.addEventListener("click", function (e) {
      var shot = e.target.closest && e.target.closest(".shot");
      if (shot && lightbox) openLightbox(shot);
    });

    var closeBtn = document.getElementById("lightbox-close");
    var prevBtn = document.getElementById("lightbox-prev");
    var nextBtn = document.getElementById("lightbox-next");

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", function () { showIndex(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showIndex(1); });

    if (lightbox) {
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) closeLightbox();
      });

      var touchStartX = 0;
      lightbox.addEventListener(
        "touchstart",
        function (e) {
          if (e.touches && e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
          }
        },
        { passive: true }
      );
      lightbox.addEventListener(
        "touchend",
        function (e) {
          if (!touchStartX || !e.changedTouches.length) return;
          var diff = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(diff) > 45) {
            showIndex(diff > 0 ? -1 : 1);
          }
          touchStartX = 0;
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", function (e) {
      if (!lightbox || !lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") showIndex(1);
      if (e.key === "ArrowLeft") showIndex(-1);
    });
  });
})();









/* =========================================
   GLOBAL PAGE ANIMATIONS
========================================= */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reduceMotion) return;

  // Page entrance
  document.documentElement.classList.add("page-enter");

  window.addEventListener("pageshow", function () {
    document.body.classList.add("page-ready");
  });

  // Animate cards and content as they enter viewport
  var selectors = [
    ".research-card",
    ".edu-card",
    ".experience-card",
    ".ach-card",
    ".certificate-card",
    ".skill-card",
    ".shot",
    ".managed-section",
    ".managed-copy",
    ".managed-image",
    ".content-card"
  ];

  var elements = document.querySelectorAll(selectors.join(","));

  elements.forEach(function (element, index) {
    element.classList.add("animated-card");
    element.style.setProperty(
      "--animation-delay",
      Math.min(index % 6, 5) * 75 + "ms"
    );
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    });

    elements.forEach(function (element) {
      observer.observe(element);
    });
  } else {
    elements.forEach(function (element) {
      element.classList.add("visible");
    });
  }

})();














/* ==========================================
   GLOBAL PAGE ANIMATIONS
========================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reduceMotion) return;

  // Page entrance animation
  document.documentElement.classList.add("page-enter");

  window.addEventListener("pageshow", function () {
    document.body.classList.add("page-ready");
  });

  // Elements to animate
  const selectors = [
    ".research-card",
    ".edu-card",
    ".experience-card",
    ".ach-card",
    ".certificate-card",
    ".skill-card",
    ".shot",
    ".managed-section",
    ".managed-copy",
    ".managed-image",
    ".content-card",
    ".section-card"
  ];

  function initializeAnimations() {
    const elements = document.querySelectorAll(selectors.join(","));

    elements.forEach(function (element, index) {
      if (element.classList.contains("motion-reveal")) return;

      element.classList.add("motion-reveal");

      element.style.setProperty(
        "--motion-delay",
        Math.min(index % 6, 5) * 75 + "ms"
      );

      observer.observe(element);
    });
  }

  // Scroll observer
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    }
  );

  // Initialize existing elements
  initializeAnimations();

  // Detect dynamically added content
  const mutationObserver = new MutationObserver(function () {
    initializeAnimations();
  });

  mutationObserver.observe(document.body, {
    childList: true,
    subtree: true
  });

})();





