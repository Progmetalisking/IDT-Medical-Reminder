# MedMate Features Documentation

This document lists every feature in **MedMate**, which files implement it, how it works, where its data is stored, and its current status.

---

## 1. Dashboard (`CareScreen`)
- **What it does:** Displays today's medicines, upcoming scheduled doses, taken/skipped status, and navigation to History, Forecast, Prescriptions, Medicine Info, and Settings.
- **Files:** `lib/ui/care_screen.dart`, `lib/ui/care_store.dart`, `lib/ui/app.dart`
- **How it works:** Reads `CareSnapshot` from `CareStore` (`ChangeNotifier`) and groups medications by urgency (overdue, due now, due soon, too early, finished).
- **Data storage:** SQLite (`nexpill.db`) via `CareRepository`.
- **Status:** Complete (inherited from Nexpill; not yet run on a device in this environment because `flutter` is not on `PATH`).

## 2. Medicine Management (`MedicationEditor`)
- **What it does:** Allows adding, viewing, editing, and deleting medicines, including name, dosage instructions, frequency, scheduled times, start/end dates, and notes.
- **Files:** `lib/ui/medication_editor.dart`, `lib/models/medication.dart`, `lib/data/care_repository.dart`
- **How it works:** Validates form inputs, saves changes through `CareStore.change(...)`, updates SQLite, and automatically replans Android notifications.
- **Data storage:** SQLite (`medications` and `taper_rules` tables).
- **Status:** Complete.

## 3. Medication Schedules & Reminders
- **What it does:** Supports fixed times of day, interval schedules, tapers, and single-dose schedules, and schedules exact Android notifications.
- **Files:** `lib/domain/scheduling.dart`, `lib/domain/reminder_planner.dart`, `lib/services/notification_service.dart`, `lib/services/reminder_sync.dart`
- **How it works:** `ReminderPlanner` calculates the next 7 days of reminders and schedules them via `flutter_local_notifications`.
- **Data storage:** SQLite (`medications`) + Android `AlarmManager` / `NotificationManager`.
- **Status:** Complete.

## 4. Dose Tracking & History
- **What it does:** Lets users mark scheduled doses as **Taken** or **Skipped**, records timestamps, and displays dose history.
- **Files:** `lib/ui/give_dose_sheet.dart`, `lib/ui/history_screen.dart`, `lib/models/dose_event.dart`
- **How it works:** Logs `DoseEvent` records in SQLite via `CareStore.change(...)` and updates inventory/next-due calculations.
- **Data storage:** SQLite (`dose_events` table).
- **Status:** Complete.

## 5. Prescription Storage
- **What it does:** Lets users manually add, view, and delete prescription records (doctor/clinic name, date, and notes). Does **not** perform OCR or auto-schedule medicines.
- **Files:** `lib/ui/prescriptions_screen.dart`, `lib/data/prescription_store.dart`
- **How it works:** Saves `PrescriptionRecord` objects as JSON in `SharedPreferences` with form validation and a clear manual-entry disclaimer.
- **Data storage:** `SharedPreferences` (key `medmate_prescriptions_v1`).
- **Status:** Complete (manual entry; image/OCR intentionally omitted for safety and simplicity).

## 6. General Medicine Information
- **What it does:** Displays read-only general medicine information with a clear medical disclaimer.
- **Files:** `lib/ui/medicine_info_screen.dart`
- **How it works:** Renders a structured list of clearly labelled sample entries (`MedicineInfoEntry`).
- **Data storage:** In-code sample list (`_sampleEntries`) with instructions for replacing with verified data.
- **Status:** Sample/Demo data (safe placeholder; not verified clinical advice).
