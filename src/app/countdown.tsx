import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';

import { useApp, type SchoolYear } from '@/context/AppContext';
import { useHolidays, type Holiday } from '@/hooks/useHolidays';
import { addToCalendar } from '@/utils/calendar';
import { parseDutchDate, getHolidayName, getHolidayImage, formatDateNL } from '@/utils/holidays';

function activeSchoolYear(): SchoolYear {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

function nextSchoolYear(current: SchoolYear): SchoolYear {
  const end = parseInt(current.split('-')[1]);
  return `${end}-${end + 1}`;
}

interface NextHoliday {
  name: string;
  startDate: Date;
  type: string;
  dateRange: string;
  isCustom?: boolean;
}

function getNext(holidays: Holiday[], customHolidays: ReturnType<typeof useApp>['customHolidays']): NextHoliday | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming: NextHoliday[] = [];

  for (const h of holidays) {
    for (const range of h.dates) {
      const startStr = range.split(' t/m ')[0];
      const start = parseDutchDate(startStr);
      if (start >= today) {
        upcoming.push({ name: getHolidayName(h.type), startDate: start, type: h.type, dateRange: range });
      }
    }
  }

  for (const h of customHolidays) {
    const start = new Date(h.startDate + 'T00:00:00');
    if (start >= today) {
      const end = new Date(h.endDate + 'T00:00:00');
      const dateRange = `${formatDateNL(start)} t/m ${formatDateNL(end)}`;
      upcoming.push({ name: h.name, startDate: start, type: 'custom', dateRange, isCustom: true });
    }
  }

  upcoming.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  return upcoming[0] ?? null;
}

export default function CountdownScreen() {
  const { width } = useWindowDimensions();
  const isLandscape = width > 600;
  const { settings, customHolidays } = useApp();
  const yearA = activeSchoolYear();
  const yearB = nextSchoolYear(yearA);
  const { holidays: holidaysA, loading: loadingA, error: errorA } = useHolidays(yearA, settings.region);
  const { holidays: holidaysB, loading: loadingB } = useHolidays(yearB, settings.region);

  const loading = loadingA || loadingB;
  const error = errorA;
  const allHolidays = [...holidaysA, ...holidaysB];
  const next = !loading && !error ? getNext(allHolidays, customHolidays) : null;
  const daysUntil = next
    ? Math.ceil((next.startDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>Countdown laden...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!next) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Geen komende vakanties gevonden</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.container, isLandscape && styles.containerLandscape]}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Volgende vakantie</Text>

        <Image
          source={{ uri: getHolidayImage(next.type) }}
          style={styles.image}
          contentFit="cover"
        />

        {next.isCustom && (
          <View style={styles.customBadge}>
            <Text style={styles.customBadgeText}>Eigen vakantie</Text>
          </View>
        )}

        <Text style={styles.holidayName}>{next.name}</Text>

        <View style={styles.countdownBox}>
          <Text style={styles.daysNumber}>{daysUntil}</Text>
          <Text style={styles.daysLabel}>{daysUntil === 1 ? 'dag' : 'dagen'}</Text>
        </View>

        <Text style={styles.startDate}>
          Start:{' '}
          {next.startDate.toLocaleDateString('nl-NL', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </Text>

        <TouchableOpacity
          style={styles.calButton}
          onPress={() => addToCalendar(next.name, next.dateRange, settings.region)}
        >
          <Text style={styles.calButtonText}>Toevoegen aan Google Agenda</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: '#eff6ff' },
  containerLandscape: { paddingHorizontal: 80 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#eff6ff' },
  loadingText: { color: '#4b5563', fontSize: 15 },
  emptyText: { fontSize: 18, color: '#6b7280', textAlign: 'center' },
  errorText: { color: '#dc2626', fontSize: 15, textAlign: 'center', paddingHorizontal: 24 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  cardTitle: { fontSize: 22, fontWeight: 'bold', color: '#1f2937', marginBottom: 16 },

  image: { width: '100%', height: 180, borderRadius: 12, marginBottom: 16 },

  customBadge: {
    backgroundColor: '#f3e8ff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 8,
  },
  customBadgeText: { color: '#7c3aed', fontSize: 13, fontWeight: '600' },

  holidayName: { fontSize: 28, fontWeight: 'bold', color: '#4f46e5', marginBottom: 16, textAlign: 'center' },

  countdownBox: {
    width: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  daysNumber: { fontSize: 64, fontWeight: 'bold', color: '#fff', lineHeight: 72 },
  daysLabel: { fontSize: 20, color: '#c7d2fe' },

  startDate: { fontSize: 14, color: '#6b7280', marginBottom: 20, textAlign: 'center' },

  calButton: {
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  calButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
