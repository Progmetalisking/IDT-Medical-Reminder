# Project Audit: Nexpill Repository

**Workspace inspected:** `c:\Users\shank\OneDrive\Desktop\IDT\Nexpill`  
**Original repository:** `https://github.com/SuperDaveOrg/Nexpill` (branch `main`, clean working tree)  
**Original licence:** GNU General Public License v3.0 (GPLv3), Copyright (C) 2026 Dave Koons (see `LICENSE`)

> [!NOTE]
> This audit was created during **Stage 1 (Inspection Only)**. No existing source files were modified or deleted, and no packages were installed.
> Also note: `flutter` and `dart` are not currently installed on this machine's `PATH`, so tests and builds could not be executed locally during this inspection.

---

## 1. Technologies Used

Even though Nexpill originally started as a React web app (PWA) earlier in its git history, **the current repository on `main` is a Flutter Android application written in Dart**.

| Layer | Technology | What it means (for beginners) |
|---|---|---|
| **Language** | Dart (`sdk: ^3.13.4`) | The programming language used by Flutter. Similar in syntax to JavaScript/Java, with strict types. |
| **UI Framework** | Flutter (Material Design) | Google's toolkit for building mobile apps where the UI is made of reusable building blocks called **Widgets**. |
| **Local Database** | SQLite via `sqflite` (`^2.4.5`) | A lightweight database stored as a single file (`nexpill.db`) directly on the phone. |
| **Notifications** | `flutter_local_notifications` (`^22.3.3`) + `timezone` (`^0.11.2`) | Schedules alarms and notifications directly on Android without needing a server or internet connection. |
| **Settings Storage** | `shared_preferences` (`^2.5.6`) | Simple key-value storage on the phone (used for small settings like chosen language or 24-hour clock). |
| **Internationalisation (l10n)** | `flutter_localizations` + `intl` + `.arb` files | Translates app text into 7 languages (English, German, Spanish, French, Italian, Portuguese, Russian). |
| **Android Build System** | Gradle (`android/app/build.gradle.kts`, Kotlin DSL) | Compiles the Dart/Flutter code and Android native configuration into an installable `.apk` file. |
| **Testing** | `flutter_test` + `sqflite_common_ffi` | Automated unit, database, and widget tests that can run on a PC without a phone. |

There is **no** Node.js/React/Capacitor code on `main`, **no** backend server, **no** cloud database, and **no** `INTERNET` permission in release builds.

---

## 2. Existing Features

Nexpill is already a feature-rich, working medication timing tracker designed for **caregivers** managing one or more patients:

1. **Multi-patient & self tracking (`Patient`)**: Track medications for yourself ("Me") and/or multiple family members (`EveryoneScreen`, `PatientsScreen`).
2. **Dashboard (`CareScreen`)**: Shows one patient's medications sorted by urgency (overdue, due now, due soon, too early, finished) with quick "Mark given" / "Skip" actions.
3. **Add / Edit / Delete Medications (`MedicationEditor`, `MedicationDraft`)**:
   - Supports 6 schedule types:
     - **Interval** (e.g., every 4 hours 45 minutes)
     - **Fixed times of day** (e.g., 08:00, 20:00)
     - **As needed / PRN** (minimum gap between doses)
     - **Date-based taper** (`TaperSchedule`, changing intervals on specific dates)
     - **Dose-count taper** (`DoseTaperSchedule`, e.g., every 24h for 5 doses, then 36h)
     - **Single dose** (`OnceSchedule`, one specific date and time)
   - Optional course end (by last day or total doses), purpose text, instructions, and inventory/refill tracking.
4. **Exact Android Reminders & Alarm Mode (`NotificationService`, `ReminderPlanner`)**:
   - Plans up to 7 days ahead (up to 400 notifications).
   - Supports early heads-up reminders, repeating overdue reminders, snooze, and "Alarm mode" (repeats alarm sound until acknowledged).
   - Notification action buttons ("Mark given", "Skip", "Snooze") work even when the app is closed.
