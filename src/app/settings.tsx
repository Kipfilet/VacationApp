import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
} from 'react-native';
import * as Location from 'expo-location';

import { useApp, type Region, type SchoolYear } from '@/context/AppContext';
import { useAvailableSchoolYears } from '@/hooks/useHolidays';

const REGIONS: Region[] = ['Noord', 'Midden', 'Zuid'];

export default function SettingsScreen() {
  const { width } = useWindowDimensions();
  const isLandscape = width > 600;
  const { settings, updateSettings } = useApp();
  const { years: availableYears, loading: yearsLoading } = useAvailableSchoolYears();

  const [tempRegion, setTempRegion] = useState<Region>(settings.region);
  const [tempYear, setTempYear] = useState<SchoolYear>(settings.schoolYear);
  const [yearQuery, setYearQuery] = useState(settings.schoolYear);
  const [yearOpen, setYearOpen] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setTempRegion(settings.region);
    setTempYear(settings.schoolYear);
    setYearQuery(settings.schoolYear);
  }, [settings.region, settings.schoolYear]);

  const hasChanges = tempRegion !== settings.region || tempYear !== settings.schoolYear;

  const detectRegion = async () => {
    setDetecting(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Geen toestemming', 'Je hebt geen toestemming gegeven voor locatietoegang. Selecteer handmatig een regio.');
        setDetecting(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low });
      const { latitude } = loc.coords;
      let detected: Region;
      if (latitude > 52.5) detected = 'Noord';
      else if (latitude > 51.5) detected = 'Midden';
      else detected = 'Zuid';
      setTempRegion(detected);
    } catch {
      Alert.alert('Fout', 'Locatie kon niet worden bepaald. Selecteer handmatig een regio.');
    } finally {
      setDetecting(false);
    }
  };

  const handleSave = () => {
    updateSettings({ region: tempRegion, schoolYear: tempYear });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const filteredYears = availableYears.filter(y => y.includes(yearQuery));

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.container, isLandscape && styles.containerLandscape]}>
      <Text style={styles.pageTitle}>Instellingen</Text>

      {/* Region card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Regio</Text>
        </View>

        {REGIONS.map(region => (
          <TouchableOpacity
            key={region}
            style={[styles.radioRow, tempRegion === region && styles.radioRowActive]}
            onPress={() => setTempRegion(region)}
          >
            <View style={[styles.radio, tempRegion === region && styles.radioActive]}>
              {tempRegion === region && <View style={styles.radioDot} />}
            </View>
            <Text style={[styles.radioLabel, tempRegion === region && styles.radioLabelActive]}>
              {region}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={[styles.gpsButton, detecting && styles.gpsButtonDisabled]}
          onPress={detectRegion}
          disabled={detecting}
        >
          {detecting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.gpsButtonText}>Gebruik GPS om regio te detecteren</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* School year card */}
      <View style={[styles.card, yearOpen && { zIndex: 10 }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Schooljaar</Text>
        </View>

        <View style={styles.yearInputWrapper}>
          <TextInput
            style={styles.yearInput}
            value={yearQuery}
            onChangeText={t => { setYearQuery(t); setYearOpen(true); }}
            onFocus={() => setYearOpen(true)}
            placeholder="Selecteer schooljaar"
            placeholderTextColor="#9ca3af"
          />
          <Text style={styles.yearInputArrow}>{yearOpen ? '▲' : '▼'}</Text>
        </View>

        {yearOpen && !yearsLoading && filteredYears.length > 0 && (
          <View style={styles.dropdown}>
            <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
              {filteredYears.map(year => (
                <TouchableOpacity
                  key={year}
                  style={[styles.dropdownItem, tempYear === year && styles.dropdownItemActive]}
                  onPress={() => { setTempYear(year); setYearQuery(year); setYearOpen(false); }}
                >
                  <Text style={[styles.dropdownText, tempYear === year && styles.dropdownTextActive]}>
                    {year}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {yearOpen && yearsLoading && (
          <View style={styles.dropdown}>
            <ActivityIndicator style={{ padding: 12 }} color="#4f46e5" />
          </View>
        )}

        {yearOpen && !yearsLoading && filteredYears.length === 0 && (
          <View style={styles.dropdown}>
            <Text style={styles.noResults}>Geen resultaten</Text>
          </View>
        )}
      </View>

      {/* Save button */}
      <TouchableOpacity
        style={[
          styles.saveButton,
          saved ? styles.saveButtonSuccess : hasChanges ? styles.saveButtonActive : styles.saveButtonDisabled,
        ]}
        onPress={handleSave}
        disabled={!hasChanges && !saved}
      >
        <Text style={styles.saveButtonText}>
          {saved ? 'Opgeslagen!' : 'Instellingen opslaan'}
        </Text>
      </TouchableOpacity>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 16 },
  containerLandscape: { paddingHorizontal: 80 },
  pageTitle: { fontSize: 26, fontWeight: 'bold', color: '#1f2937', marginBottom: 20 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: { marginBottom: 16 },
  cardTitle: { fontSize: 20, fontWeight: '600', color: '#1f2937' },

  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 8,
    gap: 12,
  },
  radioRowActive: { borderColor: '#4f46e5', backgroundColor: '#eef2ff' },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: '#4f46e5' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#4f46e5' },
  radioLabel: { fontSize: 16, color: '#374151', fontWeight: '500' },
  radioLabelActive: { color: '#4f46e5', fontWeight: '600' },

  gpsButton: {
    backgroundColor: '#4b5563',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  gpsButtonDisabled: { backgroundColor: '#9ca3af' },
  gpsButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },

  yearInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4f46e5',
    borderRadius: 10,
    marginBottom: 4,
  },
  yearInput: {
    flex: 1,
    padding: 12,
    fontSize: 15,
    color: '#111827',
  },
  yearInputArrow: {
    paddingRight: 12,
    fontSize: 13,
    color: '#4f46e5',
  },
  dropdown: {
    borderWidth: 2,
    borderColor: '#c7d2fe',
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    marginBottom: 8,
  },
  dropdownItem: { paddingHorizontal: 16, paddingVertical: 10 },
  dropdownItemActive: { backgroundColor: '#eef2ff' },
  dropdownText: { fontSize: 15, color: '#374151', fontWeight: '500' },
  dropdownTextActive: { color: '#4f46e5' },
  noResults: { padding: 12, color: '#9ca3af', fontStyle: 'italic' },
  hint: { fontSize: 12, color: '#6b7280', marginTop: 8 },

  saveButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonActive: { backgroundColor: '#4f46e5' },
  saveButtonSuccess: { backgroundColor: '#16a34a' },
  saveButtonDisabled: { backgroundColor: '#d1d5db' },
  saveButtonText: { color: '#fff', fontWeight: '700', fontSize: 17 },
});
