# MedMate Team Work Allocation (6 Members)

This document assigns clear ownership across our single **MedMate** Flutter application (`IDT-Medical-Reminder`). We keep the existing clean layered structure (`lib/models/`, `lib/data/`, `lib/domain/`, `lib/services/`, `lib/ui/`, `android/`, `test/`) so nothing breaks.

---

## 1. Architecture & Shared Interfaces Flow

```text
  UI Screens (lib/ui/)
        │  reads CareSnapshot & calls store.change(...)
        ▼
  CareStore (lib/ui/care_store.dart — Shared State Hub)
        │  1. Saves data via CareRepository
        │  2. Replans alarms via syncReminders()
        │  3. Reloads CareSnapshot & notifies UI
        ├──► CareRepository (lib/data/care_repository.dart) ──► SQLite (nexpill.db)
        │       ▲
        │       └── Dose History (lib/ui/history_screen.dart, lib/domain/dose_history.dart)
        └──► ReminderPlanner (lib/domain/reminder_planner.dart) ──► NotificationService (Android Alarms)
```

### How Modules Communicate (Shared Interfaces)
1. **Medicine → Storage & Reminders:** `MedicationEditor` calls `store.change((repo) => repo.saveMedication(...))`. `CareStore` saves to SQLite **and** automatically calls `syncReminders()` so alarms stay in sync.
2. **Dashboard ← Storage:** `CareScreen` reads `store.care.medications` and `store.care.doses` from `CareStore` (`CareSnapshot`).
3. **History ← Storage:** `HistoryScreen` reads `DoseEvent` records from `store.care.doses` and logs new **Taken** / **Skipped** events via `store.change(...)`.
4. **Prescriptions Storage:** `PrescriptionsScreen` uses `PrescriptionStore` (`SharedPreferences`) independently so it never interferes with medication alarms.

---

## 2. Team Member Ownership

| Member | Role | Primary Files / Folders | Dependencies | Testing & Integration |
|---|---|---|---|---|
| **Member 1** | **UI & Dashboard** | `lib/ui/care_screen.dart`, `lib/ui/app.dart`, `lib/ui/theme.dart`, `lib/ui/layout.dart`, `lib/ui/everyone_screen.dart` | Reads `CareStore` (Member 4/6) | Test dashboard layout, navigation buttons, and responsive sizing. |
| **Member 2** | **Medicine Management** | `lib/ui/medication_editor.dart`, `lib/ui/medication_draft.dart`, `lib/models/medication.dart`, `lib/domain/scheduling.dart` | Calls `CareStore.change()` | Test adding, editing, deleting medicines and form validation. |
| **Member 3** | **Reminders** | `lib/services/notification_service.dart`, `lib/services/reminder_sync.dart`, `lib/domain/reminder_planner.dart` | Reads `CareRepository` | Test notification permissions, scheduling, snooze, and cancelling. |
| **Member 4** | **Database & History** | `lib/data/database.dart`, `lib/data/care_repository.dart`, `lib/ui/history_screen.dart`, `lib/ui/give_dose_sheet.dart`, `lib/domain/dose_history.dart` | Used by Members 1, 2, 3 | Test SQLite saves/reads, dose Taken/Skipped logging, and history. |
| **Member 5** | **Prescriptions & Medicine Info** | `lib/ui/prescriptions_screen.dart`, `lib/data/prescription_store.dart`, `lib/ui/medicine_info_screen.dart` | Linked from `CareScreen` (Member 1) | Test adding/deleting prescription notes and viewing medicine info. |
| **Member 6** | **Integration & Testing** | `lib/main.dart`, `lib/ui/care_store.dart`, `android/`, `pubspec.yaml`, `test/` | Coordinates all members | Run `flutter test`, manage `AndroidManifest.xml`, and build APKs. |

---

## 3. Shared Files (Coordinate Before Editing)
Only edit these files after informing the team:
- `lib/main.dart` (app entry point)
- `lib/ui/care_store.dart` (central state & error handling)
- `lib/ui/care_screen.dart` (navigation hub)
- `pubspec.yaml` (dependencies)
