// js/search.js

const MemorialSearch = (() => {
  let allSortedRecords = [];
  let onResultsUpdate = null;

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

  function updateStatusText(filteredCount, totalCount, isFiltered) {
    const statusEl = document.getElementById("search-status");
    if (!statusEl) return;

    if (!isFiltered) {
      statusEl.textContent = `Showing all ${totalCount} verified records in chronological order`;
    } else {
      statusEl.textContent = `Showing ${filteredCount} of ${totalCount} records`;
    }
  }

  function executeSearch() {
    const queryInput = document.getElementById("search-name-input");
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

    updateStatusText(filteredRecords.length, allSortedRecords.length, isFiltered);

    if (typeof onResultsUpdate === "function") {
      onResultsUpdate(filteredRecords, isFiltered);
    }
  }

  function clearFilters() {
    const queryInput = document.getElementById("search-name-input");
    const districtSelect = document.getElementById("filter-district");
    const yearSelect = document.getElementById("filter-year");
    const categorySelect = document.getElementById("filter-category");

    if (queryInput) queryInput.value = "";
    if (districtSelect) districtSelect.value = "";
    if (yearSelect) yearSelect.value = "";
    if (categorySelect) categorySelect.value = "";

    executeSearch();
  }

  function init(sortedRecords, renderCallback) {
    allSortedRecords = Array.isArray(sortedRecords) ? sortedRecords : [];
    onResultsUpdate = renderCallback;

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

    const form = document.getElementById("memorial-search-form");
    const queryInput = document.getElementById("search-name-input");
    const districtSelect = document.getElementById("filter-district");
    const yearSelect = document.getElementById("filter-year");
    const categorySelect = document.getElementById("filter-category");
    const clearBtn = document.getElementById("clear-filters-btn");

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        executeSearch();
      });
    }

    if (queryInput) {
      queryInput.addEventListener("input", executeSearch);
    }
    if (districtSelect) {
      districtSelect.addEventListener("change", executeSearch);
    }
    if (yearSelect) {
      yearSelect.addEventListener("change", executeSearch);
    }
    if (categorySelect) {
      categorySelect.addEventListener("change", executeSearch);
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", clearFilters);
    }

    updateStatusText(allSortedRecords.length, allSortedRecords.length, false);
  }

  return {
    init,
    executeSearch,
    clearFilters,
  };
})();
