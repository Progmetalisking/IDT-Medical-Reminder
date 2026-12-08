import 'package:flutter/material.dart';

import 'package:nexpill/data/prescription_store.dart';

/// Displays and manages locally saved prescription records.
///
/// Users can add, view, and delete prescription notes. Prescriptions are
/// stored locally and are never automatically converted into dose schedules.
class PrescriptionsScreen extends StatefulWidget {
  const PrescriptionsScreen({super.key});

  @override
  State<PrescriptionsScreen> createState() => _PrescriptionsScreenState();
}

class _PrescriptionsScreenState extends State<PrescriptionsScreen> {
  final _store = PrescriptionStore();
  List<PrescriptionRecord> _records = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final items = await _store.loadAll();
    if (!mounted) return;
    setState(() {
      _records = items;
      _loading = false;
    });
  }

  Future<void> _addRecord() async {
    final doctorController = TextEditingController();
    final dateController = TextEditingController();
    final notesController = TextEditingController();
    final formKey = GlobalKey<FormState>();

    final saved = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add Prescription'),
        content: Form(
          key: formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: doctorController,
                  decoration: const InputDecoration(
                    labelText: 'Doctor / Clinic Name',
                    hintText: 'e.g. Dr. Sharma',
                  ),
                  validator: (value) => (value == null || value.trim().isEmpty)
                      ? 'Please enter a doctor or clinic name'
                      : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: dateController,
                  decoration: const InputDecoration(
                    labelText: 'Date',
                    hintText: 'e.g. 2026-12-08',
                  ),
                  validator: (value) => (value == null || value.trim().isEmpty)
                      ? 'Please enter a date'
                      : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: notesController,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Prescription Notes',
                    hintText: 'Enter medicine notes from your prescription',
                  ),
                  validator: (value) => (value == null || value.trim().isEmpty)
                      ? 'Please enter notes'
                      : null,
                ),
              ],
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              if (formKey.currentState?.validate() ?? false) {
                Navigator.pop(context, true);
              }
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );

    if (saved != true) return;

    final newRecord = PrescriptionRecord(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      doctorName: doctorController.text.trim(),
      dateLabel: dateController.text.trim(),
      notes: notesController.text.trim(),
    );

    final updated = [newRecord, ..._records];
    await _store.saveAll(updated);
    if (!mounted) return;
    setState(() => _records = updated);
  }

  Future<void> _deleteRecord(PrescriptionRecord record) async {
    final updated = _records.where((r) => r.id != record.id).toList();
    await _store.saveAll(updated);
    if (!mounted) return;
    setState(() => _records = updated);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Prescriptions')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _addRecord,
        icon: const Icon(Icons.add),
        label: const Text('Add Prescription'),
      ),
      body: Column(
        children: [
          Container(
            width: double.infinity,
            margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.surfaceContainerHighest,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Text(
              'Manual record only: MedMate does not automatically read or '
              'interpret prescriptions as medical instructions.',
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _records.isEmpty
                    ? const Center(
                        child: Text('No prescriptions saved yet.'),
                      )
                    : ListView.builder(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        itemCount: _records.length,
                        itemBuilder: (context, index) {
                          final item = _records[index];
                          return Card(
                            margin: const EdgeInsets.only(bottom: 12),
                            child: ListTile(
                              title: Text(item.doctorName),
                              subtitle: Text('${item.dateLabel}\n${item.notes}'),
                              isThreeLine: true,
                              trailing: IconButton(
                                icon: const Icon(Icons.delete_outline),
                                tooltip: 'Delete prescription',
                                onPressed: () => _deleteRecord(item),
                              ),
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
