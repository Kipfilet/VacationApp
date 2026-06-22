import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
  Modal,
  Alert,
  useWindowDimensions,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useApp } from '@/context/AppContext';
import { useHolidays } from '@/hooks/useHolidays';
import { addToCalendar } from '@/utils/calendar';
import {
  formatISOToNL,
  formatDateNL,
  toISO,
  parseRangeToStartEnd,
  getHolidayName,
} from '@/utils/holidays';

interface EditState {
  holidayType: string;
  startDate: Date | null;
  endDate: Date | null;
}

interface DateFieldProps {
  label: string;
  value: Date | null;
  onChange: (d: Date) => void;
}

function DateField({ label, value, onChange }: DateFieldProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(value ?? new Date());

  const handlePress = () => {
    setTempDate(value ?? new Date());
    setShowPicker(true);
  };

  if (Platform.OS === 'ios') {
    return (
      <View style={styles.dateField}>
        <Text style={styles.dateLabel}>{label}</Text>
        <TouchableOpacity style={styles.dateButton} onPress={handlePress}>
          <Text style={value ? styles.dateText : styles.datePlaceholder}>
            {value ? formatDateNL(value) : 'Kies datum'}
          </Text>
        </TouchableOpacity>
        <Modal visible={showPicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalSheet}>
              <View style={styles.modalToolbar}>
                <TouchableOpacity onPress={() => setShowPicker(false)}>
                  <Text style={styles.modalCancel}>Annuleren</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>{label}</Text>
                <TouchableOpacity
                  onPress={() => {
                    onChange(tempDate);
                    setShowPicker(false);
                  }}
                >
                  <Text style={styles.modalDone}>Gereed</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="spinner"
                onChange={(_, d) => { if (d) setTempDate(d); }}
              />
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  return (
    <View style={styles.dateField}>
      <Text style={styles.dateLabel}>{label}</Text>
      <TouchableOpacity style={styles.dateButton} onPress={handlePress}>
        <Text style={value ? styles.dateText : styles.datePlaceholder}>
          {value ? formatDateNL(value) : 'Kies datum'}
        </Text>
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={(event, d) => {
            setShowPicker(false);
            if (event.type === 'set' && d) onChange(d);
          }}
        />
      )}
    </View>
  );
}

