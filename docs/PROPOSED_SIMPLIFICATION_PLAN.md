# Proposed Simplification Plan: Adapting Nexpill into MedMate

This document explains how we propose adapting the inspected **Nexpill** repository into **MedMate** (our college project) in Stage 2, without breaking working functionality or forcing unnecessary rewrites.

---

## 1. Key Architectural Decision: Keep Flutter (Do Not Migrate to Capacitor)

- **Observation:** The downloaded Nexpill repository on `main` is already a **Flutter (Dart)** application with native Android packaging (`android/`) and working exact-alarm notifications (`flutter_local_notifications`).
- **Proposal:** **Keep Flutter and Dart.** Do **not** rewrite the app in HTML/JS + Capacitor.
- **Why this is necessary:**
  1. Rewriting 40+ Dart files, SQLite storage, and Android notification receivers into JavaScript + Capacitor would discard the most valuable, working part of the repository (reliable Android exact alarms).
  2. Flutter compiles directly to Android without needing Capacitor's WebView bridge.
  3. **Hardware consideration:** Not all 6 team members need Android Studio. Only **1–2 designated team members** need the Flutter + Android SDK installed to build APKs and test on a phone. All 6 members can read/edit Dart code in **VS Code** using the lightweight Dart/Flutter extensions.

---

## 2. Branching & Safety Strategy (Stage 2 Start)

- **Proposal:** Create a new Git branch `simplify-for-medmate` from `main` before editing any source code.
- **Why:** Keeps the original `main` branch completely intact as a safe reference/backup. Preserve `LICENSE` (GPLv3) and original copyright attribution (`Dave Koons`) in all documentation and headers.

---

## 3. Proposed Changes & Why Each Is Necessary

### Change A: Rebrand UI & Docs to MedMate (Non-destructive)
- **What:** Update app title, visible strings, and beginner documentation to **MedMate** (keeping original attribution in `LICENSE` and `README.md`).
- **Why:** Aligns the app with our college project identity while respecting open-source licensing.

### Change B: Simplify the Default User Experience (Single-User First)
- **What:** Auto-create or default to a single demo/self profile ("Me") on first launch instead of leading with multi-patient caregiver switching (`EveryoneScreen`), while keeping `Patient` data support under the hood.
- **Why:** MedMate's MVP is a personal medication reminder app. Multi-patient caregiver terminology ("who gave it?", `DoseWords`) confuses first-semester students and clutters the dashboard.

### Change C: Simplify Medicine Creation & Editing UI
- **What:** In `MedicationEditor` (`lib/ui/medication_editor.dart`), highlight the two most common schedule types (**Fixed times of day**, e.g. `08:00, 21:00`, and **Every X hours**, e.g. `IntervalSchedule`), and tuck advanced types (date tapers, dose-count tapers, PRN, inventory/refills) behind an optional "Advanced" section or postpone them from the main flow.
- **Why:** `medication_editor.dart` is currently 647 lines long. Focusing on fixed times and simple intervals makes the form much easier for beginners to understand, validate, and demonstrate.

### Change D: Keep Core Notifications & Explain Limitations
- **What:** Retain `NotificationService` (`lib/services/notification_service.dart`) and `ReminderPlanner` (`lib/domain/reminder_planner.dart`) as-is, and add clear beginner comments explaining how Android permissions (`POST_NOTIFICATIONS`, `USE_EXACT_ALARM`) and channels work.
- **Why:** The existing notification system is already tested and handles edge cases (reboots, snooze, cancelling when a medicine is edited/deleted). Rewriting it would risk breaking reminders.

### Change E: Keep Dose Tracking & History Simple
- **What:** Retain `CareScreen` (Dashboard) and `HistoryScreen` for marking doses **Taken** or **Skipped** and viewing history. Keep the SQLite `dose_events` table intact.
- **Why:** Meets MedMate's core MVP requirements without risking data-layer bugs.

### Change F: Add Modular Foundations for MedMate's Two New Features
1. **Prescription Storage (`lib/features/prescriptions/` or `lib/ui/prescriptions_screen.dart`):**
   - **What:** Add a clean, beginner-friendly screen and SQLite table (or local file/metadata store) to record prescription details (doctor name, date, notes, and optional local image path/metadata).
   - **Why:** Fulfils Feature 5 safely. If image picking or OCR is added later, all extracted fields must require **manual user verification** before saving—never auto-scheduling doses.
2. **General Medicine Information (`lib/ui/medicine_info_screen.dart`):**
   - **What:** Add a clean, read-only reference section with a clear medical disclaimer ("For general educational use only — not medical advice") and a structured placeholder/demo dataset.
   - **Why:** Fulfils Feature 6 responsibly without fabricating medical advice or calling unverified external APIs.

### Change G: Beginner-Friendly Code Comments & 6-Member Documentation
- **What:** Add plain-English comments to entry points (`main.dart`, `care_store.dart`, `database.dart`, `notification_service.dart`) and create all required docs:
  - `README.md` (updated for MedMate)
  - `docs/BEGINNER_GUIDE.md`
  - `docs/CODE_WALKTHROUGH.md`
  - `docs/TEAM_WORK_ALLOCATION.md` (mapping all 6 team members to real files)
  - `docs/ANDROID_INTEGRATION.md` (explaining APK, Gradle, `AndroidManifest.xml`, `classes.dex`, and Flutter's Android build)
  - `docs/TESTING_CHECKLIST.md`
- **Why:** Ensures all 6 first-semester team members can open the project in VS Code, understand how data flows, modify their assigned feature, and explain it in the college presentation.

---

## 4. What Will NOT Be Changed

- **Database engine (`sqflite`)** and core table columns (avoids destructive migrations).
- **Domain timing engine (`lib/domain/scheduling.dart`, `reminder_planner.dart`)** (already verified by 2,114+ golden test cases).
- **GPLv3 `LICENSE`** and original author attribution.
- **Offline-first design** (no unnecessary backend server, login system, or paid APIs).
