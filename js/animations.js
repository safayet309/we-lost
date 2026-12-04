
/* animations.js
   Scroll reveal animations for We Lost memorial cards.
*/

(function () {
  "use strict";

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let observer = null;

  function revealCard(card) {
    card.classList.add("is-visible");

    if (observer) {
      observer.unobserve(card);
    }
  }

  function observeCards() {
    const cards = document.querySelectorAll(
      ".gallery__item:not(.will-reveal)"
    );

    if (reduceMotion || !("IntersectionObserver" in window)) {
      cards.forEach((card) => {
        card.classList.add("is-visible");
      });
      return;
    }

    cards.forEach((card, index) => {
      card.classList.add("will-reveal");

      // Small stagger between cards.
      card.style.setProperty(
        "--reveal-delay",
        Math.min(index % 3, 2) * 100 + "ms"
      );

      observer.observe(card);
    });
  }

  function init() {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      observeCards();
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealCard(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -50px 0px",
        threshold: 0.08
      }
    );

    observeCards();
  }

  // Listen for cards created by cards.js.
  document.addEventListener("welost:cards-rendered", function () {
    observeCards();
  });

  // Initialize after the page DOM is ready.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
