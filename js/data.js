
/*
 * We Lost — Central Data Manager
 *
 * Data source: Supabase Database
 * Public website: Published memorials only
 *
 * This file provides:
 * - getAll()
 * - isValidDate()
 * - formatDate()
 * - photoUrl()
 * - detailUrl()
 * - placeholderUrl
 */

const WeLostData = (() => {
  "use strict";

  // Project root directory.
  const scriptElement = document.currentScript;

  const scriptUrl = scriptElement && scriptElement.src
    ? scriptElement.src
    : new URL("js/data.js", window.location.href).href;

  const projectRoot = new URL("../", scriptUrl);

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

    const match = dateStr.trim().match(
      /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(
      Date.UTC(year, month - 1, day)
    );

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

    const [year, month, day] = dateStr
      .split("-")
      .map(Number);

    const date = new Date(
      Date.UTC(year, month - 1, day)
    );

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

    if (
      !photo ||
      typeof photo !== "string" ||
      !photo.trim()
    ) {
      return placeholderUrl;
    }

    const value = photo.trim();

    // Supabase public image URLs and other external URLs.
    if (/^(https?:\/\/|data:|blob:)/i.test(value)) {
      return value;
    }

    // Absolute website paths.
    if (value.startsWith("/")) {
      return value;
    }

    // Local project paths.
    return new URL(
      value.replace(/^\.\/+/, ""),
      projectRoot
    ).href;
  }

  // Generate the individual memorial page URL.
  function detailUrl(slug) {
    const url = new URL("memorial/", projectRoot);

    if (slug && typeof slug === "string") {
      url.searchParams.set("slug", slug);
    }

    return url.href;
  }

  // Load published memorial records from Supabase.
  async function getAll() {
    const supabaseClient = window.WeLostSupabase;

    if (
      !supabaseClient ||
      typeof supabaseClient.from !== "function"
    ) {
      throw new Error(
        "Supabase is not connected. Please check the Supabase SDK and client script."
      );
    }

    const { data, error } = await supabaseClient
      .from("memorials")
      .select("*")
      .eq("is_published", true);

    if (error) {
      console.error(
        "We Lost: Supabase data loading error:",
        error
      );

      throw new Error(
        "Could not load published memorials from the database. Please check your Supabase connection and database permissions."
      );
    }

    if (!Array.isArray(data)) {
      throw new Error(
        "Supabase returned an invalid memorial data structure."
      );
    }

    // Keep only valid public memorial records.
    return data.filter(function (record) {
      return (
        record &&
        typeof record === "object" &&
        record.id !== undefined &&
        record.id !== null &&
        record.full_name &&
        typeof record.full_name === "string"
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

// Make the data manager available to other scripts.
window.WeLostData = WeLostData;
