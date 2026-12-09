/**
 * MedMate Prescription Management (Stage 9)
 *
 * Handles uploading, validating, viewing, downloading, and deleting
 * prescription documents/images scoped to the active local profile.
 */

const MedMatePrescriptions = (() => {
  const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
  const ALLOWED_TYPES = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
  ];

  function _showMessage(text, type = "success") {
    const box = document.getElementById("rx-form-message");
    if (!box) return;
    box.textContent = text;
    box.className = `alert alert-${type}`;
    box.style.display = "block";
    if (type !== "error") {
      setTimeout(() => {
        box.style.display = "none";
      }, 3500);
    }
  }

  function populateMedicineSelect() {
    const select = document.getElementById("rx-medicine");
    if (!select) return;
    const data = MedMateStorage.getUserData();
    select.innerHTML = '<option value="">None</option>';
    (data.medicines || []).forEach((med) => {
      const opt = document.createElement("option");
      opt.value = med.id;
      opt.textContent = `${med.name} (${med.dosage})`;
      select.appendChild(opt);
    });
  }

  function render() {
    const container = document.getElementById("prescriptions-list");
    if (!container) return;

    populateMedicineSelect();
    const activeId = MedMateStorage.getActiveProfileId();
    const data = MedMateStorage.getUserData(activeId);
    const items = (data.prescriptions || []).filter((p) => p.userId === activeId);

    if (items.length === 0) {
      container.className = "empty-state";
      container.innerHTML = "No prescriptions uploaded yet.";
      return;
    }

    container.className = "";
    container.innerHTML = "";

    items
      .slice()
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .forEach((rx) => {
        const card = document.createElement("div");
        card.className = "med-item";
        card.innerHTML = `
          <div class="med-item-header">
            <div>
              <strong>${rx.title}</strong>
              <span class="badge badge-muted">${rx.date}</span>
            </div>
            <div class="med-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="view">View</button>
              <button type="button" class="btn btn-primary btn-sm" data-action="download">Download</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete">Delete</button>
            </div>
          </div>
          <p class="muted">File: ${rx.fileName} (${Math.round((rx.fileSize || 0) / 1024)} KB)</p>
          ${rx.medicineName ? `<p class="med-detail"><strong>Associated Medicine:</strong> ${rx.medicineName}</p>` : ""}
          ${rx.notes ? `<p class="med-detail"><strong>Notes:</strong> ${rx.notes}</p>` : ""}
        `;

        card.querySelector('[data-action="view"]').addEventListener("click", () => {
          const win = window.open();
          if (win) {
            win.document.write(
              `<iframe src="${rx.dataUrl}" style="width:100%;height:100%;border:none;" title="${rx.title}"></iframe>`
            );
          } else {
            _showMessage("Pop-up blocked. Please use Download instead.", "error");
          }
        });

        card.querySelector('[data-action="download"]').addEventListener("click", () => {
          const a = document.createElement("a");
          a.href = rx.dataUrl;
          a.download = rx.fileName || "prescription";
          a.click();
        });

        card.querySelector('[data-action="delete"]').addEventListener("click", () => {
          if (!confirm(`Delete prescription "${rx.title}"?`)) return;
          const current = MedMateStorage.getUserData(activeId);
          current.prescriptions = (current.prescriptions || []).filter(
            (p) => p.id !== rx.id
          );
          MedMateStorage.saveUserData(current, activeId);
          render();
          _showMessage(`Deleted "${rx.title}".`);
        });

        container.appendChild(card);
      });
  }

  function init() {
    const form = document.getElementById("prescription-form");
    if (!form) return;

    const dateInput = document.getElementById("rx-date");
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("rx-title").value.trim();
      const date = document.getElementById("rx-date").value;
      const medSelect = document.getElementById("rx-medicine");
      const medicineId = medSelect.value;
      const medicineName = medicineId
        ? medSelect.options[medSelect.selectedIndex].textContent
        : "";
      const notes = document.getElementById("rx-notes").value.trim();
      const fileInput = document.getElementById("rx-file");
      const file = fileInput.files && fileInput.files[0];

      if (!title || !date || !file) {
        _showMessage("Please provide a title, date, and file.", "error");
        return;
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        _showMessage(
          "Unsupported file type. Please upload a PDF, PNG, JPG, or WEBP file.",
          "error"
        );
        return;
      }

      if (file.size > MAX_BYTES) {
        _showMessage("File is too large. Maximum allowed size is 2 MB.", "error");
        return;
      }

      _showMessage("Uploading prescription...", "success");
      const reader = new FileReader();
      reader.onload = () => {
        const activeId = MedMateStorage.getActiveProfileId();
        const data = MedMateStorage.getUserData(activeId);
        data.prescriptions = data.prescriptions || [];
        data.prescriptions.push({
          id: "rx-" + Date.now(),
          userId: activeId,
          title,
          date,
          medicineId,
          medicineName,
          notes,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          dataUrl: reader.result,
          uploadedAt: new Date().toISOString(),
        });

        const saved = MedMateStorage.saveUserData(data, activeId);
        if (!saved) {
          _showMessage(
            "Failed to save prescription. Browser storage may be full.",
            "error"
          );
          return;
        }

        form.reset();
        if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
        render();
        _showMessage(`Prescription "${title}" uploaded.`);
      };
      reader.onerror = () => {
        _showMessage("Failed to read the selected file.", "error");
      };
      reader.readAsDataURL(file);
    });

    render();
  }

  return { init, render };
})();
