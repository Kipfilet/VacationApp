import { Alert, Platform } from 'react-native';
import * as Calendar from 'expo-calendar/legacy';
import { parseDutchDate } from './holidays';

async function getCalendarId(): Promise<string | null> {
  if (Platform.OS === 'ios') {
    const defaultCalendar = await Calendar.getDefaultCalendarAsync();
    return defaultCalendar?.id ?? null;
  }
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const cal =
    calendars.find(c => c.isPrimary && c.allowsModifications) ??
    calendars.find(c => c.allowsModifications);
  return cal?.id ?? null;
}

export async function addToCalendar(title: string, dateRange: string, region: string): Promise<void> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert(
      'Geen toestemming',
      'Geef de app toegang tot je agenda in de instellingen van je telefoon.',
    );
    return;
  }

  const [startStr, endStr] = dateRange.split(' t/m ');
  const startDate = parseDutchDate(startStr);
  // Einddatum is exclusief voor hele-dag events, dus +1 dag
  const endDate = parseDutchDate(endStr);
  endDate.setDate(endDate.getDate() + 1);

  const calendarId = await getCalendarId();
  if (!calendarId) {
    Alert.alert('Geen agenda', 'Er is geen agenda gevonden op dit apparaat.');
    return;
  }

  await Calendar.createEventAsync(calendarId, {
    title,
    startDate,
    endDate,
    allDay: true,
    notes: `Schoolvakantie voor regio ${region}`,
    location: 'Nederland',
  });

  Alert.alert('Toegevoegd', `"${title}" is toegevoegd aan je agenda.`);
}
