/**
 * LENS & FRAME — main.js
 * Handles: cursor, navbar scroll, theme toggle, scroll reveal,
 *          portfolio filter, portfolio modal, smooth scroll
 */

"use strict";

/* ============================================================
   HELPERS
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   1. THEME TOGGLE
   ============================================================ */
const ThemeManager = (() => {
  const HTML = document.documentElement;
  const STORAGE_KEY = "lf-theme";
  const DARK = "dark";
  const LIGHT = "light";

  // Icons for each theme state
  const ICON_FOR_DARK = "bi-sun-fill"; // shown IN dark  → click to go light
  const ICON_FOR_LIGHT = "bi-moon-fill"; // shown IN light → click to go dark

  let current = localStorage.getItem(STORAGE_KEY) || DARK;

  function apply(theme) {
    HTML.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
    current = theme;

    // Update both toggle button icons
    const iconClass = theme === DARK ? ICON_FOR_DARK : ICON_FOR_LIGHT;
    $$('[id^="themeIcon"]').forEach((icon) => {
      icon.className = `bi ${iconClass}`;
    });
  }

  function toggle() {
    apply(current === DARK ? LIGHT : DARK);
  }

  function init() {
    apply(current);

    // Wire up both buttons (desktop + mobile)
    $$('[id^="themeToggle"]').forEach((btn) => {
      btn.addEventListener("click", toggle);
    });
  }

  return { init };
})();

/* ============================================================
   2. CUSTOM CURSOR  (fine pointer / desktop only)
   ============================================================ */
const Cursor = (() => {
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");

  if (!dot || !ring) return { init: () => {} };

  let mx = 0,
    my = 0,
    rx = 0,
    ry = 0;
  let rafId;

  function onMove(e) {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + "px";
    dot.style.top = my + "px";
  }

  function animate() {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx + "px";
    ring.style.top = ry + "px";
    rafId = requestAnimationFrame(animate);
  }

  function onHoverStart() {
    ring.classList.add("hovered");
  }
  function onHoverEnd() {
    ring.classList.remove("hovered");
  }

  function init() {
    // Only run on fine pointer (mouse) devices
    if (!window.matchMedia("(pointer: fine)").matches) return;

    document.addEventListener("mousemove", onMove, { passive: true });
    animate();

    // Grow ring on interactive elements
    $$("a, button, .portfolio-item, .filter-btn, .reel-container").forEach(
      (el) => {
        el.addEventListener("mouseenter", onHoverStart);
        el.addEventListener("mouseleave", onHoverEnd);
      },
    );
  }

  return { init };
})();

/* ============================================================
   3. NAVBAR SCROLL BEHAVIOUR
   ============================================================ */
const Navbar = (() => {
  const nav = $("#mainNav");

  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 60);
  }

  function init() {
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // run once on load
  }

  return { init };
})();

/* ============================================================
   4. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
const ScrollReveal = (() => {
  const SELECTOR = ".reveal, .section-label, .section-title";

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // fire once
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );

  function init() {
    $$(SELECTOR).forEach((el) => observer.observe(el));
  }

  return { init };
})();

/* ============================================================
   5. PORTFOLIO FILTER
   ============================================================ */
const PortfolioFilter = (() => {
  const filterBar = $("#filterBar");
  const grid = $("#portfolioGrid");

  function filter(value) {
    const cols = $$(".portfolio-col", grid);

    cols.forEach((col) => {
      const cat = (col.dataset.cat || "").toLowerCase();
      const match = value === "all" || cat.includes(value);

      if (match) {
        col.classList.remove("hidden");
      } else {
        col.classList.add("hidden");
      }
    });
  }

  function init() {
    if (!filterBar) return;

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;

      // Update active state
      $$(".filter-btn", filterBar).forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      filter(btn.dataset.filter || "all");
    });
  }

  return { init };
})();

/* ============================================================
   6. PORTFOLIO MODAL (using Bootstrap Modal)
   ============================================================ */
const PortfolioModal = (() => {
  const bsModal = (() => {
    const el = $("#portfolioModal");
    return el ? new bootstrap.Modal(el) : null;
  })();

  const modalCat = $("#modalCat");
  const modalTitle = $("#modalTitle");
  const modalType = $("#modalType");

  function openModal(item) {
    if (!bsModal) return;

    const title = item.dataset.title || "";
    const cat = item.dataset.cat || "";
    const type = item.dataset.type || "";

    if (modalCat) modalCat.textContent = cat;
    if (modalTitle) modalTitle.textContent = title;
    if (modalType) modalType.textContent = type;

    bsModal.show();
  }

  function init() {
    // Delegate click on portfolio items
    const grid = $("#portfolioGrid");
    if (!grid) return;

    grid.addEventListener("click", (e) => {
      const item = e.target.closest(".portfolio-item");
      if (item) openModal(item);
    });
  }

  return { init };
})();

/* ============================================================
   7. SMOOTH SCROLL for anchor links
   ============================================================ */
const SmoothScroll = (() => {
  function init() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href");
        if (!targetId || targetId === "#") return;

        const target = $(targetId);
        if (!target) return;

        e.preventDefault();

        // Close Bootstrap navbar collapse on mobile
        const collapse = $("#navContent");
        if (collapse && collapse.classList.contains("show")) {
          const bsCollapse = bootstrap.Collapse.getInstance(collapse);
          if (bsCollapse) bsCollapse.hide();
        }

        const offset = 80; // navbar height
        const top =
          target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: "smooth" });
      });
    });
  }

  return { init };
})();

/* ============================================================
   8. REEL CONTAINER — click feedback
   ============================================================ */
const Reel = (() => {
  function init() {
    const container = $("#reelContainer");
    if (!container) return;

    container.addEventListener("click", () => {
      // Replace with: window.open('YOUR_YOUTUBE_EMBED_URL', '_blank');
      // Or inject an iframe:
      // container.innerHTML = `<iframe src="https://www.youtube.com/embed/YOUR_ID?autoplay=1" ...></iframe>`;
      alert(
        "🎬 Hubungkan showreel di sini!\nGanti alert ini dengan YouTube/Vimeo embed di main.js (Reel module).",
      );
    });
  }

  return { init };
})();

/* ============================================================
   9. MARQUEE — pause on hover
   ============================================================ */
const Marquee = (() => {
  function init() {
    const track = $(".marquee-track");
    if (!track) return;

    track.addEventListener("mouseenter", () => {
      track.style.animationPlayState = "paused";
    });
    track.addEventListener("mouseleave", () => {
      track.style.animationPlayState = "running";
    });
  }

  return { init };
})();

/* ============================================================
   10. ACTIVE NAV LINK (highlight based on scroll position)
   ============================================================ */
const ActiveNav = (() => {
  const sections = [
    "hero",
    "portfolio",
    "services",
    "process",
    "testimonials",
    "contact",
  ];

  function update() {
    let current = "";
    sections.forEach((id) => {
      const section = $(`#${id}`);
      if (!section) return;
      if (window.scrollY >= section.offsetTop - 120) {
        current = id;
      }
    });

    $$(".lf-nav-link").forEach((link) => {
      link.classList.remove("active-link");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active-link");
      }
    });
  }

  function init() {
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  return { init };
})();

/* ============================================================
   BOOT — run all modules after DOM is ready
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  ThemeManager.init();
  Cursor.init();
  Navbar.init();
  ScrollReveal.init();
  PortfolioFilter.init();
  PortfolioModal.init();
  SmoothScroll.init();
  Reel.init();
  Marquee.init();
  ActiveNav.init();
});
