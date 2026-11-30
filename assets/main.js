(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  var progressBar = document.getElementById("progressBar");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("scrolled", y > 14);
    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    }
    updateActiveLink(y);
  }

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      document.body.classList.toggle("menu-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
  }

  if (navLinks) {
    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 820) closeMenu();
  });

  var sectionIds = ["about", "work", "experience", "skills", "education", "contact"];
  var sectionEls = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function updateActiveLink(y) {
    if (!navLinks) return;
    var current = "";
    sectionEls.forEach(function (section) {
      if (section.offsetTop - 160 <= y) current = section.id;
    });
    if (y + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      current = "contact";
    }
    navLinks.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + current);
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      onScroll();
    });
  }, { passive: true });

  onScroll();

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = el.getAttribute("data-delay");
        if (delay) el.style.setProperty("--d", delay + "ms");
        el.classList.add("in");
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  var counters = document.querySelectorAll("[data-count]");
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (!isFinite(target)) return;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    var start = performance.now();
    var duration = 1400;
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      }, { threshold: 0.6 });
      counters.forEach(function (counter) { counterObserver.observe(counter); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  var typeEl = document.getElementById("typewriter");
  if (typeEl) {
    var roles = [
      "RAG & hybrid retrieval",
      "tool-using AI agents",
      "LLM evaluation & guardrails",
      "vLLM inference on Kubernetes",
      "voice-first interfaces"
    ];
    if (reduceMotion) {
      typeEl.textContent = roles[0];
    } else {
      var roleIndex = 0;
      var charIndex = 0;
      var deleting = false;
      var typeTimer;
      var type = function () {
        var role = roles[roleIndex];
        if (!deleting) {
          charIndex += 1;
          typeEl.textContent = role.slice(0, charIndex);
          if (charIndex === role.length) {
            deleting = true;
            typeTimer = window.setTimeout(type, 1700);
            return;
          }
          typeTimer = window.setTimeout(type, 58);
        } else {
          charIndex -= 1;
          typeEl.textContent = role.slice(0, charIndex);
          if (charIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typeTimer = window.setTimeout(type, 380);
            return;
          }
          typeTimer = window.setTimeout(type, 30);
        }
      };
      typeTimer = window.setTimeout(type, 500);
      window.addEventListener("pagehide", function () { window.clearTimeout(typeTimer); });
    }
  }

  var spotCards = document.querySelectorAll("[data-spot]");
  if (finePointer) {
    spotCards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (event.clientX - rect.left) + "px");
        card.style.setProperty("--my", (event.clientY - rect.top) + "px");
      });
    });
  }

  var glow = document.querySelector(".cursor-glow");
  if (glow && finePointer && !reduceMotion) {
    var glowX = window.innerWidth / 2;
    var glowY = window.innerHeight / 2;
    var glowFrame = null;
    var renderGlow = function () {
      glowFrame = null;
      glow.style.transform = "translate3d(" + glowX + "px," + glowY + "px,0) translate(-50%,-50%)";
    };
    window.addEventListener("pointermove", function (event) {
      glowX = event.clientX;
      glowY = event.clientY;
      glow.classList.add("on");
      if (!glowFrame) glowFrame = requestAnimationFrame(renderGlow);
    }, { passive: true });
    document.addEventListener("pointerleave", function () {
      glow.classList.remove("on");
    });
  }

  var photoFrame = document.getElementById("photoFrame");
  if (photoFrame && finePointer && !reduceMotion) {
    var visual = photoFrame.parentElement;
    visual.addEventListener("pointermove", function (event) {
      var rect = visual.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width - 0.5;
      var py = (event.clientY - rect.top) / rect.height - 0.5;
      photoFrame.style.transform = "perspective(900px) rotateX(" + (-py * 7).toFixed(2) + "deg) rotateY(" + (px * 7).toFixed(2) + "deg)";
    });
    visual.addEventListener("pointerleave", function () {
      photoFrame.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }

  var copyBtn = document.getElementById("copyEmail");
  var copyLabel = document.getElementById("copyLabel");
  var toast = document.getElementById("toast");
  var toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      writeClipboard(email).then(function () {
        if (copyLabel) {
          copyLabel.textContent = "Copied!";
          window.setTimeout(function () { copyLabel.textContent = "Copy email"; }, 2200);
        }
        showToast("Email copied to clipboard");
      }).catch(function () {
        showToast("Copy failed — email me instead");
      });
    });
  }

  var canvas = document.getElementById("bg");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var nodes = [];
    var mouse = { x: -1000, y: -1000 };
    var rafId = null;
    var running = true;

    function buildNodes() {
      var count = Math.max(28, Math.min(88, Math.floor(width / 20)));
      nodes = [];
      for (var i = 0; i < count; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: 0.7 + Math.random() * 1.5,
          violet: Math.random() > 0.68
        });
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
      if (reduceMotion) drawFrame();
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      var i;
      var j;
      var a;
      var b;
      var dx;
      var dy;
      var dist;

      for (i = 0; i < nodes.length; i += 1) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j += 1) {
          b = nodes[j];
          dx = a.x - b.x;
          dy = a.y - b.y;
          dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 132) {
            var alpha = (1 - dist / 132) * 0.16;
            ctx.strokeStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        dx = a.x - mouse.x;
        dy = a.y - mouse.y;
        dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 190) {
          var mAlpha = (1 - dist / 190) * 0.26;
          ctx.strokeStyle = "rgba(139, 92, 246, " + mAlpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.fillStyle = a.violet ? "rgba(167, 139, 250, 0.75)" : "rgba(103, 232, 249, 0.7)";
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      if (!running) {
        rafId = null;
        return;
      }
      var i;
      for (i = 0; i < nodes.length; i += 1) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }
      drawFrame();
      rafId = requestAnimationFrame(step);
    }

    function start() {
      running = true;
      // particle canvas disabled for clean restful view
      return;
    }

    function stop() {
      running = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    window.addEventListener("pointermove", function (event) {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    }, { passive: true });

    window.addEventListener("pointerleave", function () {
      mouse.x = -1000;
      mouse.y = -1000;
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 160);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    resize();
    start();
  }

  // ===================================================
  // THEME TOGGLE (LIGHT / DARK) - DEFAULT: LIGHT MODE
  // ===================================================
  var themeToggle = document.getElementById("themeToggle");
  var themeIcon = document.getElementById("themeIcon");

  function initTheme() {
    var savedTheme = localStorage.getItem("seif_portfolio_theme");
    if (savedTheme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (themeIcon) themeIcon.textContent = "☀️";
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (themeIcon) themeIcon.textContent = "🌙";
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var isDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("seif_portfolio_theme", "light");
        if (themeIcon) themeIcon.textContent = "🌙";
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("seif_portfolio_theme", "dark");
        if (themeIcon) themeIcon.textContent = "☀️";
      }
    });
  }

  initTheme();

  // ===================================================
  // LIGHTBOX MODAL FUNCTIONALITY
  // ===================================================
  window.openLightbox = function (imgSrc, captionText) {
    var modal = document.getElementById("lightboxModal");
    var img = document.getElementById("lightboxImg");
    var cap = document.getElementById("lightboxCaption");
    if (!modal || !img) return;

    img.src = imgSrc;
    if (cap) cap.textContent = captionText || "";
    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  window.closeLightbox = function (event) {
    if (event && event.target && event.target.id === "lightboxImg") {
      return; // Do not close if clicking the image itself
    }
    var modal = document.getElementById("lightboxModal");
    if (!modal) return;
    modal.classList.remove("active");
    document.body.style.overflow = "";
  };

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var modal = document.getElementById("lightboxModal");
      if (modal && modal.classList.contains("active")) {
        window.closeLightbox();
      }
    }
  });

})();
