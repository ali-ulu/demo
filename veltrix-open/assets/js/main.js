(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeBgs = document.querySelectorAll("[data-theme-bg]");

  const applyTheme = (theme, persist) => {
    const dark = theme === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    if (themeMeta) themeMeta.content = dark ? "#0e0e0f" : "#f5f1eb";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
    themeBgs.forEach((img) => {
      const next = dark ? img.dataset.bgDark : img.dataset.bgLight;
      if (next && img.getAttribute("src") !== next) img.setAttribute("src", next);
    });
    if (persist) {
      try {
        localStorage.setItem("veltrix-theme", root.dataset.theme);
      } catch (e) {}
    }
  };

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light", false);
  themeToggle?.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });

  /* ---------- nav state ---------- */
  const nav = document.querySelector("[data-nav]");
  if (nav) {
    const setScrolled = () => nav.classList.toggle("is-scrolled", window.scrollY > 12);
    setScrolled();
    window.addEventListener("scroll", setScrolled, { passive: true });
  }

  /* ---------- fullscreen menu ---------- */
  const menu = document.querySelector("[data-menu]");
  const toggle = document.querySelector("[data-menu-toggle]");
  let lastFocus = null;

  const setMenu = (open) => {
    if (!menu || !toggle) return;
    menu.classList.toggle("is-open", open);
    nav?.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (open) {
      lastFocus = document.activeElement;
      window.setTimeout(() => menu.querySelector("a, button")?.focus(), 120);
    } else if (lastFocus) {
      lastFocus.focus();
      lastFocus = null;
    }
  };

  toggle?.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu?.classList.contains("is-open")) setMenu(false);
    if (event.key === "Tab" && menu?.classList.contains("is-open")) {
      const focusables = [...menu.querySelectorAll("a, button")].filter(
        (el) => el.offsetParent !== null
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- seamless logo marquee ---------- */
  document.querySelectorAll("[data-marquee]").forEach((marquee) => {
    const track = marquee.querySelector(".marquee__track");
    if (!track) return;
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    marquee.appendChild(clone);
  });

  /* ---------- scroll reveals ---------- */
  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealItems.forEach((item) => item.classList.add("is-in"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = [...document.querySelectorAll(".faq__item")];
  const closeFaq = (item) => {
    item.classList.remove("is-open");
    item.querySelector("[data-faq]")?.setAttribute("aria-expanded", "false");
    const panel = item.querySelector(".faq__panel");
    if (panel) panel.style.maxHeight = "";
  };

  document.querySelectorAll("[data-faq]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq__item");
      if (!item) return;
      const isOpen = item.classList.contains("is-open");
      faqItems.forEach((other) => other !== item && closeFaq(other));
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      item.classList.toggle("is-open", !isOpen);
      button.setAttribute("aria-expanded", String(!isOpen));
      if (panel) panel.style.maxHeight = isOpen ? "" : `${panel.scrollHeight}px`;
    });
  });

  window.addEventListener("resize", () => {
    const open = document.querySelector(".faq__item.is-open .faq__panel");
    if (open) open.style.maxHeight = `${open.scrollHeight}px`;
  });

  /* ---------- hero parallax ---------- */
  const parallax = document.querySelector("[data-parallax]");
  if (parallax && !reduceMotion) {
    let ticking = false;
    const update = () => {
      const y = Math.min(window.scrollY, window.innerHeight);
      parallax.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }

  /* ---------- footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
