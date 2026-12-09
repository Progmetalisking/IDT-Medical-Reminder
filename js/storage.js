/**
 * MedMate Local Storage Layer
 *
 * Stores all data in browser localStorage, isolated per userId so one
 * local profile cannot access another profile's records.
 *
 * NOTE: Student prototype only — do not enter real patient medical records.
 */

const MedMateStorage = (() => {
  const PROFILES_KEY = "medmate_profiles_v1";
  const ACTIVE_PROFILE_KEY = "medmate_active_profile_v1";

  function _readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.error("Failed to read from localStorage:", key, err);
      return fallback;
    }
  }

  function _writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error("Failed to write to localStorage:", key, err);
      return false;
    }
  }

  function _emptyUserData(userId) {
    return {
      userId,
      medicines: [],
      schedules: [],
      doseRecords: [],
      notifiedDoses: [],
      prescriptions: [],
      notificationPreferences: {
        userId,
        browserNotificationsEnabled: false,
        soundEnabled: true,
      },
    };
  }

  function getProfiles() {
    let profiles = _readJson(PROFILES_KEY, []);
    if (profiles.length === 0) {
      profiles = [
        {
          id: "default-me",
          name: "Me (Demo)",
          createdAt: new Date().toISOString(),
        },
      ];
      _writeJson(PROFILES_KEY, profiles);
      localStorage.setItem(ACTIVE_PROFILE_KEY, profiles[0].id);
    }
    return profiles;
  }

  function getActiveProfileId() {
    const profiles = getProfiles();
    const saved = localStorage.getItem(ACTIVE_PROFILE_KEY);
    const exists = profiles.some((p) => p.id === saved);
    if (exists) return saved;
    localStorage.setItem(ACTIVE_PROFILE_KEY, profiles[0].id);
    return profiles[0].id;
  }

  function setActiveProfileId(userId) {
    localStorage.setItem(ACTIVE_PROFILE_KEY, userId);
  }

  function createProfile(name) {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const profiles = getProfiles();
    const newProfile = {
      id: "user-" + Date.now(),
      name: trimmed,
      createdAt: new Date().toISOString(),
    };
    profiles.push(newProfile);
    _writeJson(PROFILES_KEY, profiles);
    setActiveProfileId(newProfile.id);
    return newProfile;
  }

  function getUserData(userId = getActiveProfileId()) {
    const key = `medmate_user_${userId}`;
    return _readJson(key, _emptyUserData(userId));
  }

  function saveUserData(data, userId = getActiveProfileId()) {
    const key = `medmate_user_${userId}`;
    return _writeJson(key, data);
  }

  function isDoseNotified(doseKey, userId = getActiveProfileId()) {
    const data = getUserData(userId);
    return (data.notifiedDoses || []).includes(doseKey);
  }

  function markDoseNotified(doseKey, userId = getActiveProfileId()) {
    const data = getUserData(userId);
    data.notifiedDoses = data.notifiedDoses || [];
    if (!data.notifiedDoses.includes(doseKey)) {
      data.notifiedDoses.push(doseKey);
      // Keep only the last 500 keys to prevent unbounded localStorage growth
      if (data.notifiedDoses.length > 500) {
        data.notifiedDoses = data.notifiedDoses.slice(-500);
      }
      saveUserData(data, userId);
    }
  }

  function recordDoseAction(
    medicineId,
    medicineName,
    dateStr,
    timeStr,
    status,
    notes = "",
    dosage = "",
    userId = getActiveProfileId()
  ) {
    const data = getUserData(userId);
    data.doseRecords = data.doseRecords || [];
    const existingIdx = data.doseRecords.findIndex(
      (r) => r.medicineId === medicineId && r.date === dateStr && r.time === timeStr
    );
    const record = {
      id: existingIdx >= 0 ? data.doseRecords[existingIdx].id : "dose-" + Date.now(),
      userId,
      medicineId,
      medicineName,
      dosage: dosage || (existingIdx >= 0 ? data.doseRecords[existingIdx].dosage : ""),
      date: dateStr,
      time: timeStr,
      status, // "taken" | "skipped" | "missed"
      notes: notes || (existingIdx >= 0 ? data.doseRecords[existingIdx].notes || "" : ""),
      loggedAt: new Date().toISOString(),
    };
    if (existingIdx >= 0) {
      data.doseRecords[existingIdx] = record;
    } else {
      data.doseRecords.push(record);
    }
    saveUserData(data, userId);
    return record;
  }

  function updateDoseRecord(doseId, updates, userId = getActiveProfileId()) {
    const data = getUserData(userId);
    data.doseRecords = data.doseRecords || [];
    const idx = data.doseRecords.findIndex((r) => r.id === doseId);
    if (idx === -1) return null;
    data.doseRecords[idx] = {
      ...data.doseRecords[idx],
      ...updates,
      loggedAt: new Date().toISOString(),
    };
    saveUserData(data, userId);
    return data.doseRecords[idx];
  }

  return {
    getProfiles,
    getActiveProfileId,
    setActiveProfileId,
    createProfile,
    getUserData,
    saveUserData,
    isDoseNotified,
    markDoseNotified,
    recordDoseAction,
    updateDoseRecord,
  };
})();
