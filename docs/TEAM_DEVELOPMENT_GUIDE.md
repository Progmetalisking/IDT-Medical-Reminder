# MedMate Team Development Guide

This guide explains how our 6-member team can work together smoothly on **MedMate** using **VS Code**, **Google Drive**, or **GitHub**.

---

## 1. Opening the Project in VS Code
1. Open **VS Code**.
2. Click **File → Open Folder...** and select `IDT-Medical-Reminder`.
3. Install the **Dart** and **Flutter** extensions in VS Code for syntax highlighting and error checking.
4. *(Note for limited-resource laptops:)* You do **not** need Android Studio installed just to read or edit Dart files in VS Code. Only 1–2 team members (including Member 6) need the full Flutter + Android SDK to build APKs.

---

## 2. Running & Testing the App
On a machine with Flutter installed:
```bash
# Download packages
flutter pub get

# Run automated tests on PC (no phone needed)
flutter test

# Run on a connected Android phone (USB Debugging enabled)
flutter run
```

---

## 3. Working on Your Assigned Feature
1. Check `docs/TEAM_WORK_ALLOCATION.md` to see which files belong to you.
2. **Do not edit another member's files** without asking them first.
3. **Never create a second `main.dart` or duplicate `CareStore`.** Always connect your screen to the existing `CareStore`.
4. Before sharing your work, make sure:
   - There are no red squiggly syntax errors in VS Code.
   - Any new buttons actually open a screen or perform an action.

---

## 4. Combining Changes (Google Drive OR GitHub)

### Option A: Using Google Drive (No Git Required)
1. Member 6 keeps the "master" `IDT-Medical-Reminder` folder.
2. When you finish editing your assigned file (for example, `lib/ui/prescriptions_screen.dart`), upload **only that file** to your team's shared Google Drive folder with your name and date.
3. Member 6 downloads the updated file, places it in the master folder, and runs `flutter test` / `flutter run` to verify everything works together.

### Option B: Using Git & GitHub (Recommended When Available)
Git prevents accidentally overwriting someone else's code:
1. **Create a branch** for your feature:
   ```bash
   git checkout -b feature/member5-prescriptions
   ```
2. **Commit** your changes with a clear message:
   ```bash
   git add .
   git commit -m "Update prescriptions screen"
   ```
3. **Push** your branch to GitHub:
   ```bash
   git push -u origin feature/member5-prescriptions
   ```
4. **Merge** into `main` after Member 6 reviews and tests it.
