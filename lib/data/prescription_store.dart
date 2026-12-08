import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// A single prescription record entered manually by the user.
///
/// Stored locally on the device. MedMate does NOT automatically interpret
/// prescriptions or turn them into medication schedules.
class PrescriptionRecord {
  const PrescriptionRecord({
    required this.id,
    required this.doctorName,
    required this.dateLabel,
    required this.notes,
    this.filePath,
  });

  final String id;
  final String doctorName;
  final String dateLabel;
  final String notes;
  final String? filePath;

  Map<String, dynamic> toJson() => {
        'id': id,
        'doctorName': doctorName,
        'dateLabel': dateLabel,
        'notes': notes,
        'filePath': filePath,
      };

  factory PrescriptionRecord.fromJson(Map<String, dynamic> json) {
    return PrescriptionRecord(
      id: json['id'] as String? ?? '',
      doctorName: json['doctorName'] as String? ?? '',
      dateLabel: json['dateLabel'] as String? ?? '',
      notes: json['notes'] as String? ?? '',
      filePath: json['filePath'] as String?,
    );
  }
}

/// Simple local storage for [PrescriptionRecord]s using [SharedPreferences].
class PrescriptionStore {
  static const _storageKey = 'medmate_prescriptions_v1';

  Future<List<PrescriptionRecord>> loadAll() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_storageKey);
      if (raw == null || raw.isEmpty) return [];
      final decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .map((item) =>
              PrescriptionRecord.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (error, stackTrace) {
      debugPrint('PrescriptionStore.loadAll failed: $error\n$stackTrace');
      return [];
    }
  }

  Future<void> saveAll(List<PrescriptionRecord> records) async {
    final prefs = await SharedPreferences.getInstance();
    final encoded = jsonEncode(records.map((r) => r.toJson()).toList());
    await prefs.setString(_storageKey, encoded);
  }
}
