const WeLostData = (() => {
  const scriptEl = document.currentScript;
  const baseUrl =
    scriptEl && scriptEl.src ? scriptEl.src : window.location.href;
  const dataUrl = new URL("../data/memorials.json", baseUrl).href;

  function isValidDate(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return false;
    const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    const dt = new Date(Date.UTC(year, month - 1, day));
    return (
      dt.getUTCFullYear() === year &&
      dt.getUTCMonth() === month - 1 &&
      dt.getUTCDate() === day
    );
  }

  function getAll() {
    return fetch(dataUrl, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load memorials.json: " + response.status);
        }
        return response.json();
      })
      .then((payload) => {
        if (Array.isArray(payload)) return payload;
        if (payload && Array.isArray(payload.records)) return payload.records;
        if (payload && Array.isArray(payload.memorials)) return payload.memorials;
        return [];
      });
  }

  return {
    getAll,
    isValidDate,
  };
})();