export default function OverviewScreen() {
  const { width } = useWindowDimensions();
  const isLandscape = width > 600;
  const { settings, customHolidays, addHoliday, removeHoliday, overrides, hideHoliday, modifyHoliday, resetHoliday } = useApp();
  const { holidays, loading, error } = useHolidays(settings.schoolYear, settings.region);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    setShowFallback(false);
    const timer = setTimeout(() => setShowFallback(true), 5000);
    return () => clearTimeout(timer);
  }, [settings.schoolYear, settings.region]);

  useEffect(() => {
    if (holidays.length > 0) setShowFallback(false);
  }, [holidays.length]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newStart, setNewStart] = useState<Date | null>(null);
  const [newEnd, setNewEnd] = useState<Date | null>(null);
  const [editing, setEditing] = useState<EditState | null>(null);

  const overrideKey = (type: string) => `${settings.schoolYear}-${type}`;

  const handleAddHoliday = () => {
    if (!newName.trim() || !newStart || !newEnd) return;
    if (newStart > newEnd) {
      Alert.alert('Ongeldige datums', 'De startdatum moet voor de einddatum liggen.');
      return;
    }
    addHoliday({ name: newName.trim(), startDate: toISO(newStart), endDate: toISO(newEnd) });
    setNewName('');
    setNewStart(null);
    setNewEnd(null);
    setShowAddForm(false);
  };

  const startEditing = (type: string, dates: string[]) => {
    const key = overrideKey(type);
    const override = overrides[key];
    let startDate: Date | null = null;
    let endDate: Date | null = null;
    if (override?.kind === 'modified') {
      startDate = new Date(override.startISO + 'T12:00:00');
      endDate = new Date(override.endISO + 'T12:00:00');
    } else if (dates.length > 0) {
      const parsed = parseRangeToStartEnd(dates[0]);
      if (parsed) { startDate = parsed.start; endDate = parsed.end; }
    }
    setEditing({ holidayType: type, startDate, endDate });
  };

  const saveEdit = () => {
    if (!editing?.startDate || !editing?.endDate) return;
    if (editing.startDate > editing.endDate) {
      Alert.alert('Ongeldige datums', 'De startdatum moet voor de einddatum liggen.');
      return;
    }
    modifyHoliday(overrideKey(editing.holidayType), toISO(editing.startDate), toISO(editing.endDate));
    setEditing(null);
  };

  const formatCustomRange = (start: string, end: string) => {
    const s = new Date(start + 'T12:00:00');
    const e = new Date(end + 'T12:00:00');
    return `${formatDateNL(s)} t/m ${formatDateNL(e)}`;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (loading && !showFallback) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Vakanties laden...</Text>
      </View>
    );
  }

  if (holidays.length === 0 && (showFallback || error || !loading)) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Geen vakanties geladen. Controleer uw verbinding of verander het schooljaar in de instellingen.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.container, isLandscape && styles.containerLandscape]}>
      {/* School year + region info card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoRow}>Schooljaar {settings.schoolYear}</Text>
        <Text style={styles.infoRow}>Regio {settings.region}</Text>
      </View>

      {/* Mijn Vakanties */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Mijn Vakanties</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddForm(!showAddForm)}
        >
          <Text style={styles.addButtonText}>+ Toevoegen</Text>
        </TouchableOpacity>
      </View>

      {showAddForm && (
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Naam vakantie</Text>
          <TextInput
            style={styles.input}
            value={newName}
            onChangeText={setNewName}
            placeholder="Bijv. Familievakantie"
            placeholderTextColor="#9ca3af"
          />
          <DateField label="Startdatum" value={newStart} onChange={setNewStart} />
          <DateField label="Einddatum" value={newEnd} onChange={setNewEnd} />
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, (!newName.trim() || !newStart || !newEnd || newStart > newEnd) && styles.btnDisabled]}
              onPress={handleAddHoliday}
              disabled={!newName.trim() || !newStart || !newEnd || newStart > newEnd}
            >
              <Text style={styles.btnPrimaryText}>Opslaan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnSecondary]}
              onPress={() => { setShowAddForm(false); setNewName(''); setNewStart(null); setNewEnd(null); }}
            >
              <Text style={styles.btnSecondaryText}>Annuleren</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {customHolidays.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Je hebt nog geen eigen vakanties toegevoegd.</Text>
          <Text style={styles.emptySubText}>Gebruik de knop &quot;Toevoegen&quot; om een persoonlijke vakantie toe te voegen.</Text>
        </View>
      )}

      {customHolidays.filter(h => new Date(h.endDate + 'T00:00:00') >= today).map(h => (
        <View key={h.id} style={[styles.card, styles.purpleCard]}>
          <View style={styles.cardRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.purpleTitle}>{h.name}</Text>
              <Text style={styles.cardDate}>{formatCustomRange(h.startDate, h.endDate)}</Text>
            </View>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => removeHoliday(h.id)}
            >
              <Text style={styles.deleteBtnText}>Verwijder</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.dateRow}>
            <View />
            <TouchableOpacity
              style={styles.calBtn}
              onPress={() => addToCalendar(h.name, formatCustomRange(h.startDate, h.endDate), 'eigen')}
            >
              <Text style={styles.calBtnText}>+ Agenda</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Schoolvakanties */}
      <Text style={[styles.sectionTitle, { marginTop: 16, marginBottom: 12 }]}>Schoolvakanties</Text>

      {holidays.map((holiday, index) => {
        const key = overrideKey(holiday.type);
        const override = overrides[key];
        const isHidden = override?.kind === 'hidden';
        const isModified = override?.kind === 'modified';
        const isEditing = editing?.holidayType === holiday.type;

        // Determine upcoming display dates
        const rawDates = isModified
          ? [`${formatISOToNL(override.startISO)} t/m ${formatISOToNL(override.endISO)}`]
          : holiday.dates ?? [];

        const isRangeUpcoming = (range: string) => {
          if (isModified) return new Date(override.endISO + 'T00:00:00') >= today;
          const parsed = parseRangeToStartEnd(range);
          return parsed ? parsed.end >= today : false;
        };

        const displayDates = rawDates.filter(isRangeUpcoming);

        // Skip entirely if no upcoming dates
        if (displayDates.length === 0 && !isHidden) return null;

        if (isHidden) {
          const hasUpcoming = (holiday.dates ?? []).some(r => {
            const parsed = parseRangeToStartEnd(r);
            return parsed ? parsed.end >= today : false;
          });
          if (!hasUpcoming) return null;
          return (
            <View key={`${index}-hidden`} style={styles.hiddenCard}>
              <Text style={styles.hiddenText}>{getHolidayName(holiday.type)} — verborgen</Text>
              <TouchableOpacity onPress={() => resetHoliday(key)}>
                <Text style={styles.resetText}>Standaard herstellen</Text>
              </TouchableOpacity>
            </View>
          );
        }

        return (
          <View key={`${index}-visible`} style={[styles.card, isModified && styles.modifiedCard]}>
            <View style={styles.cardRow}>
              <View style={styles.titleRow}>
                <Text style={styles.holidayTitle}>{getHolidayName(holiday.type)}</Text>
                {isModified && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Aangepast</Text>
                  </View>
                )}
              </View>
              <View style={styles.actionRow}>
                {isModified && (
                  <TouchableOpacity style={styles.actionBtn} onPress={() => resetHoliday(key)}>
                    <Text style={styles.actionBtnText}>Herstel</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => startEditing(holiday.type, holiday.dates ?? [])}
                >
                  <Text style={styles.actionBtnText}>Aanpassen</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, styles.actionBtnDanger]}
                  onPress={() => hideHoliday(key)}
                >
                  <Text style={styles.actionBtnDangerText}>Verbergen</Text>
                </TouchableOpacity>
              </View>
            </View>

            {isEditing && (
              <View style={styles.editBox}>
                <Text style={styles.editTitle}>Datums aanpassen</Text>
                <DateField
                  label="Startdatum"
                  value={editing.startDate}
                  onChange={d => setEditing(prev => prev ? { ...prev, startDate: d } : prev)}
                />
                <DateField
                  label="Einddatum"
                  value={editing.endDate}
                  onChange={d => setEditing(prev => prev ? { ...prev, endDate: d } : prev)}
                />
                <View style={styles.row}>
                  <TouchableOpacity
                    style={[styles.btn, styles.btnPrimary, (!editing.startDate || !editing.endDate || editing.startDate > editing.endDate) && styles.btnDisabled]}
                    onPress={saveEdit}
                    disabled={!editing.startDate || !editing.endDate || editing.startDate > editing.endDate}
                  >
                    <Text style={styles.btnPrimaryText}>Datums opslaan</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={() => setEditing(null)}>
                    <Text style={styles.btnSecondaryText}>Annuleren</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {displayDates.length > 0 ? (
              displayDates.map((range, i) => (
                <View key={i} style={styles.dateRow}>
                  <Text style={styles.cardDate}>{range}</Text>
                  <TouchableOpacity
                    style={styles.calBtn}
                    onPress={() => addToCalendar(getHolidayName(holiday.type), range, settings.region)}
                  >
                    <Text style={styles.calBtnText}>+ Agenda</Text>
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <Text style={styles.noDate}>Geen data beschikbaar</Text>
            )}
          </View>
        );
      })}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 16 },
  containerLandscape: { paddingHorizontal: 80 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#4b5563', fontSize: 15 },
  errorText: { color: '#dc2626', fontSize: 15, textAlign: 'center', paddingHorizontal: 24 },

  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
    gap: 6,
  },
  infoRow: { fontSize: 15, color: '#374151', fontWeight: '600' },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#1f2937' },
  addButton: { backgroundColor: '#4f46e5', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  addButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  purpleCard: { borderWidth: 2, borderColor: '#ddd6fe' },
  modifiedCard: { borderLeftWidth: 4, borderLeftColor: '#f59e0b' },

  cardRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 },
  purpleTitle: { fontSize: 17, fontWeight: '600', color: '#7c3aed', marginBottom: 4 },
  cardDate: { fontSize: 14, color: '#374151' },
  deleteBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, backgroundColor: '#fee2e2' },
  deleteBtnText: { color: '#dc2626', fontSize: 13, fontWeight: '600' },

  emptyBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  emptyText: { color: '#6b7280', fontSize: 14, textAlign: 'center' },
  emptySubText: { color: '#9ca3af', fontSize: 12, textAlign: 'center', marginTop: 4 },

  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  holidayTitle: { fontSize: 17, fontWeight: '600', color: '#4f46e5' },
  badge: { backgroundColor: '#fef3c7', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#92400e', fontSize: 11, fontWeight: '600' },

  actionRow: { flexDirection: 'row', gap: 4 },
  actionBtn: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6, backgroundColor: '#f3f4f6' },
  actionBtnText: { fontSize: 12, color: '#374151', fontWeight: '500' },
  actionBtnDanger: { backgroundColor: '#fee2e2' },
  actionBtnDangerText: { fontSize: 12, color: '#dc2626', fontWeight: '500' },

  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  calBtn: { backgroundColor: '#4f46e5', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  calBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  noDate: { color: '#9ca3af', fontStyle: 'italic', marginTop: 4 },

  hiddenCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hiddenText: { color: '#9ca3af', fontSize: 14, fontStyle: 'italic' },
  resetText: { color: '#4f46e5', fontSize: 13, fontWeight: '500' },

  editBox: {
    backgroundColor: '#eef2ff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#c7d2fe',
    gap: 8,
  },
  editTitle: { color: '#4338ca', fontWeight: '600', fontSize: 14, marginBottom: 4 },

  fieldLabel: { fontSize: 13, fontWeight: '500', color: '#374151', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    color: '#111827',
    marginBottom: 8,
  },

  row: { flexDirection: 'row', gap: 8, marginTop: 4 },
  btn: { flex: 1, borderRadius: 8, paddingVertical: 10, alignItems: 'center' },
  btnPrimary: { backgroundColor: '#4f46e5' },
  btnPrimaryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  btnSecondary: { backgroundColor: '#e5e7eb' },
  btnSecondaryText: { color: '#374151', fontWeight: '600', fontSize: 15 },
  btnDisabled: { backgroundColor: '#9ca3af' },

  dateField: { marginBottom: 8 },
  dateLabel: { fontSize: 13, fontWeight: '500', color: '#374151', marginBottom: 4 },
  dateButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#fff',
  },
  dateText: { fontSize: 15, color: '#111827' },
  datePlaceholder: { fontSize: 15, color: '#9ca3af' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  modalCancel: { fontSize: 15, color: '#6b7280' },
  modalDone: { fontSize: 15, color: '#4f46e5', fontWeight: '600' },
});