5. **Dose History & Audit Trail (`HistoryScreen`)**:
   - Logs given and skipped doses (`DoseEvent`).
   - Supports **corrections** (`supersedesId`): instead of deleting a mistake, a new correction entry replaces it while keeping the old one struck through.
6. **Forecasting (`ForecastScreen`)**: Shows upcoming doses for the next 12 hours to 7 days (useful for loading a pill box).
7. **Inventory & Refills (`RefillDialog`, `domain/inventory.dart`)**: Tracks remaining pills and warns when supply is low.
8. **Backup, Restore & Exports (`data/backup.dart`, `export/`)**: Exports/imports JSON backups, dose history CSVs, and plain-text patient summaries via Android's file picker (`DocumentService`).
9. **Multi-language UI (`lib/l10n/`)**: 7 languages with `AppLocalizations`.

### What is NOT in Nexpill (compared to MedMate's goals)
- **No prescription storage/upload** (no image/PDF upload or OCR).
- **No general medicine information / side-effects page**.

---

## 3. Folder and File Explanations

| Path | Purpose |
|---|---|
| `pubspec.yaml` | Lists the app name, version, Flutter dependencies, fonts (`Fraunces`, `Figtree`), and logo asset. |
| `l10n.yaml` | Configures Flutter's automatic translation generator from `lib/l10n/*.arb`. |
| `lib/main.dart` | **Entry point**: initializes notifications, loads language/clock preferences, creates `CareStore`, and launches `NexpillApp`. |
| `lib/models/` | Plain data classes: `Patient`, `Medication` (and 6 schedule types), `DoseEvent`, `Refill`, `CareSnapshot`. |
| `lib/data/` | SQLite database (`database.dart`, schema v9), `CareRepository` (CRUD queries), JSON `backup.dart`, `sample_data.dart`, UUID generator (`ids.dart`). |
| `lib/domain/` | Pure Dart business logic (no UI, no database): `scheduling.dart`, `reminder_planner.dart`, `dose_history.dart`, `inventory.dart`, `forecast.dart`, `dates.dart`, `status.dart`, `wording.dart`. |
| `lib/services/` | Device/OS integrations: `notification_service.dart`, `reminder_sync.dart`, `preferences.dart`, `document_service.dart`, `app_info.dart`, `links.dart`. |
| `lib/export/` | Generates CSV dose history (`dose_history_csv.dart`) and text summaries (`patient_summary.dart`). |
| `lib/ui/` | All Flutter screens, dialogs, theme, and state (`care_store.dart` using `ChangeNotifier`, `app.dart`, `care_screen.dart`, `medication_editor.dart`, `history_screen.dart`, etc.). |
| `lib/l10n/` | Translation `.arb` files and generated `app_localizations*.dart` files. |
| `android/` | Native Android wrapper project, `AndroidManifest.xml`, Gradle build scripts (`build.gradle.kts`), and launcher icons. |
| `test/` | Automated tests covering domain logic (including 2,114 golden engine cases), database migrations, backups, exports, and UI widgets. |
| `tool/` | Shell and Dart helper scripts (`build_release.sh`, `bump_version.sh`, `sample_history.dart`, etc.). |
| `docs/` | Existing documentation (`privacy.md`, `roadmap.md`, `backup-format.md`, `port-from-pwa.md`, `RELEASING.md`, `translating.md`). |

---

## 4. Application Architecture

Nexpill uses a clean, layered architecture without heavy third-party state-management packages:

```text
  UI Screens (lib/ui/)
        │  reads CareSnapshot & calls store.change(...)
        ▼
  CareStore (lib/ui/care_store.dart — Flutter ChangeNotifier)
        │  1. runs DB edit via CareRepository
        │  2. replans notifications via syncReminders()
        │  3. reloads CareSnapshot & notifies UI
        ├──► CareRepository (lib/data/) ──► SQLite (nexpill.db)
        └──► ReminderPlanner (lib/domain/) ──► NotificationService (Android Alarms)
```

