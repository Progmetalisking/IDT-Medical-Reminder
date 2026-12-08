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

  function renderDashboard() {
    const profiles = MedMateStorage.getProfiles();
    const activeId = MedMateStorage.getActiveProfileId();
    const activeProfile = profiles.find((p) => p.id === activeId);
    const data = MedMateStorage.getUserData(activeId);

    document.getElementById("welcome-heading").textContent =
      `Welcome, ${activeProfile ? activeProfile.name : "User"}`;
    document.getElementById("stat-medicines").textContent = data.medicines.length;

    const today = new Date().toISOString().slice(0, 10);
    const takenToday = data.doseRecords.filter(
      (d) => d.status === "taken" && (d.recordedAt || "").startsWith(today)
    ).length;

    document.getElementById("stat-taken").textContent = takenToday;
    document.getElementById("stat-pending").textContent = Math.max(
      0,
      data.medicines.length - takenToday
    );
  }

  profileSelect.addEventListener("change", (e) => {
    MedMateStorage.setActiveProfileId(e.target.value);
    renderDashboard();
  });

  addProfileBtn.addEventListener("click", () => {
    const name = prompt("Enter a name for the new local profile:");
    if (!name || !name.trim()) return;
    MedMateStorage.createProfile(name);
    renderProfiles();
    renderDashboard();
  });

  renderProfiles();
  renderDashboard();
});
