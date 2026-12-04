// js/filters.js

const MemorialFilters = (() => {
  function extractYear(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    const match = dateStr.match(/^(\d{4})/);
    return match ? match[1] : null;
  }

  function getFilterOptions(records) {
    const districts = new Set();
    const years = new Set();
    const categories = new Set();

    records.forEach((record) => {
      if (record.district && record.district.trim()) {
        districts.add(record.district.trim());
      }
      const year = extractYear(record.death_date);
      if (year) {
        years.add(year);
      }
      if (record.incident_category && record.incident_category.trim()) {
        categories.add(record.incident_category.trim());
      }
    });

    return {
      districts: Array.from(districts).sort((a, b) => a.localeCompare(b)),
      years: Array.from(years).sort((a, b) => a.localeCompare(b)),
      categories: Array.from(categories).sort((a, b) => a.localeCompare(b)),
    };
  }

  function applyFilters(records, criteria) {
    const query = (criteria.query || "").trim().toLowerCase();
    const district = criteria.district || "";
    const year = criteria.year || "";
    const category = criteria.category || "";

    // মূল অ্যারে পরিবর্তন না করে ফিল্টার করা হচ্ছে, তাই ক্রনোলজিক্যাল অর্ডার ঠিক থাকবে
    return records.filter((record) => {
      const nameMatch =
        !query ||
        (record.full_name && record.full_name.toLowerCase().includes(query));

      const districtMatch =
        !district ||
        (record.district && record.district.trim() === district);

      const recordYear = extractYear(record.death_date);
      const yearMatch = !year || recordYear === year;

      const categoryMatch =
        !category ||
        (record.incident_category &&
          record.incident_category.trim() === category);

      return nameMatch && districtMatch && yearMatch && categoryMatch;
    });
  }

  return {
    getFilterOptions,
    applyFilters,
  };
})();
