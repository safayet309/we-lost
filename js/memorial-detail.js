document.addEventListener("DOMContentLoaded", function () {
  var statusEl = document.getElementById("detail-status");
  var profileEl = document.getElementById("memorial-profile");
  var params = new URLSearchParams(window.location.search);
  var slugParam = params.get("slug");
  var idParam = params.get("id");

  // ---------- SEO helpers ----------
  function setMeta(attrName, key, content) {
    var el = document.head.querySelector("meta[" + attrName + '="' + key + '"]');
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }

  function setCanonical(href) {
    var link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", href);
  }

  function shorten(text, max) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (clean.length <= max) return clean;
    return clean.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
  }

  function updateSeo(record) {
    var name = record.full_name || "Memorial";
    var title = name + " — We Lost";

    var details = [];
    if (record.death_date) details.push(formatDate(record.death_date));
    var place = record.death_location || record.district || "";
    if (place) details.push(place);

    var text = "In loving memory of " + name +
      (details.length ? " — " + details.join(", ") : "") + ". " +
      (record.incident_description || "");
    var description = shorten(text, 155);

    var pageUrl = window.location.origin + window.location.pathname +
      (record.slug ? "?slug=" + encodeURIComponent(record.slug) : "");

    var shareImage = new URL(
      "../assets/images/og-image.jpg",
      window.location.href
    ).href;

    document.title = title;
    setMeta("name", "description", description);
    setMeta("name", "robots", "index, follow");
    setCanonical(pageUrl);

    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", pageUrl);
    setMeta("property", "og:image", shareImage);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", shareImage);
  }

  function showError(message) {
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.hidden = false;
    }
    if (profileEl) {
      profileEl.hidden = true;
    }
    // Do not let search engines index an empty page
    setMeta("name", "robots", "noindex");
  }

  function formatDate(isoDate) {
    if (!isoDate || typeof isoDate !== "string") return "Date unknown";
    var parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    var dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(dateObj.getTime())) return isoDate;
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function resolvePhotoPath(url) {
    if (!url || typeof url !== "string" || !url.trim()) {
      return "../assets/images/placeholders/portrait-placeholder.svg";
    }
    var trimmed = url.trim();
    if (/^(https?:\/\/|data:|\.\.\/|\/)/.test(trimmed)) {
      return trimmed;
    }
    return "../" + trimmed;
  }

  function addFact(container, label, value) {
    if (!value || !String(value).trim()) return;
    var item = document.createElement("div");
    item.className = "profile__fact-item";

    var dt = document.createElement("dt");
    dt.textContent = label;

    var dd = document.createElement("dd");
    dd.textContent = String(value).trim();

    item.appendChild(dt);
    item.appendChild(dd);
    container.appendChild(item);
  }

  function renderProfile(record) {
    updateSeo(record);

    var badgeEl = document.getElementById("profile-number");
    if (badgeEl) {
      if (record.display_number) {
        badgeEl.textContent = "#" + record.display_number;
        badgeEl.hidden = false;
      } else {
        badgeEl.hidden = true;
      }
    }

    var photoEl = document.getElementById("profile-photo");
    if (photoEl) {
      photoEl.src = resolvePhotoPath(record.photograph_url);
      photoEl.alt = record.full_name;
      photoEl.onerror = function () {
        this.onerror = null;
        this.src = "../assets/images/placeholders/portrait-placeholder.svg";
      };
    }

    var creditEl = document.getElementById("profile-image-credit");
    if (creditEl && record.image_credit && record.image_credit.trim()) {
      creditEl.textContent = "Photo credit: " + record.image_credit.trim();
      creditEl.hidden = false;
    }

    var catEl = document.getElementById("profile-category");
    if (catEl) {
      if (record.incident_category && record.incident_category.trim()) {
        catEl.textContent = record.incident_category.trim();
        catEl.hidden = false;
      } else {
        catEl.hidden = true;
      }
    }

    var nameEl = document.getElementById("profile-name");
    if (nameEl) nameEl.textContent = record.full_name || "Unnamed Memorial";

    var subtitleEl = document.getElementById("profile-subtitle");
    if (subtitleEl) {
      var dateText = formatDate(record.death_date);
      var locText = record.death_location || record.district || "";
      subtitleEl.textContent = locText ? dateText + " • " + locText : dateText;
    }

    var factsEl = document.getElementById("profile-facts");
    if (factsEl) {
      factsEl.innerHTML = "";
      addFact(factsEl, "Date of Death", formatDate(record.death_date));
      addFact(factsEl, "Time of Death", record.death_time);
      addFact(factsEl, "Place of Death", record.death_location);
      addFact(factsEl, "District", record.district);
      addFact(factsEl, "Hometown", record.hometown);
      addFact(factsEl, "Cause of Death", record.cause_of_death);
    }

    var descEl = document.getElementById("profile-description");
    if (descEl) {
      descEl.textContent =
        (record.incident_description && record.incident_description.trim()) ||
        "Verified incident details are preserved in our archive.";
    }

    var sourceBox = document.getElementById("profile-source-box");
    var sourceTitle = document.getElementById("profile-source-title");
    var sourceDate = document.getElementById("profile-source-date");
    var sourceLink = document.getElementById("profile-source-link");

    if (sourceBox && (record.source_title || record.source_url)) {
      if (sourceTitle) {
        sourceTitle.textContent = record.source_title || "Verified News Report";
      }
      if (sourceDate) {
        if (record.source_publication_date) {
          sourceDate.textContent = "Published: " + formatDate(record.source_publication_date);
          sourceDate.hidden = false;
        } else {
          sourceDate.hidden = true;
        }
      }
      if (sourceLink) {
        if (record.source_url && record.source_url.trim()) {
          sourceLink.href = record.source_url.trim();
          sourceLink.hidden = false;
        } else {
          sourceLink.hidden = true;
        }
      }
      sourceBox.hidden = false;
    }

    if (statusEl) statusEl.hidden = true;
    if (profileEl) profileEl.hidden = false;
  }

  if (!slugParam && !idParam) {
    showError("No memorial record specified. Please select a person from the gallery.");
    return;
  }

  WeLostData.getAll()
    .then(function (records) {
      var ordered = WeLostSorting.sortAndNumber(records);
      var match = ordered.find(function (item) {
        if (slugParam && item.slug === slugParam) return true;
        if (idParam && String(item.id) === String(idParam)) return true;
        return false;
      });

      if (!match) {
        showError("We could not find the requested memorial record.");
        return;
      }

      renderProfile(match);
    })
    .catch(function (err) {
      console.warn("We Lost: failed to load memorial detail.", err);
      showError("Unable to load memorial details. Please run the site using a local server.");
    });
});