- **State management:** `CareStore` extends Flutter's built-in `ChangeNotifier`. Whenever any screen modifies data, it passes a callback to `store.change(...)`, which automatically updates the database, reschedules all notifications, and refreshes the UI.
- **Routing:** Standard `Navigator.push(context, MaterialPageRoute(...))` — no complex router package.
- **Authentication:** None. All data is local on the device.

---

## 5. Data Storage Approach

- **SQLite (`lib/data/database.dart`)**: Stores 5 tables (`patients`, `medications`, `taper_rules`, `dose_events`, `refills`) in `nexpill.db`.
- **Timestamps**: Stored as UTC milliseconds (`INTEGER`) or ISO date strings (`YYYY-MM-DD`).
- **Preferences (`lib/services/preferences.dart`)**: Uses `SharedPreferences` for language choice, 24-hour clock flag, snooze state, and last caregiver name.
- **Security/Privacy note**: Data is stored unencrypted in app-private SQLite storage on the device (`android:allowBackup="false"`). Suitable for a student prototype with demo/dummy data, not for real clinical records.

---

## 6. How the Application Runs

1. Install **Flutter SDK** (pinned to `3.47.5` in `.github/workflows/ci.yml`) and **Android SDK** (or run Flutter desktop/emulator/Chrome if configured, though `sqflite` and `flutter_local_notifications` target Android).
2. Download dependencies:
   ```bash
   flutter pub get
   ```
3. Run on a connected Android phone (with USB Debugging enabled):
   ```bash
   flutter run
   ```
4. Run automated tests on PC (no phone needed):
   ```bash
   flutter test
   ```

---

## 7. How the Application Builds

- **Debug APK** (for testing on your own Android phones):
  ```bash
  flutter build apk --debug
  ```
- **Release APK** (configured in `android/app/build.gradle.kts` and `tool/build_release.sh` with ABI splits and permission allow-lists for F-Droid):
  ```bash
  flutter build apk --release
  ```
- Note: `android/app/build.gradle.kts` uses `coreLibraryDesugaring` (`desugar_jdk_libs:2.1.5`) and Java 17, which are required by `flutter_local_notifications`.

---

## Stage 2: Simplification & Restructuring Summary

The following changes were implemented in `IDT-Medical-Reminder` while keeping the original `orginalbitchfucking medrem` folder untouched:

1. **Dependencies Reviewed (`pubspec.yaml`)**:
   - Verified all 8 runtime dependencies (`flutter`, `flutter_localizations`, `flutter_local_notifications`, `intl`, `path`, `shared_preferences`, `sqflite`, `timezone`, `url_launcher`) are actively used and minimal.
   - Kept `name: nexpill` in `pubspec.yaml` so existing `package:nexpill/...` imports across 40+ files and tests remain intact.
2. **MedMate Branding & Beginner Comments (`lib/main.dart`, `lib/ui/app.dart`)**:
   - Updated the MaterialApp title in `lib/ui/app.dart` from `Nexpill` to `MedMate`.
   - Added step-by-step plain-English comments in `lib/main.dart` explaining Flutter initialization, notifications, preferences, `CareStore`, and `runApp`.
3. **Improved Error Handling (`lib/ui/care_store.dart`)**:
   - Added `lastError` and `clearError()` to `CareStore`.
   - Wrapped `load()`, `change()`, and `refresh()` in `try/catch` blocks that log technical details via `debugPrint` for developers while storing a safe, plain-English message for the UI.
4. **Beginner Documentation (`docs/BEGINNER_GUIDE.md`)**:
   - Created a beginner-friendly guide covering folders, important files, app startup, component communication, SQLite/SharedPreferences data storage, running the app, and making basic modifications.

---

## 8. Android Integration Status

