/**
 * MedMate Medicine Management (Stage 6)
 *
 * Handles adding, viewing, editing, deleting, searching, and filtering
 * medicines for the active local profile.
 */

const MedMateMedicines = (() => {
  let editingId = null;

  function _todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function isCompleted(med) {
    if (!med.endDate) return false;
    return med.endDate < _todayStr();
  }

  function _showMessage(text, type = "success") {
    const box = document.getElementById("med-form-message");
    if (!box) return;
    box.textContent = text;
    box.className = `alert alert-${type}`;
    box.style.display = "block";
    setTimeout(() => {
      box.style.display = "none";
    }, 3500);
  }

  function _resetForm() {
    editingId = null;
    const form = document.getElementById("medicine-form");
    if (form) form.reset();
    const startInput = document.getElementById("med-start-date");
    if (startInput) startInput.value = _todayStr();
    const title = document.getElementById("med-form-title");
    if (title) title.textContent = "Add Medicine";
    const submitBtn = document.getElementById("med-submit-btn");
    if (submitBtn) submitBtn.textContent = "Save Medicine";
    const cancelBtn = document.getElementById("med-cancel-btn");
    if (cancelBtn) cancelBtn.style.display = "none";
    document.querySelectorAll('input[name="med-day"]').forEach((cb) => {
      cb.checked = true;
    });
  }

  function _populateForm(med) {
    editingId = med.id;
    document.getElementById("med-name").value = med.name;
    document.getElementById("med-dosage").value = med.dosage;
    document.getElementById("med-form-type").value = med.formType;
    document.getElementById("med-instructions").value = med.instructions;
    document.getElementById("med-start-date").value = med.startDate;
    document.getElementById("med-end-date").value = med.endDate || "";
    document.getElementById("med-frequency").value = med.frequency;
    document.getElementById("med-times").value = (med.times || []).join(", ");
    document.getElementById("med-notes").value = med.notes || "";
    const activeDays = med.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    document.querySelectorAll('input[name="med-day"]').forEach((cb) => {
      cb.checked = activeDays.includes(cb.value);
    });

    document.getElementById("med-form-title").textContent = "Edit Medicine";
    document.getElementById("med-submit-btn").textContent = "Update Medicine";
    document.getElementById("med-cancel-btn").style.display = "inline-block";
    document.getElementById("medicine-form").scrollIntoView({ behavior: "smooth" });
  }

  function renderList() {
    const container = document.getElementById("medicines-list");
    if (!container) return;

    const search = (document.getElementById("med-search")?.value || "")
      .trim()
      .toLowerCase();
    const filter = document.getElementById("med-filter")?.value || "all";

    const data = MedMateStorage.getUserData();
    const filtered = data.medicines.filter((med) => {
      const matchesName = med.name.toLowerCase().includes(search);
      const completed = isCompleted(med);
      if (filter === "active" && completed) return false;
      if (filter === "completed" && !completed) return false;
      return matchesName;
    });

    if (filtered.length === 0) {
      container.innerHTML =
        '<p class="empty-state">No matching medicines found.</p>';
      return;
    }

    container.innerHTML = "";
    filtered.forEach((med) => {
      const completed = isCompleted(med);
      const card = document.createElement("div");
      card.className = "med-item";
      card.innerHTML = `
        <div class="med-item-header">
          <div>
            <strong>${med.name}</strong>
            <span class="badge ${completed ? "badge-muted" : med.paused ? "badge-paused" : "badge-active"}">
              ${completed ? "Completed" : med.paused ? "Paused" : "Active"}
            </span>
          </div>
          <div class="med-actions">
            ${!completed ? `<button type="button" class="btn btn-secondary btn-sm" data-action="toggle-pause">${med.paused ? "Resume" : "Pause"}</button>` : ""}
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="delete">Delete</button>
          </div>
        </div>
        <p class="muted">${med.dosage} · ${med.formType} · ${med.frequency}</p>
        <p class="med-detail"><strong>Times:</strong> ${(med.times || []).join(", ") || "As needed"}</p>
        <p class="med-detail"><strong>Days:</strong> ${(med.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]).join(", ")}</p>
        <p class="med-detail"><strong>Instructions:</strong> ${med.instructions}</p>
        <p class="med-detail"><strong>Dates:</strong> ${med.startDate}${med.endDate ? " to " + med.endDate : " (Ongoing)"}</p>
        ${med.notes ? `<p class="med-detail"><strong>Notes:</strong> ${med.notes}</p>` : ""}
      `;

      const pauseBtn = card.querySelector('[data-action="toggle-pause"]');
      if (pauseBtn) {
        pauseBtn.addEventListener("click", () => {
          const current = MedMateStorage.getUserData();
          const target = current.medicines.find((m) => m.id === med.id);
          if (target) {
            target.paused = !target.paused;
            MedMateStorage.saveUserData(current);
            renderList();
            if (window.MedMateApp) window.MedMateApp.refreshDashboard();
            _showMessage(`"${med.name}" ${target.paused ? "paused" : "resumed"}.`);
          }
        });
      }

      card.querySelector('[data-action="edit"]').addEventListener("click", () => {
        _populateForm(med);
      });

      card.querySelector('[data-action="delete"]').addEventListener("click", () => {
        if (!confirm(`Delete "${med.name}"? Historical dose records will be preserved.`)) {
          return;
        }
        const current = MedMateStorage.getUserData();
        current.medicines = current.medicines.filter((m) => m.id !== med.id);
        MedMateStorage.saveUserData(current);
        if (editingId === med.id) _resetForm();
        renderList();
        if (window.MedMateApp) window.MedMateApp.refreshDashboard();
        _showMessage(`"${med.name}" removed.`);
      });

      container.appendChild(card);
    });
  }

  function init() {
    const form = document.getElementById("medicine-form");
    if (!form) return;

    _resetForm();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("med-name").value.trim();
      const dosage = document.getElementById("med-dosage").value.trim();
      const formType = document.getElementById("med-form-type").value;
      const instructions = document.getElementById("med-instructions").value.trim();
      const startDate = document.getElementById("med-start-date").value;
      const endDate = document.getElementById("med-end-date").value;
      const frequency = document.getElementById("med-frequency").value;
      const timesRaw = document.getElementById("med-times").value.trim();
      const notes = document.getElementById("med-notes").value.trim();

      if (!name || !dosage || !instructions || !startDate) {
        _showMessage("Please fill in all required fields.", "error");
        return;
      }

      if (endDate && endDate < startDate) {
        _showMessage("End date cannot be earlier than start date.", "error");
        return;
      }

      const times = timesRaw
        ? timesRaw
            .split(",")
            .map((t) => {
              const m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
              return m ? `${m[1].padStart(2, "0")}:${m[2]}` : t.trim();
            })
            .filter(Boolean)
        : [];
      const days = Array.from(document.querySelectorAll('input[name="med-day"]:checked')).map(
        (cb) => cb.value
      );
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const data = MedMateStorage.getUserData();

      if (editingId) {
        const idx = data.medicines.findIndex((m) => m.id === editingId);
        if (idx !== -1) {
          data.medicines[idx] = {
            ...data.medicines[idx],
            name,
            dosage,
            formType,
            instructions,
            startDate,
            endDate,
            frequency,
            times,
            days,
            timezone,
            notes,
          };
        }
        _showMessage(`Updated "${name}".`);
      } else {
        data.medicines.push({
          id: "med-" + Date.now(),
          userId: data.userId,
          name,
          dosage,
          formType,
          paused: false,
          days,
          timezone,
          instructions,
          startDate,
          endDate,
          frequency,
          times,
          notes,
        });
        _showMessage(`Added "${name}".`);
      }

      MedMateStorage.saveUserData(data);
      _resetForm();
      renderList();
      if (window.MedMateApp) window.MedMateApp.refreshDashboard();
    });

    document.getElementById("med-cancel-btn")?.addEventListener("click", _resetForm);
    document.getElementById("med-search")?.addEventListener("input", renderList);
    document.getElementById("med-filter")?.addEventListener("change", renderList);

    renderList();
  }

  return { init, renderList, isCompleted };
})();
