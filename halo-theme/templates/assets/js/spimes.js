(() => {
  "use strict";

  const addCodeCopyButtons = () => {
    document.querySelectorAll(".halo-content pre").forEach((pre) => {
      if (pre.querySelector(".spimes-copy-code")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "spimes-copy-code";
      button.textContent = "复制代码";
      button.setAttribute("aria-label", "复制代码块内容");
      button.addEventListener("click", async () => {
        const code = pre.querySelector("code");
        const value = (code || pre).textContent || "";
        try {
          await navigator.clipboard.writeText(value);
          button.textContent = "已复制";
        } catch (_) {
          const area = document.createElement("textarea");
          area.value = value;
          area.setAttribute("readonly", "");
          area.style.position = "absolute";
          area.style.left = "-9999px";
          document.body.appendChild(area);
          area.select();
          const copied = document.execCommand ? document.execCommand("copy") : false;
          area.remove();
          button.textContent = copied ? "已复制" : "复制失败";
        }
        window.setTimeout(() => { button.textContent = "复制代码"; }, 1800);
      });
      pre.appendChild(button);
    });
  };

  const enableImageLightbox = () => {
    document.querySelectorAll(".halo-content img:not([data-no-lightbox])").forEach((image) => {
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
      };
      image.addEventListener("click", open);
      image.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    });
  };

  const prepareContentImages = () => {
    document.querySelectorAll(".halo-content img").forEach((image, index) => {
      if (!image.hasAttribute("loading")) image.loading = index === 0 ? "eager" : "lazy";
      image.decoding = "async";
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.classList.add("spimes-ready");
    addCodeCopyButtons();
    prepareContentImages();
    enableImageLightbox();
  });
})();
