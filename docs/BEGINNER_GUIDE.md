# MedMate Beginner Guide

Welcome! This guide is written for first-semester engineering students who are new to **Flutter** and **Dart**. It explains how the **MedMate** (originally Nexpill) project is organized, how it works, and how you can safely make changes.

---

## 1. Main Folders

| Folder | What is inside? |
|---|---|
| `lib/` | **All Dart source code** for the app. This is where you will spend 95% of your time. |
| `lib/models/` | Simple data classes (blueprints) like `Patient`, `Medication`, and `DoseEvent`. |
| `lib/data/` | Code that reads and writes to the **SQLite database** (`nexpill.db`). |
| `lib/domain/` | Pure calculation logic (e.g., when the next dose is due, how many pills are left). No UI code here. |
| `lib/services/` | Connects to Android features like **Notifications**, **SharedPreferences** (settings), and **File Picker**. |
| `lib/ui/` | All screens, buttons, dialogs, and themes that the user sees on the phone. |
| `lib/l10n/` | Translation files (English, Spanish, etc.). |
| `android/` | Native Android configuration (`AndroidManifest.xml`, Gradle build files, app icons). |
| `test/` | Automated tests you can run on your PC without needing a phone. |
| `docs/` | Project documentation, including this guide and `PROJECT_AUDIT.md`. |

---

## 2. Important Files

- **`pubspec.yaml`**: The project's manifest. It lists the app version, fonts, images, and external packages (like `sqflite` for the database and `flutter_local_notifications` for alarms).
- **`lib/main.dart`**: The **starting point** of the app.
- **`lib/ui/app.dart`**: Sets up the app theme, language, and opens the home screen (`CareScreen`).
- **`lib/ui/care_store.dart`**: The **central state manager**. Every screen reads data from `CareStore` and asks `CareStore` to save changes.
- **`lib/ui/care_screen.dart`**: The main dashboard showing today's medications and "Mark given" / "Skip" buttons.
- **`lib/ui/medication_editor.dart`**: The form used to add or edit a medicine and its schedule.
- **`lib/data/database.dart`**: Creates the SQLite tables (`patients`, `medications`, `dose_events`, `refills`, `taper_rules`).

---

## 3. Where the Application Starts

When you open the app on your phone, execution starts in **`lib/main.dart`** inside `Future<void> main()`:
1. `WidgetsFlutterBinding.ensureInitialized()` prepares Flutter to talk to Android.
2. `NotificationService().init(...)` sets up Android notification channels and listens for notification taps.
3. `Preferences` loads your saved language and 24-hour clock setting.
4. `CareStore` is created and `store.refresh()` loads your saved medicines from SQLite and schedules the next 7 days of reminders.
5. `runApp(NexpillApp(...))` draws the first screen (`CareScreen`).

---

## 4. How Components Communicate

Instead of screens talking directly to the database, everything goes through **`CareStore`**:

```text
  UI Screen (e.g., CareScreen)
        │  calls store.change(...)
        ▼
  CareStore (lib/ui/care_store.dart)
        │  1. Saves to SQLite via CareRepository
        │  2. Updates Android alarms via syncReminders()
        │  3. Calls notifyListeners() so all screens refresh
```

Why is this helpful? Because no screen can accidentally forget to update the Android alarms when you add, edit, or delete a medicine.

---

## 5. Where Data Is Stored

All data stays **100% offline on your phone** (no backend server or cloud database):
- **Medications, Patients, Dose History, Refills**: Stored in a local **SQLite** database file (`nexpill.db`) managed by `lib/data/database.dart` and `lib/data/care_repository.dart`.
- **Small Settings** (language, 24-hour clock, snooze state): Stored in **SharedPreferences** (simple key-value pairs) via `lib/services/preferences.dart`.

> **Note for our student prototype:** Do not enter real patient medical records into this app. Use demo/dummy medicine names for testing and presentations.

---

## 6. How to Run the Project

1. Make sure **Flutter SDK** is installed on your build machine.
2. Open a terminal in the `IDT-Medical-Reminder` folder and download packages:
   ```bash
   flutter pub get
   ```
3. Run automated tests on your PC (no phone needed):
   ```bash
   flutter test
   ```
4. Run on a connected Android phone (with USB Debugging enabled):
   ```bash
   flutter run
   ```

---

## 7. How to Make a Basic Modification

Example: **Changing the app title or adding a simple text label**:
1. Open `lib/ui/app.dart` in VS Code.
2. Find `title: 'MedMate'` inside `MaterialApp(...)`.
3. Change it, save the file, and press `r` in the terminal running `flutter run` for **Hot Reload** (updates the app in ~1 second without restarting!).

---

## 8. Technical Terms in Simple English

- **Widget**: A building block of the user interface in Flutter (buttons, text, screens, and layouts are all widgets).
- **State**: The current data shown on screen (e.g., the list of medicines). When state changes, Flutter redraws the screen.
- **SQLite**: A lightweight database stored as a single file on the phone, using tables and rows just like a spreadsheet.
- **async / await / Future**: Dart's way of waiting for slow tasks (like reading from the database) without freezing the screen.
- **ChangeNotifier**: A built-in Flutter class that tells listening screens "the data changed, please redraw!"
