import 'package:flutter/material.dart';

/// A single read-only medicine information entry.
///
/// NOTE: Entries below are SAMPLE/DEMO placeholders for student project
/// demonstration. Replace or load from a verified clinical source before
/// any real-world use.
class MedicineInfoEntry {
  const MedicineInfoEntry({
    required this.name,
    required this.category,
    required this.summary,
    required this.storageNote,
  });

  final String name;
  final String category;
  final String summary;
  final String storageNote;
}

/// Read-only general medicine reference screen with a medical disclaimer.
class MedicineInfoScreen extends StatelessWidget {
  const MedicineInfoScreen({super.key});

  // To add verified information later, replace this list with data loaded
  // from a reviewed local JSON asset or verified clinical reference.
  static const List<MedicineInfoEntry> _sampleEntries = [
    MedicineInfoEntry(
      name: 'Paracetamol (Sample Entry)',
      category: 'Pain reliever / Fever reducer',
      summary:
          'Sample placeholder: commonly used for mild pain or fever. Follow '
          'your doctor or pharmacist instructions for your own dose.',
      storageNote: 'Store in a cool, dry place away from direct sunlight.',
    ),
    MedicineInfoEntry(
      name: 'Amoxicillin (Sample Entry)',
      category: 'Antibiotic',
      summary:
          'Sample placeholder: prescription antibiotic. Always complete the '
          'full course as directed by your prescribing doctor.',
      storageNote: 'Keep tightly closed and out of reach of children.',
    ),
    MedicineInfoEntry(
      name: 'Cetirizine (Sample Entry)',
      category: 'Antihistamine',
      summary:
          'Sample placeholder: commonly used for allergy symptoms. May cause '
          'drowsiness in some people.',
      storageNote: 'Store at room temperature.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Medicine Information')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(12),
            margin: const EdgeInsets.only(bottom: 16),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.errorContainer,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Text(
              'Disclaimer: This section shows sample educational data only. '
              'It is NOT medical advice. Always consult a qualified doctor or '
              'pharmacist.',
              style: TextStyle(
                color: Theme.of(context).colorScheme.onErrorContainer,
              ),
            ),
          ),
          for (final entry in _sampleEntries)
            Card(
              margin: const EdgeInsets.only(bottom: 12),
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      entry.name,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      entry.category,
                      style: Theme.of(context).textTheme.labelMedium,
                    ),
                    const SizedBox(height: 8),
                    Text(entry.summary),
                    const SizedBox(height: 8),
                    Text(
                      'Storage: ${entry.storageNote}',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