**Android packaging is already 100% built in** via Flutter's `android/` directory:
- `AndroidManifest.xml` already configures:
  - `POST_NOTIFICATIONS` (Android 13+ notification permission)
  - `USE_EXACT_ALARM` / `SCHEDULE_EXACT_ALARM` (exact-minute reminders)
  - `RECEIVE_BOOT_COMPLETED` (restores reminders after phone reboot)
  - `ScheduledNotificationReceiver`, `ActionBroadcastReceiver`, `ScheduledNotificationBootReceiver`
- **Important:** Capacitor is **not** needed because Nexpill is already a Flutter app that compiles natively to Android.

---

## 9. Existing Problems & Unnecessary Complexity (for 1st-Semester Beginners)

1. **Wrong tech stack for the team's current background**: The team knows basic HTML/CSS/JS/Python and wanted Node/Capacitor, whereas Nexpill is written in **Dart/Flutter** (though Flutter itself is very structured and learnable).
2. **Complex scheduling types**: 6 schedule types (especially date-based tapers, dose-count tapers, and PRN minimum intervals) make `medication.dart`, `scheduling.dart`, and `medication_editor.dart` (~647 lines) quite dense for beginners.
3. **Caregiver / Multi-patient complexity**: Multi-patient switching (`EveryoneScreen`, `isSelf`, `givenBy`, `DoseWords` grammar helpers) adds extra code across almost every screen.
4. **Dose correction audit trail (`supersedesId`)**: Replacing mistaken doses with linked correction rows is clinically thoughtful, but harder for beginners to understand than simple edit/delete.
5. **7-language localisation (`l10n/*.arb`)**: Every new UI string currently has to go through `AppLocalizations` and `.arb` code generation.
6. **Inventory, Refills, Forecast, F-Droid reproducible build scripts**: Nice-to-have features that add many extra files (`refill_dialog.dart`, `forecast_screen.dart`, `tool/build_release.sh`).
7. **Missing MedMate features**: No prescription storage/viewer and no general medicine information page yet.

---

## 10. Features Worth Retaining

- **Core Flutter + SQLite + `CareStore` architecture** (clean, offline-first, no server needed).
- **Exact Android notifications (`NotificationService` + `ReminderPlanner`)** — already solves the hardest part of a medication reminder app!
- **Dashboard (`CareScreen`)** with clear due/overdue/taken visual status.
- **Medicine CRUD (`MedicationEditor`)** with form validation.
- **Dose logging (Taken / Skipped) & History (`HistoryScreen`)**.
- **Sample data generator (`sample_data.dart`)** for safe demos without real patient data.

---

## 11. Features That Should Be Simplified

- **Schedules**: Focus the UI on **Fixed times of day** (e.g., 08:00, 21:00) and simple **Interval** schedules, while keeping or hiding advanced taper/PRN options so beginners aren't overwhelmed.
- **User model**: Default smoothly to a single user ("Me" / demo profile) in the main flow, rather than requiring multi-patient caregiver workflows upfront.
- **Localisation**: Keep English (`app_en.arb`) as the primary language during student development so adding new screens doesn't break 6 other translation files.
- **Code comments**: Add beginner-friendly comments explaining Dart/Flutter concepts (`StatefulWidget`, `Future`, `async/await`, `ChangeNotifier`, SQLite queries).

---

## 12. Features That Should Be Postponed or Removed (from MVP)

- **Postpone/Hide from main navigation**:
  - Pill-dispenser Forecast (`ForecastScreen`)
  - Inventory & Refill tracking (`RefillDialog`)
  - F-Droid reproducible release scripts (`tool/build_release.sh`, `fastlane/`)
  - Multi-language translations beyond English (keep files or document how to re-enable, rather than deleting `l10n` blindly).
- **Add as clean, modular MedMate features** (in Stage 2/3):
  - **Prescription storage** (local metadata + optional image/document attachment with mandatory human verification—no automatic OCR dosing).
  - **General Medicine Information** (structured placeholder/reference cards with clear medical disclaimers).
