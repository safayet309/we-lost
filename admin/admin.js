
/**
 * We Lost — Admin Controller
 * Supabase Database + Storage
 * Dynamic Incident Category Integration
 */

(function () {
  "use strict";

  const BUCKET_NAME = "memorial-photos";
  const MAX_FILE_SIZE = 8 * 1024 * 1024;
  const MAX_IMAGE_DIMENSION = 1600;

  let supabaseClient;
  let currentRecord = null;
  let selectedPhoto = null;
  let currentPhotoUrl = "";
  let currentMode = "add";
  let previewObjectUrl = null;

  const $ = (selector) => document.querySelector(selector);

  function showMessage(message, type = "success") {
    const feedback = $("#form-feedback");

    if (!feedback) return;

    feedback.textContent = message;
    feedback.style.color =
      type === "error" ? "#d98d83" : "#9bb99d";
  }

  function setLoading(loading) {
    const button = document.querySelector(
      '#memorial-form button[type="submit"]'
    );

    if (!button) return;

    button.disabled = loading;

    if (loading) {
      button.textContent = "Please wait...";
    } else {
      button.textContent =
        currentMode === "edit"
          ? "Update memorial"
          : "Save memorial";
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      }[char];
    });
  }

  // Verify authenticated administrator.
  async function requireAdmin() {
    supabaseClient = window.WeLostSupabase;

    if (!supabaseClient) {
      throw new Error("Supabase client is not available.");
    }

    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) {
      window.location.replace("login.html");
      return false;
    }

    if (data.user.app_metadata?.role !== "admin") {
      await supabaseClient.auth.signOut();
      window.location.replace("login.html");
      return false;
    }

    return true;
  }

  // ==========================================
  // DYNAMIC INCIDENT CATEGORY SYSTEM
  // ==========================================

  // Load active incident categories from Supabase.
  async function loadIncidentCategories(form) {
    const field = form.elements.namedItem("incident_category");

    if (!field || field.tagName !== "SELECT") {
      return;
    }

    const { data, error } = await supabaseClient
      .from("incident_categories")
      .select("category_name")
      .eq("is_active", true)
      .order("category_name", { ascending: true });

    if (error) {
      throw new Error(
        "Could not load incident categories: " + error.message
      );
    }

    const previousValue = field.value;
    const categories = data || [];

    const fragment = document.createDocumentFragment();

    // Default option.
    const placeholder = document.createElement("option");

    placeholder.value = "";
    placeholder.textContent = "Select category";

    fragment.appendChild(placeholder);

    // Add categories from Supabase.
    categories.forEach(function (item) {
      const option = document.createElement("option");

      option.value = item.category_name;
      option.textContent = item.category_name;

      fragment.appendChild(option);
    });

    // Preserve a category belonging to an older record.
    if (
      previousValue &&
      !categories.some(function (item) {
        return item.category_name === previousValue;
      })
    ) {
      const legacyOption = document.createElement("option");

      legacyOption.value = previousValue;
      legacyOption.textContent =
        previousValue + " (existing record)";

      fragment.appendChild(legacyOption);
    }

    field.replaceChildren(fragment);

    if (previousValue) {
      field.value = previousValue;
    }
  }

  // Preserve old category values when editing existing memorials.
  function ensureCategoryOption(form, categoryValue) {
    const field = form.elements.namedItem("incident_category");

    if (
      !field ||
      field.tagName !== "SELECT" ||
      categoryValue === undefined ||
      categoryValue === null ||
      categoryValue === ""
    ) {
      return;
    }

    const value = String(categoryValue);

    const exists = Array.from(field.options).some(function (option) {
      return option.value === value;
    });

    if (!exists) {
      const option = document.createElement("option");

      option.value = value;
      option.textContent = value + " (existing record)";

      field.appendChild(option);
    }
  }

  // ==========================================
  // FORM FIELD MANAGEMENT
  // ==========================================

  function setField(form, name, value) {
    const field = form.elements.namedItem(name);

    if (!field || value === undefined || value === null) {
      return;
    }

    if (name === "death_time") {
      field.value = String(value).slice(0, 5);
      return;
    }

    if (name === "is_published") {
      field.value = value ? "true" : "false";
      return;
    }

    field.value = String(value);
  }

  function populateForm(form, record) {

    // Preserve an old category even if it is no longer active.
    ensureCategoryOption(form, record.incident_category);

    const fields = [
      "full_name",
      "death_date",
      "death_time",
      "hometown",
      "district",
      "death_location",
      "cause_of_death",
      "incident_category",
      "incident_description",
      "source_title",
      "source_publication_date",
      "source_url",
      "image_credit",
      "image_permission_status",
      "verification_status",
      "is_published"
    ];

    fields.forEach(function (name) {
      setField(form, name, record[name]);
    });

    currentPhotoUrl = record.photograph_url || "";

    showPhoto(currentPhotoUrl);
  }

  // ==========================================
  // PHOTO PREVIEW
  // ==========================================

  function showPhoto(source) {
    const preview = $("#photo-preview");

    if (!preview) return;

    if (!source) {
      preview.innerHTML = "<span>No photograph selected</span>";
      return;
    }

    preview.innerHTML =
      '<img src="' + escapeHtml(source) +
      '" alt="Memorial photograph preview">';
  }

  // ==========================================
  // IMAGE CONVERSION TO WEBP
  // ==========================================

  function convertToWebP(file) {
    return new Promise(function (resolve, reject) {
      const objectUrl = URL.createObjectURL(file);

      const image = new Image();

      image.onload = function () {
        try {
          const scale = Math.min(
            1,
            MAX_IMAGE_DIMENSION / Math.max(
              image.naturalWidth,
              image.naturalHeight
            )
          );

          const width = Math.max(
            1,
            Math.round(image.naturalWidth * scale)
          );

          const height = Math.max(
            1,
            Math.round(image.naturalHeight * scale)
          );

          const canvas = document.createElement("canvas");

          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error(
              "Image processing is not supported."
            );
          }

          context.drawImage(image, 0, 0, width, height);

          canvas.toBlob(
            function (blob) {
              URL.revokeObjectURL(objectUrl);

              if (!blob || blob.type !== "image/webp") {
                reject(
                  new Error(
                    "WEBP conversion failed in this browser."
                  )
                );
                return;
              }

              resolve(blob);
            },
            "image/webp",
            0.82
          );

        } catch (error) {
          URL.revokeObjectURL(objectUrl);
          reject(error);
        }
      };

      image.onerror = function () {
        URL.revokeObjectURL(objectUrl);

        reject(
          new Error("Could not read the selected image.")
        );
      };

      image.src = objectUrl;
    });
  }

  // ==========================================
  // SLUG GENERATION
  // ==========================================

  function createSlug(name) {
    const base = String(name)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100);

    const suffix = Date.now().toString(36);

    return (base || "memorial") + "-" + suffix;
  }

  // ==========================================
  // PHOTO UPLOAD
  // ==========================================

  async function uploadPhoto(file) {
    const webpBlob = await convertToWebP(file);

    const uniquePart =
      window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : Date.now() + "-" +
          Math.random().toString(36).slice(2);

    const filePath =
      new Date().getFullYear() +
      "/" + uniquePart + ".webp";

    const { error } = await supabaseClient.storage
      .from(BUCKET_NAME)
      .upload(filePath, webpBlob, {
        contentType: "image/webp",
        cacheControl: "3600",
        upsert: false
      });

    if (error) {
      throw error;
    }

    const { data } = supabaseClient.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      url: data.publicUrl,
      path: filePath
    };
  }

  // ==========================================
  // COLLECT FORM DATA
  // ==========================================

  function collectFormData(form) {
    const formData = new FormData(form);

    const values = {};

    formData.forEach(function (value, key) {
      if (key === "photo") return;

      values[key] = value;
    });

    values.full_name = String(
      values.full_name || ""
    ).trim();

    values.death_date = values.death_date || null;

    values.death_time = values.death_time || null;

    values.source_publication_date =
      values.source_publication_date || null;

    values.is_published =
      values.is_published === "true";

    return values;
  }

  // ==========================================
  // SAVE MEMORIAL RECORD
  // ==========================================

  async function saveRecord(form, mode, recordId) {
    const values = collectFormData(form);

    if (!values.full_name) {
      throw new Error("Please enter the full name.");
    }

    let uploadedPath = null;

    try {
      let photographUrl = currentPhotoUrl;

      if (selectedPhoto) {
        showMessage(
          "Converting and uploading photograph..."
        );

        const uploaded = await uploadPhoto(selectedPhoto);

        photographUrl = uploaded.url;
        uploadedPath = uploaded.path;
      }

      const payload = {
        ...values,
        photograph_url: photographUrl,
        updated_at: new Date().toISOString()
      };

      if (mode === "add") {

        payload.slug = createSlug(values.full_name);

        const { error } = await supabaseClient
          .from("memorials")
          .insert(payload);

        if (error) throw error;

      } else {

        const { error } = await supabaseClient
          .from("memorials")
          .update(payload)
          .eq("id", recordId);

        if (error) throw error;
      }

      showMessage(
        "Memorial record saved successfully."
      );

      window.setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 900);

    } catch (error) {

      // Remove newly uploaded image if database save fails.
      if (uploadedPath) {
        await supabaseClient.storage
          .from(BUCKET_NAME)
          .remove([uploadedPath]);
      }

      throw error;
    }
  }

  // ==========================================
  // INITIALIZE ADD / EDIT FORM
  // ==========================================

  async function initForm() {
    const form = $("#memorial-form");

    if (!form) return;

    const mode = document.body.dataset.mode || "add";

    currentMode = mode;

    const params = new URLSearchParams(
      window.location.search
    );

    const recordId = params.get("id");

    const photoInput = $("#photo-file");

    try {

      // Verify administrator.
      const allowed = await requireAdmin();

      if (!allowed) return;

      // ========================================
      // LOAD DYNAMIC INCIDENT CATEGORIES
      // ========================================

      try {

        await loadIncidentCategories(form);

      } catch (categoryError) {

        console.error(
          "Incident category loading failed:",
          categoryError
        );

        showMessage(
          "Incident categories could not be loaded. Please check the category table and permissions.",
          "error"
        );
      }

      // ========================================
      // LOAD EXISTING RECORD FOR EDITING
      // ========================================

      if (mode === "edit") {

        if (!recordId) {
          throw new Error(
            "No memorial record ID was provided."
          );
        }

        showMessage("Loading memorial record...");

        const { data, error } = await supabaseClient
          .from("memorials")
          .select("*")
          .eq("id", recordId)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            "Memorial record was not found."
          );
        }

        currentRecord = data;

        populateForm(form, data);

        showMessage(
          "Record loaded. You can now edit it."
        );
      }

      // ========================================
      // PHOTO SELECTION AND PREVIEW
      // ========================================

      if (photoInput) {

        photoInput.addEventListener(
          "change",
          function () {

            const file = photoInput.files?.[0];

            if (!file) return;

            if (
              ![
                "image/jpeg",
                "image/png",
                "image/webp"
              ].includes(file.type)
            ) {

              showMessage(
                "Please choose a JPG, PNG or WEBP image.",
                "error"
              );

              photoInput.value = "";

              return;
            }

            if (file.size > MAX_FILE_SIZE) {

              showMessage(
                "Image must be smaller than 8 MB.",
                "error"
              );

              photoInput.value = "";

              return;
            }

            selectedPhoto = file;

            // Clean up previous temporary preview URL.
            if (previewObjectUrl) {
              URL.revokeObjectURL(previewObjectUrl);
            }

            previewObjectUrl = URL.createObjectURL(file);

            showPhoto(previewObjectUrl);

            showMessage(
              "Image selected. It will be converted to WEBP and uploaded when you save."
            );
          }
        );
      }

      // ========================================
      // SAVE NEW OR UPDATED MEMORIAL
      // ========================================

      form.addEventListener(
        "submit",
        async function (event) {

          event.preventDefault();

          if (!form.reportValidity()) return;

          setLoading(true);

          showMessage(
            "Saving memorial record..."
          );

          try {

            await saveRecord(
              form,
              mode,
              recordId
            );

          } catch (error) {

            showMessage(
              error.message ||
              "Could not save the memorial record.",
              "error"
            );

            setLoading(false);
          }
        }
      );

      setLoading(false);

    } catch (error) {

      showMessage(
        error.message ||
        "Admin access could not be verified.",
        "error"
      );
    }
  }

  // ==========================================
  // INITIALIZE
  // ==========================================

  document.addEventListener(
    "DOMContentLoaded",
    initForm
  );

})();
