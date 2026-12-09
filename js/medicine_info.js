/**
 * MedMate Medicine Information (Stage 9)
 *
 * Provides links to trusted public health references (MedlinePlus, NHS, DailyMed)
 * and displays user-entered medicine notes separately without inventing medical claims.
 */

const MedMateMedicineInfo = (() => {
  function renderUserNotes() {
    const container = document.getElementById("user-med-notes-list");
    if (!container) return;
    const data = MedMateStorage.getUserData();
    const meds = (data.medicines || []).filter(
      (m) => (m.instructions && m.instructions.trim()) || (m.notes && m.notes.trim())
    );

    if (meds.length === 0) {
      container.className = "empty-state";
      container.innerHTML = "No medicine notes recorded yet.";
      return;
    }

    container.className = "";
    container.innerHTML = meds
      .map(
        (m) => `
        <div class="med-item">
          <strong>${m.name}</strong> <span class="muted">(${m.dosage})</span>
          <span class="badge badge-muted">User-Entered</span>
          <p class="med-detail"><strong>Instructions:</strong> ${m.instructions || "—"}</p>
          ${m.notes ? `<p class="med-detail"><strong>Notes:</strong> ${m.notes}</p>` : ""}
        </div>
      `
      )
      .join("");
  }

  function init() {
    const searchBtn = document.getElementById("med-info-search-btn");
    const searchInput = document.getElementById("med-info-search");
    if (searchBtn && searchInput) {
      searchBtn.addEventListener("click", () => {
        const query = searchInput.value.trim();
        if (!query) return;
        const url = `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=${encodeURIComponent(query)}`;
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }
    renderUserNotes();
  }

  return { init, render: renderUserNotes };
})();
