/**
 * MedMate Application Shell
 *
 * Handles navigation between sections, local profile switching,
 * and rendering the Dashboard summary.
 */

document.addEventListener("DOMContentLoaded", () => {
  const navButtons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".page-section");
  const profileSelect = document.getElementById("profile-select");
  const addProfileBtn = document.getElementById("add-profile-btn");

  function showSection(sectionName) {
    navButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === sectionName);
    });
    sections.forEach((sec) => {
      sec.classList.toggle("active", sec.id === `section-${sectionName}`);
    });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => showSection(btn.dataset.section));
  });

  function renderProfiles() {
    const profiles = MedMateStorage.getProfiles();
    const activeId = MedMateStorage.getActiveProfileId();
    profileSelect.innerHTML = "";
    profiles.forEach((profile) => {
      const option = document.createElement("option");
      option.value = profile.id;
      option.textContent = profile.name;
      if (profile.id === activeId) option.selected = true;
      profileSelect.appendChild(option);
    });
  }

  function getTodayInfo() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayName = dayNames[now.getDay()];
    const nowHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return { dateStr, dayName, nowHHMM };
  }

  function buildTodayDoses(data) {
    const { dateStr, dayName, nowHHMM } = getTodayInfo();
    const doses = [];
    const records = data.doseRecords || [];

    data.medicines.forEach((med) => {
      if (med.paused) return;
      if (med.startDate && med.startDate > dateStr) return;
      if (med.endDate && med.endDate < dateStr) return;
      const days = med.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      if (!days.includes(dayName)) return;

      (med.times || []).forEach((time) => {
        const record = records.find(
          (r) => r.medicineId === med.id && r.date === dateStr && r.time === time
        );
        let category = "upcoming";
        if (record) {
          category = "completed";
        } else if (time < nowHHMM) {
          category = "overdue";
        }
        doses.push({
          medicineId: med.id,
          name: med.name,
          dosage: med.dosage,
          instructions: med.instructions,
          date: dateStr,
          time,
          category,
          status: record ? record.status : "pending",
        });
      });
    });

    doses.sort((a, b) => a.time.localeCompare(b.time));
    return doses;
  }

  function renderDoseList(containerId, doses, emptyText) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (doses.length === 0) {
      el.className = "empty-state";
      el.innerHTML = emptyText;
      return;
    }
    el.className = "";
    el.innerHTML = "";
    doses.forEach((dose) => {
      const row = document.createElement("div");
      row.className = "dose-row";
      const badge =
        dose.category === "overdue"
          ? '<span class="badge badge-overdue">Overdue</span>'
          : dose.category === "completed"
          ? `<span class="badge badge-muted">${dose.status === "skipped" ? "Skipped" : "Taken"}</span>`
          : '<span class="badge badge-active">Upcoming</span>';

      row.innerHTML = `
        <div>
          <strong>${dose.time}</strong> — <strong>${dose.name}</strong> (${dose.dosage}) ${badge}
          <div class="muted">${dose.instructions}</div>
        </div>
        <div class="dose-actions">
          ${
            dose.category !== "completed"
              ? `<button type="button" class="btn btn-primary btn-sm" data-dose-action="taken">Take</button>
                 <button type="button" class="btn btn-secondary btn-sm" data-dose-action="skipped">Skip</button>
                 ${
                   dose.category === "overdue"
                     ? '<button type="button" class="btn btn-danger btn-sm" data-dose-action="missed">Mark Missed</button>'
                     : ""
                 }`
              : ""
          }
        </div>
      `;

      row.querySelectorAll("[data-dose-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          MedMateStorage.recordDoseAction(
            dose.medicineId,
            dose.name,
            dose.date,
            dose.time,
            btn.dataset.doseAction,
            "",
            dose.dosage
          );
          renderDashboard();
          if (window.MedMateHistory) MedMateHistory.render();
        });
      });
      el.appendChild(row);
    });
  }

  function renderDashboard() {
    const profiles = MedMateStorage.getProfiles();
    const activeId = MedMateStorage.getActiveProfileId();
    const activeProfile = profiles.find((p) => p.id === activeId);
    const data = MedMateStorage.getUserData(activeId);

    const activeMeds = data.medicines.filter(
      (m) => !m.paused && (!window.MedMateMedicines || !MedMateMedicines.isCompleted(m))
    );
    const todayDoses = buildTodayDoses(data);
    const overdue = todayDoses.filter((d) => d.category === "overdue");
    const upcoming = todayDoses.filter((d) => d.category === "upcoming");
    const completed = todayDoses.filter((d) => d.category === "completed");

    document.getElementById("welcome-heading").textContent =
      `Welcome, ${activeProfile ? activeProfile.name : "User"}`;
    document.getElementById("stat-medicines").textContent = activeMeds.length;
    document.getElementById("stat-scheduled").textContent = todayDoses.length;
    document.getElementById("stat-taken").textContent = completed.filter(
      (d) => d.status === "taken"
    ).length;
    document.getElementById("stat-skipped").textContent = completed.filter(
      (d) => d.status === "skipped"
    ).length;
    document.getElementById("stat-pending").textContent = overdue.length + upcoming.length;

    renderDoseList("dashboard-overdue-list", overdue, "No overdue doses.");
    renderDoseList("dashboard-upcoming-list", upcoming, "No upcoming doses for today.");
    renderDoseList(
      "dashboard-medicines-list",
      todayDoses,
      'No scheduled doses for today. Go to <strong>Medicines</strong> to add one.'
    );
    renderDoseList("dashboard-completed-list", completed, "No doses completed yet today.");
  }

  function updateNotificationBanner() {
    const statusText = document.getElementById("notification-status-text");
    const btn = document.getElementById("enable-notifications-btn");
    if (!statusText || !btn) return;

    if (!("Notification" in window)) {
      statusText.textContent = "Browser notifications are not supported in this browser.";
      btn.style.display = "none";
      return;
    }

    if (Notification.permission === "granted") {
      statusText.textContent = "Browser reminders are enabled while this tab is open.";
      btn.style.display = "none";
    } else if (Notification.permission === "denied") {
      statusText.textContent =
        "Notifications are blocked in your browser settings. Please enable them in site permissions to receive reminders.";
      btn.style.display = "none";
    } else {
      statusText.textContent =
        "Enable browser notifications to get alerted at your scheduled medicine times while this tab is open.";
      btn.style.display = "inline-block";
    }
  }

  function checkDueReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const data = MedMateStorage.getUserData();
    const { nowHHMM } = getTodayInfo();
    const doses = buildTodayDoses(data);

    doses.forEach((dose) => {
      if (dose.category === "completed") return;
      if (dose.time !== nowHHMM) return;
      const key = `${dose.medicineId}|${dose.date}|${dose.time}`;
      if (MedMateStorage.isDoseNotified(key)) return;

      try {
        new Notification(`MedMate Reminder: ${dose.name}`, {
          body: `Scheduled for ${dose.time} — ${dose.dosage}. ${dose.instructions}`,
        });
        MedMateStorage.markDoseNotified(key);
      } catch (err) {
        console.error("Failed to display notification:", err);
      }
    });
  }

  profileSelect.addEventListener("change", (e) => {
    MedMateStorage.setActiveProfileId(e.target.value);
    renderDashboard();
    if (typeof MedMateMedicines !== "undefined") MedMateMedicines.renderList();
    if (typeof MedMateHistory !== "undefined") MedMateHistory.render();
    if (typeof MedMatePrescriptions !== "undefined") MedMatePrescriptions.render();
    if (typeof MedMateMedicineInfo !== "undefined") MedMateMedicineInfo.render();
  });

  addProfileBtn.addEventListener("click", () => {
    const name = prompt("Enter a name for the new local profile:");
    if (!name || !name.trim()) return;
    MedMateStorage.createProfile(name);
    renderProfiles();
    renderDashboard();
    if (typeof MedMateMedicines !== "undefined") MedMateMedicines.renderList();
    if (typeof MedMateHistory !== "undefined") MedMateHistory.render();
    if (typeof MedMatePrescriptions !== "undefined") MedMatePrescriptions.render();
    if (typeof MedMateMedicineInfo !== "undefined") MedMateMedicineInfo.render();
  });

  window.MedMateApp = { refreshDashboard: renderDashboard };

  const enableNotifBtn = document.getElementById("enable-notifications-btn");
  if (enableNotifBtn) {
    enableNotifBtn.addEventListener("click", async () => {
      if (!("Notification" in window)) return;
      await Notification.requestPermission();
      updateNotificationBanner();
    });
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch((err) => {
      console.warn("Service worker registration skipped/failed:", err);
    });
  }

  if (typeof MedMateMedicines !== "undefined") MedMateMedicines.init();
  if (typeof MedMateHistory !== "undefined") MedMateHistory.init();
  if (typeof MedMatePrescriptions !== "undefined") MedMatePrescriptions.init();
  if (typeof MedMateMedicineInfo !== "undefined") MedMateMedicineInfo.init();
  renderProfiles();
  renderDashboard();
  updateNotificationBanner();
  checkDueReminders();
  setInterval(checkDueReminders, 30000);
});
