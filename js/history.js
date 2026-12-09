/**
 * MedMate Dose History (Stage 8)
 *
 * Displays recorded doses with filtering by medicine, date range, and status,
 * and allows editing/correcting status or notes while preserving history.
 */

const MedMateHistory = (() => {
  function _formatLoggedAt(iso) {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  function populateMedicineFilter() {
    const select = document.getElementById("history-filter-med");
    if (!select) return;
    const currentVal = select.value || "all";
    const data = MedMateStorage.getUserData();

    const names = new Set();
    (data.medicines || []).forEach((m) => names.add(m.name));
    (data.doseRecords || []).forEach((r) => {
      if (r.medicineName) names.add(r.medicineName);
    });

    select.innerHTML = '<option value="all">All Medicines</option>';
    Array.from(names)
      .sort((a, b) => a.localeCompare(b))
      .forEach((name) => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        if (name === currentVal) opt.selected = true;
        select.appendChild(opt);
      });
  }

  function render() {
    const container = document.getElementById("history-list");
    if (!container) return;

    populateMedicineFilter();

    const medFilter = document.getElementById("history-filter-med")?.value || "all";
    const statusFilter = document.getElementById("history-filter-status")?.value || "all";
    const fromDate = document.getElementById("history-filter-from")?.value || "";
    const toDate = document.getElementById("history-filter-to")?.value || "";

    const data = MedMateStorage.getUserData();
    const records = (data.doseRecords || []).filter((r) => {
      if (medFilter !== "all" && r.medicineName !== medFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (fromDate && r.date < fromDate) return false;
      if (toDate && r.date > toDate) return false;
      return true;
    });

    records.sort((a, b) => {
      const keyA = `${a.date || ""} ${a.time || ""}`;
      const keyB = `${b.date || ""} ${b.time || ""}`;
      return keyB.localeCompare(keyA);
    });

    if (records.length === 0) {
      container.className = "empty-state";
      container.innerHTML = "No matching dose records found.";
      return;
    }

    container.className = "";
    container.innerHTML = "";

    records.forEach((rec) => {
      const item = document.createElement("div");
      item.className = "history-item";
      const badgeClass =
        rec.status === "taken"
          ? "badge-taken"
          : rec.status === "missed"
          ? "badge-missed"
          : "badge-skipped";

      item.innerHTML = `
        <div>
          <strong>${rec.medicineName || "Unknown Medicine"}</strong>
          ${rec.dosage ? `<span class="muted">(${rec.dosage})</span>` : ""}
          <span class="badge ${badgeClass}">${rec.status.toUpperCase()}</span>
          <div class="muted">
            Scheduled: <strong>${rec.date}</strong> at <strong>${rec.time}</strong>
            · Recorded: ${_formatLoggedAt(rec.loggedAt)}
          </div>
          ${rec.notes ? `<div class="med-detail"><strong>Notes:</strong> ${rec.notes}</div>` : ""}
        </div>
        <div class="dose-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-action="edit-status">Edit</button>
        </div>
      `;

      item.querySelector('[data-action="edit-status"]').addEventListener("click", () => {
        const nextStatus = prompt(
          `Update status for ${rec.medicineName} (${rec.date} ${rec.time}) — enter taken, skipped, or missed:`,
          rec.status
        );
        if (!nextStatus) return;
        const normalized = nextStatus.trim().toLowerCase();
        if (!["taken", "skipped", "missed"].includes(normalized)) {
          alert("Invalid status. Please enter taken, skipped, or missed.");
          return;
        }
        const nextNotes = prompt("Optional note:", rec.notes || "");
        MedMateStorage.updateDoseRecord(rec.id, {
          status: normalized,
          notes: nextNotes !== null ? nextNotes.trim() : rec.notes || "",
        });
        render();
        if (window.MedMateApp) window.MedMateApp.refreshDashboard();
      });

      container.appendChild(item);
    });
  }

  function init() {
    [
      "history-filter-med",
      "history-filter-status",
      "history-filter-from",
      "history-filter-to",
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", render);
    });
    render();
  }

  return { init, render };
})();
