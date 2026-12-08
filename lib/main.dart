import 'dart:ui' show PlatformDispatcher;

import 'package:flutter/material.dart';

import 'package:nexpill/data/care_repository.dart';
import 'package:nexpill/domain/wording.dart';
import 'package:nexpill/services/notification_service.dart';
import 'package:nexpill/services/preferences.dart';
import 'package:nexpill/services/reminder_sync.dart';
import 'package:nexpill/ui/app.dart';
import 'package:nexpill/ui/care_store.dart';
import 'package:nexpill/ui/language.dart';

Future<void> main() async {
  // 1. Ensure Flutter's widget binding is ready before calling native plugins.
  WidgetsFlutterBinding.ensureInitialized();

  // 2. Initialize local Android notifications and listen for notification taps.
  final taps = ValueNotifier<ReminderTag?>(null);
  final notifications = NotificationService();
  await notifications.init(
    onAction: onReminderAction,
    onTap: (response) => taps.value = ReminderTag.tryParse(response.payload),
  );
  taps.value = await notifications.launchTag();

  // 3. Load 24-hour clock and language preferences for both the UI and
  //    background reminder isolate.
  use24HourClock = PlatformDispatcher.instance.alwaysUse24HourFormat;
  await Preferences.setUse24HourClock(use24HourClock);
  chosenLanguage.value = await Preferences.language();
  final language =
      resolveLanguage(chosenLanguage.value, PlatformDispatcher.instance.locales);
  await useLanguage(language);
  await Preferences.setLanguageInUse(language.languageCode);

  // 4. Create the central CareStore (SQLite repository + notifications) and
  //    replan the upcoming week's reminders on every app launch.
  final store = CareStore(repository: CareRepository(), notifications: notifications);
  await store.refresh();

  // 5. Start the MedMate (Nexpill) Flutter UI.
  runApp(NexpillApp(
    store: store,
    reminderTaps: taps,
  ));
}
