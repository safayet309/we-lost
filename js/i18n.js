
/* =====================================================
   WE LOST - BILINGUAL LANGUAGE SYSTEM
   Bengali (bn) / English (en)
   ===================================================== */

(function () {
  "use strict";

  const translations = {

    // NAVIGATION
    "nav.home": {
      en: "Home",
      bn: "হোম"
    },
    "nav.about": {
      en: "About",
      bn: "আমাদের সম্পর্কে"
    },
    "nav.search": {
      en: "Search",
      bn: "অনুসন্ধান"
    },
    "nav.timeline": {
      en: "Timeline",
      bn: "সময়সূচি"
    },
    "nav.statistics": {
      en: "Statistics",
      bn: "পরিসংখ্যান"
    },
    "nav.submit": {
      en: "Submit",
      bn: "তথ্য জমা দিন"
    },
    "nav.contact": {
      en: "Contact",
      bn: "যোগাযোগ"
    },
    "nav.memory": {
      en: "In Memory",
      bn: "স্মৃতিতে"
    },
    "nav.map": {
      en: "Map",
      bn: "মানচিত্র"
    },

    // HOME
    "home.title": {
      en: "We Lost",
      bn: "উই লস্ট"
    },
    "home.tagline": {
      en: "Every Life Leaves a Memory.",
      bn: "প্রতিটি জীবন রেখে যায় এক স্মৃতি।"
    },
    "home.description": {
      en: "A digital memorial preserving the memories of people who lost their lives in Bangladesh due to accidents, disasters, violence, and other tragic events.",
      bn: "দুর্ঘটনা, দুর্যোগ, সহিংসতা এবং অন্যান্য মর্মান্তিক ঘটনায় বাংলাদেশে প্রাণ হারানো মানুষদের স্মৃতি সংরক্ষণের একটি ডিজিটাল স্মৃতিসৌধ।"
    },
    "home.find": {
      en: "Find a Memorial",
      bn: "স্মৃতি খুঁজুন"
    },
    "home.remembered": {
      en: "Remembered Lives",
      bn: "স্মরণীয় জীবন"
    },
    "home.select_card": {
      en: "Select a card to read their memorial page.",
      bn: "স্মৃতির পাতা পড়তে একটি কার্ড নির্বাচন করুন।"
    },
    "home.no_records": {
      en: "No memorial records match your search. Please try a different name or clear the filters.",
      bn: "আপনার অনুসন্ধানের সঙ্গে মিলে এমন কোনো স্মৃতির তথ্য পাওয়া যায়নি। অন্য নাম দিয়ে চেষ্টা করুন অথবা ফিল্টার মুছে ফেলুন।"
    },
    "home.forever": {
      en: "They may be gone, but their memories live forever in our hearts.",
      bn: "তাঁরা হয়তো আমাদের মাঝে নেই, কিন্তু তাঁদের স্মৃতি আমাদের হৃদয়ে চিরকাল বেঁচে থাকবে।"
    },

    // SEARCH
    "search.name": {
      en: "Name",
      bn: "নাম"
    },
    "search.district": {
      en: "District",
      bn: "জেলা"
    },
    "search.year": {
      en: "Year",
      bn: "বছর"
    },
    "search.incident": {
      en: "Incident",
      bn: "ঘটনার ধরন"
    },
    "search.all_districts": {
      en: "All Districts",
      bn: "সকল জেলা"
    },
    "search.all_years": {
      en: "All Years",
      bn: "সকল বছর"
    },
    "search.all_categories": {
      en: "All Categories",
      bn: "সকল বিভাগ"
    },
    "search.button": {
      en: "Search",
      bn: "অনুসন্ধান করুন"
    },
    "search.clear": {
      en: "Clear",
      bn: "মুছে ফেলুন"
    },

    // ABOUT
    "about.title": {
      en: "About We Lost",
      bn: "উই লস্ট সম্পর্কে"
    },
    "about.respect": {
      en: "Respect",
      bn: "সম্মান"
    },
    "about.accuracy": {
      en: "Accuracy",
      bn: "নির্ভুলতা"
    },
    "about.care": {
      en: "Care",
      bn: "যত্ন"
    },
    "about.why": {
      en: "Why We Lost exists",
      bn: "কেন উই লস্ট তৈরি করা হয়েছে"
    },
    "about.verification": {
      en: "How records are verified",
      bn: "তথ্য কীভাবে যাচাই করা হয়"
    },
    "about.photographs": {
      en: "Photographs",
      bn: "ছবি"
    },
    "about.corrections": {
      en: "Corrections and removals",
      bn: "তথ্য সংশোধন ও অপসারণ"
    },

    // TIMELINE
    "timeline.title": {
      en: "Timeline",
      bn: "সময়ের ধারাবাহিকতা"
    },
    "timeline.description": {
      en: "The people we remember, year by year.",
      bn: "বছর অনুযায়ী যাঁদের আমরা স্মরণ করি।"
    },
    "timeline.jump": {
      en: "Jump to year",
      bn: "বছর নির্বাচন করুন"
    },

    // STATISTICS
    "stats.title": {
      en: "Statistics",
      bn: "পরিসংখ্যান"
    },
    "stats.description": {
      en: "The numbers behind the names, by year, month, district and kind of incident.",
      bn: "নামগুলোর পেছনের পরিসংখ্যান—বছর, মাস, জেলা ও ঘটনার ধরন অনুযায়ী।"
    },
    "stats.year": {
      en: "By year",
      bn: "বছর অনুযায়ী"
    },
    "stats.month": {
      en: "By month",
      bn: "মাস অনুযায়ী"
    },
    "stats.district": {
      en: "By district",
      bn: "জেলা অনুযায়ী"
    },
    "stats.category": {
      en: "By kind of incident",
      bn: "ঘটনার ধরন অনুযায়ী"
    },
    "stats.people": {
      en: "People remembered",
      bn: "স্মরণীয় ব্যক্তি"
    },
    "stats.incidents": {
      en: "Recorded incidents",
      bn: "নথিভুক্ত ঘটনা"
    },
    "stats.years": {
      en: "Years covered",
      bn: "অন্তর্ভুক্ত বছর"
    },
    "stats.no_data": {
      en: "No data yet.",
      bn: "এখনো কোনো তথ্য পাওয়া যায়নি।"
    },

    // SUBMIT
    "submit.title": {
      en: "Submit a Memorial",
      bn: "স্মৃতির তথ্য জমা দিন"
    },
    "submit.description": {
      en: "Help us remember someone lost in Bangladesh. Every submission is read and checked by our team before anything is published.",
      bn: "বাংলাদেশে হারিয়ে যাওয়া কোনো মানুষকে স্মরণ করতে আমাদের সাহায্য করুন। প্রকাশের আগে প্রতিটি জমা দেওয়া তথ্য আমাদের দল যাচাই করে।"
    },
    "submit.person": {
      en: "About the person",
      bn: "ব্যক্তির পরিচিতি"
    },
    "submit.source": {
      en: "Source",
      bn: "তথ্যসূত্র"
    },
    "submit.photograph": {
      en: "Photograph (optional)",
      bn: "ছবি (ঐচ্ছিক)"
    },
    "submit.about_you": {
      en: "About you",
      bn: "আপনার পরিচিতি"
    },

    // CONTACT
    "contact.title": {
      en: "Contact",
      bn: "যোগাযোগ"
    },
    "contact.correction": {
      en: "Correction or Removal Request",
      bn: "তথ্য সংশোধন অথবা অপসারণের অনুরোধ"
    },

    // PRIVACY
    "privacy.title": {
      en: "Privacy Policy",
      bn: "গোপনীয়তা নীতি"
    },

    // FOOTER
    "footer.follow": {
      en: "Follow Us:",
      bn: "আমাদের অনুসরণ করুন:"
    },
    "footer.privacy": {
      en: "Privacy Policy",
      bn: "গোপনীয়তা নীতি"
    },
    "footer.correction": {
      en: "Correction or Removal Request",
      bn: "তথ্য সংশোধন অথবা অপসারণের অনুরোধ"
    }
  };


  // Save selected language
  const STORAGE_KEY = "we-lost-language";

  function getLanguage() {
    const urlLanguage = new URLSearchParams(
      window.location.search
    ).get("lang");

    if (urlLanguage === "bn" || urlLanguage === "en") {
      return urlLanguage;
    }

    const saved = localStorage.getItem(STORAGE_KEY);

    return saved === "bn" ? "bn" : "en";
  }


  let currentLanguage = getLanguage();


  // Translation helper
  function t(key, fallback) {
    const item = translations[key];

    if (!item) {
      return fallback || key;
    }

    return item[currentLanguage] ||
      item.en ||
      fallback ||
      key;
  }


  // Automatically translate navigation links
  function prepareNavigation() {

    const navMap = {
      "index.html": "nav.home",
      "about.html": "nav.about",
      "timeline.html": "nav.timeline",
      "statistics.html": "nav.statistics",
      "submit.html": "nav.submit",
      "contact.html": "nav.contact",
      "map.html": "nav.map",
      "index.html#search": "nav.search",
      "index.html#in-memory": "nav.memory"
    };

    document.querySelectorAll(".nav__links a").forEach(link => {

      const href = link.getAttribute("href");

      if (navMap[href]) {
        link.dataset.i18n = navMap[href];
      }

    });

  }


  // Add language switcher automatically
  function createLanguageSwitcher() {

    const nav = document.querySelector(".nav");

    if (!nav || document.querySelector(".language-switcher")) {
      return;
    }

    const button = document.createElement("button");

    button.type = "button";
    button.className = "language-switcher";

    button.setAttribute(
      "aria-label",
      "Change website language"
    );

    button.innerHTML = `
      <span class="language-switcher__bn">বাংলা</span>
      <span class="language-switcher__divider">|</span>
      <span class="language-switcher__en">English</span>
    `;

    button.addEventListener("click", function() {

      setLanguage(
        currentLanguage === "en" ? "bn" : "en"
      );

    });

    const toggle = nav.querySelector(".nav__toggle");

    nav.insertBefore(
      button,
      toggle || null
    );

  }


  // Apply language
  function applyTranslations() {

    document.documentElement.lang = currentLanguage;

    document.documentElement.dataset.language =
      currentLanguage;

    document.querySelectorAll("[data-i18n]").forEach(element => {

      const key = element.dataset.i18n;

      const translated = t(
        key,
        element.dataset.i18nFallback ||
        element.textContent
      );

      element.textContent = translated;

    });


    // Placeholders
    document.querySelectorAll(
      "[data-i18n-placeholder]"
    ).forEach(element => {

      element.placeholder = t(
        element.dataset.i18nPlaceholder,
        element.placeholder
      );

    });


    // Accessibility labels
    document.querySelectorAll(
      "[data-i18n-aria]"
    ).forEach(element => {

      element.setAttribute(
        "aria-label",
        t(
          element.dataset.i18nAria,
          element.getAttribute("aria-label")
        )
      );

    });


    // Titles
    document.querySelectorAll(
      "[data-i18n-title]"
    ).forEach(element => {

      element.title = t(
        element.dataset.i18nTitle,
        element.title
      );

    });


    // Update switcher
    const switcher = document.querySelector(
      ".language-switcher"
    );

    if (switcher) {

      switcher.setAttribute(
        "aria-label",
        currentLanguage === "en"
          ? "Switch to Bengali"
          : "Switch to English"
      );

      switcher.querySelector(
        ".language-switcher__bn"
      ).classList.toggle(
        "is-active",
        currentLanguage === "bn"
      );

      switcher.querySelector(
        ".language-switcher__en"
      ).classList.toggle(
        "is-active",
        currentLanguage === "en"
      );

    }

    // Notify dynamic scripts
    document.dispatchEvent(
      new CustomEvent("weLost:languageChanged", {
        detail: {
          language: currentLanguage
        }
      })
    );

  }


  function setLanguage(language) {

    if (!["bn", "en"].includes(language)) {
      return;
    }

    currentLanguage = language;

    localStorage.setItem(
      STORAGE_KEY,
      language
    );

    applyTranslations();

  }


  // Public API
  window.WeLostI18n = {
    t: t,
    setLanguage: setLanguage,
    getLanguage: function() {
      return currentLanguage;
    },
    translations: translations
  };


  document.addEventListener(
    "DOMContentLoaded",
    function() {

      prepareNavigation();

      createLanguageSwitcher();

      applyTranslations();

    }
  );

})();
