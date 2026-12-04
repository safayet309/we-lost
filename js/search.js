const MemorialSearch = (() => {
  let allSortedRecords = [];

  function populateSelect(selectEl, items, defaultLabel) {
    if (!selectEl) return;
    selectEl.innerHTML = `<option value="">${defaultLabel}</option>`;
    items.forEach((item) => {
      const option = document.createElement("option");
      option.value = item;
      option.textContent = item;
      selectEl.appendChild(option);
    });
  }

  function updateUIState(filteredCount, totalCount, isFiltered) {
    const countEl = document.getElementById("gallery-count");
    const emptyEl = document.getElementById("gallery-empty");
    const gridEl = document.getElementById("gallery-grid");

    if (countEl) {
      countEl.textContent = isFiltered
        ? `Showing ${filteredCount} of ${totalCount} remembered lives`
        : `Showing all ${totalCount} remembered lives`;
    }

    if (emptyEl && gridEl) {
      if (filteredCount === 0) {
        emptyEl.hidden = false;
        gridEl.hidden = true;
      } else {
        emptyEl.hidden = true;
        gridEl.hidden = false;
      }
    }
  }

  function executeSearch() {
    const queryInput = document.getElementById("search-name");
    const districtSelect = document.getElementById("filter-district");
    const yearSelect = document.getElementById("filter-year");
    const categorySelect = document.getElementById("filter-category");

    const criteria = {
      query: queryInput ? queryInput.value : "",
      district: districtSelect ? districtSelect.value : "",
      year: yearSelect ? yearSelect.value : "",
      category: categorySelect ? categorySelect.value : "",
    };

    const isFiltered = Boolean(
      criteria.query.trim() ||
        criteria.district ||
        criteria.year ||
        criteria.category
    );

    const filteredRecords = MemorialFilters.applyFilters(
      allSortedRecords,
      criteria
    );

    updateUIState(filteredRecords.length, allSortedRecords.length, isFiltered);

    if (filteredRecords.length > 0 && typeof WeLostCards !== "undefined") {
      WeLostCards.render(filteredRecords, allSortedRecords.length);
    }
  }

  function init(sortedRecords) {
    allSortedRecords = Array.isArray(sortedRecords) ? sortedRecords : [];

    const options = MemorialFilters.getFilterOptions(allSortedRecords);
    populateSelect(
      document.getElementById("filter-district"),
      options.districts,
      "All Districts"
    );
    populateSelect(
      document.getElementById("filter-year"),
      options.years,
      "All Years"
    );
    populateSelect(
      document.getElementById("filter-category"),
      options.categories,
      "All Categories"
    );

    const form = document.getElementById("search-form");
    const queryInput = document.getElementById("search-name");
    const districtSelect = document.getElementById("filter-district");
    const yearSelect = document.getElementById("filter-year");
    const categorySelect = document.getElementById("filter-category");

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        executeSearch();
      });

      form.addEventListener("reset", () => {
        setTimeout(executeSearch, 0);
      });
    }

    if (queryInput) queryInput.addEventListener("input", executeSearch);
    if (districtSelect) districtSelect.addEventListener("change", executeSearch);
    if (yearSelect) yearSelect.addEventListener("change", executeSearch);
    if (categorySelect) categorySelect.addEventListener("change", executeSearch);

    updateUIState(allSortedRecords.length, allSortedRecords.length, false);
  }

  document.addEventListener("welost:ready", (e) => {
    const records = (e.detail && e.detail.records) || (window.WeLostApp && window.WeLostApp.records) || [];
    init(records);
  });

  return {
    init,
    executeSearch,
  };
})();
