
(() => {
  "use strict";

  const SHARE_DOMAIN = "https://share.manrose.in";

  // Redirect legacy share URLs to the server-rendered preview.
  const currentPath = window.location.pathname;

  if (/^\/post\/[^/]+\/?$/.test(currentPath) ||
      /^\/profile\/[^/]+\/?$/.test(currentPath)) {
    window.location.replace(SHARE_DOMAIN + currentPath);
    return;
  }

  // Mobile navigation.
  const menuButton = document.querySelector(".menu-button");
  const navLinks = document.querySelector(".nav-links");

  if (menuButton && navLinks) {
    menuButton.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Copy the current share link.
  document.querySelectorAll("[data-copy-link]").forEach((button) => {
    button.addEventListener("click", async () => {
      const link = button.dataset.copyLink || window.location.href;

      try {
        await navigator.clipboard.writeText(link);
        button.dispatchEvent(new CustomEvent("manrose:copied"));
      } catch (error) {
        console.error("Could not copy share link:", error);
      }
    });
  });

  // Native sharing where supported.
  document.querySelectorAll("[data-share]").forEach((button) => {
    button.addEventListener("click", async () => {
      const shareData = {
        title: button.dataset.shareTitle || document.title,
        text: button.dataset.shareText || "",
        url: button.dataset.shareUrl || window.location.href
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else {
          await navigator.clipboard.writeText(shareData.url);
          button.dispatchEvent(new CustomEvent("manrose:copied"));
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Sharing failed:", error);
        }
      }
    });
  });
})();
