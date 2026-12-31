(() => {
  "use strict";

  const root = document.documentElement;
  const themeKey = "spimes-color-mode";

  const applyTheme = (mode) => {
    const resolved = mode === "system"
      ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : mode;
    root.dataset.theme = resolved;
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      const icon = button.querySelector("i");
      if (icon) icon.className = resolved === "dark" ? "ri-sun-line" : "ri-moon-line";
      button.setAttribute("aria-label", resolved === "dark" ? "切换浅色模式" : "切换深色模式");
      button.setAttribute("title", resolved === "dark" ? "切换浅色模式" : "切换深色模式");
    });
  };

  let colorMode = "system";
  try {
    colorMode = localStorage.getItem(themeKey) || "system";
  } catch (_) {
    colorMode = "system";
  }
  applyTheme(colorMode);

  const setMobileMenu = (open) => {
    const panel = document.querySelector("[data-mobile-navigation]");
    const backdrop = document.querySelector(".mobile-navigation__backdrop");
    const toggle = document.querySelector("[data-mobile-menu-toggle]");
    if (!panel || !backdrop || !toggle) return;
    panel.hidden = !open;
    backdrop.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("mobile-menu-open", open);
    if (open) {
      const firstLink = panel.querySelector("a");
      if (firstLink) firstLink.focus();
    } else {
      toggle.focus();
    }
  };

  const updateScrollUI = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(100, Math.max(0, window.scrollY / scrollable * 100)) : 0;
    const bar = document.querySelector(".reading-progress span");
    const backTop = document.querySelector("[data-back-to-top]");
    if (bar) bar.style.width = progress + "%";
    if (backTop) backTop.classList.toggle("is-visible", window.scrollY > 420);
  };

  const addCodeCopyButtons = () => {
    document.querySelectorAll(".article-content pre, .halo-content pre").forEach((pre) => {
      if (pre.querySelector(".spimes-copy-code")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "spimes-copy-code";
      button.textContent = "复制代码";
      button.setAttribute("aria-label", "复制代码块内容");
      button.addEventListener("click", async () => {
        const code = pre.querySelector("code");
        const value = (code || pre).textContent || "";
        let copied = false;
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch (_) {
          const area = document.createElement("textarea");
          area.value = value;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.left = "-9999px";
          document.body.appendChild(area);
          area.select();
          try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
          area.remove();
        }
        button.textContent = copied ? "已复制" : "复制失败";
        window.setTimeout(() => { button.textContent = "复制代码"; }, 1800);
      });
      pre.appendChild(button);
    });
  };

  const enableImageLightbox = () => {
    document.querySelectorAll(".article-content img:not([data-no-lightbox]), .halo-content img:not([data-no-lightbox])").forEach((image) => {
      if (image.dataset.spimesLightbox === "true") return;
      image.dataset.spimesLightbox = "true";
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute("aria-label", image.alt ? "查看图片：" + image.alt : "查看原图");

      const open = () => {
        const overlay = document.createElement("div");
        overlay.className = "spimes-lightbox";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "图片预览");
        overlay.tabIndex = -1;
        const large = document.createElement("img");
        large.src = image.currentSrc || image.src;
        large.alt = image.alt || "";
        overlay.appendChild(large);

        const close = () => {
          overlay.remove();
          document.removeEventListener("keydown", onKeydown);
          image.focus();
        };
        const onKeydown = (event) => {
          if (event.key === "Escape") close();
        };
        overlay.addEventListener("click", close);
        large.addEventListener("click", (event) => event.stopPropagation());
        document.addEventListener("keydown", onKeydown);
        document.body.appendChild(overlay);
        overlay.focus();
      };

      image.addEventListener("click", (event) => {
        const parentLink = image.closest("a");
        if (parentLink) {
          event.preventDefault();
          event.stopPropagation();
        }
        open();
      });
      image.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          open();
        }
      });
    });
  };


  const initFeaturedCarousel = () => {
    document.querySelectorAll("[data-featured-carousel]").forEach((carousel) => {
      const slides = Array.from(carousel.querySelectorAll("[data-feature-slide]"));
      const dots = Array.from(carousel.querySelectorAll("[data-feature-dot]"));
      if (slides.length < 2) return;
      let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
      let timer = null;

      const show = (index) => {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
          const active = i === activeIndex;
          slide.classList.toggle("is-active", active);
          slide.setAttribute("aria-hidden", String(!active));
        });
        dots.forEach((dot, i) => {
          const active = i === activeIndex;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
      };
      const stop = () => {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
      };
      const start = () => {
        stop();
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          timer = window.setInterval(() => show(activeIndex + 1), 5500);
        }
      };

      carousel.querySelector("[data-feature-prev]")?.addEventListener("click", () => { show(activeIndex - 1); start(); });
      carousel.querySelector("[data-feature-next]")?.addEventListener("click", () => { show(activeIndex + 1); start(); });
      dots.forEach((dot, i) => dot.addEventListener("click", () => { show(i); start(); }));
      carousel.addEventListener("mouseenter", stop);
      carousel.addEventListener("mouseleave", start);
      carousel.addEventListener("focusin", stop);
      carousel.addEventListener("focusout", (event) => {
        if (!carousel.contains(event.relatedTarget)) start();
      });
      show(activeIndex);
      start();
    });
  };

  const prepareContentImages = () => {
    document.querySelectorAll(".article-content img, .halo-content img").forEach((image, index) => {
      if (!image.hasAttribute("loading")) image.loading = index === 0 ? "eager" : "lazy";
      image.decoding = "async";
    });
  };

  document.addEventListener("click", (event) => {
    const themeButton = event.target.closest("[data-theme-toggle]");
    if (themeButton) {
      colorMode = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(colorMode);
      try { localStorage.setItem(themeKey, colorMode); } catch (_) {}
      return;
    }

    if (event.target.closest("[data-mobile-menu-toggle]")) {
      setMobileMenu(true);
      return;
    }
    if (event.target.closest("[data-mobile-menu-close]")) {
      setMobileMenu(false);
      return;
    }

    const submenuButton = event.target.closest(".submenu-toggle");
    if (submenuButton) {
      const item = submenuButton.closest(".menu-tree__item");
      const expanded = submenuButton.getAttribute("aria-expanded") === "true";
      if (item) item.classList.toggle("is-open", !expanded);
      submenuButton.setAttribute("aria-expanded", String(!expanded));
      submenuButton.setAttribute("aria-label", expanded ? "展开子菜单" : "收起子菜单");
      return;
    }

    if (event.target.closest("[data-back-to-top]")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) {
      const panel = document.querySelector("[data-mobile-navigation]");
      if (panel && !panel.hidden) setMobileMenu(false);
    }
    updateScrollUI();
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const panel = document.querySelector("[data-mobile-navigation]");
      if (panel && !panel.hidden) setMobileMenu(false);
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.classList.add("spimes-ready");
    applyTheme(colorMode);
    addCodeCopyButtons();
    initFeaturedCarousel();
    prepareContentImages();
    enableImageLightbox();
    updateScrollUI();

    if (window.matchMedia) {
      const preference = window.matchMedia("(prefers-color-scheme: dark)");
      preference.addEventListener?.("change", () => {
        if (colorMode === "system") applyTheme("system");
      });
    }
  });
})();
