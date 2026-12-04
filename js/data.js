
/* data.js
   Central data manager for We Lost.
   Provides JSON loading, image paths, detail URLs and date formatting.
*/

const WeLostData = (() => {
  "use strict";

  // Find the project root automatically.
  const scriptElement = document.currentScript;

  const scriptUrl = scriptElement && scriptElement.src
    ? scriptElement.src
    : new URL("js/data.js", window.location.href).href;

  const projectRoot = new URL("../", scriptUrl);

  // JSON data location.
  const dataUrl = new URL("data/memorials.json", projectRoot).href;

  // Default placeholder photograph.
  const placeholderUrl = new URL(
    "assets/images/placeholders/portrait-placeholder.svg",
    projectRoot
  ).href;

  // Validate ISO date: YYYY-MM-DD.
  function isValidDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") {
      return false;
    }

    const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  // Format date for cards and other UI components.
  function formatDate(dateStr) {
    if (!isValidDate(dateStr)) {
      return "Date unknown";
    }

    const [year, month, day] = dateStr.split("-").map(Number);

    const date = new Date(Date.UTC(year, month - 1, day));

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    });
  }

  // Resolve photograph paths from the project root.
  function photoUrl(record) {
    const photo = record && record.photograph_url;

    if (!photo || typeof photo !== "string" || !photo.trim()) {
      return placeholderUrl;
    }

    const value = photo.trim();

    // External or special image URLs.
    if (/^(https?:\/\/|data:|blob:)/i.test(value)) {
      return value;
    }

    // Absolute website paths.
    if (value.startsWith("/")) {
      return value;
    }

    // Local project paths.
    return new URL(value.replace(/^\.\/+/, ""), projectRoot).href;
  }

  // Generate the individual memorial page URL.
  function detailUrl(slug) {
    if (!slug || typeof slug !== "string") {
      return new URL("memorial/", projectRoot).href;
    }

    const url = new URL("memorial/", projectRoot);
    url.searchParams.set("slug", slug);

    return url.href;
  }

  // Load memorial records from JSON.
  async function getAll() {
    const response = await fetch(dataUrl, {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(
        "Failed to load memorials.json. HTTP Status: " +
        response.status
      );
    }

    const payload = await response.json();

    let records = [];

    if (Array.isArray(payload)) {
      records = payload;
    } else if (payload && Array.isArray(payload.records)) {
      records = payload.records;
    } else if (payload && Array.isArray(payload.memorials)) {
      records = payload.memorials;
    } else {
      throw new Error("Invalid memorial data structure.");
    }

    return records.filter((record) => {
      return (
        record &&
        typeof record === "object" &&
        record.id &&
        record.full_name
      );
    });
  }

  return {
    getAll,
    isValidDate,
    formatDate,
    photoUrl,
    detailUrl,
    placeholderUrl
  };

})();
