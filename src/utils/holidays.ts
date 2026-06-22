const DUTCH_MONTHS: Record<string, number> = {
  januari: 0, februari: 1, maart: 2, april: 3, mei: 4, juni: 5,
  juli: 6, augustus: 7, september: 8, oktober: 9, november: 10, december: 11,
};

export function parseDutchDate(s: string): Date {
  const [day, month, year] = s.trim().split(' ');
  return new Date(parseInt(year), DUTCH_MONTHS[month] ?? 0, parseInt(day));
}

export function parseRangeToStartEnd(range: string): { start: Date; end: Date } | null {
  const parts = range.split(' t/m ');
  if (parts.length !== 2) return null;
  return { start: parseDutchDate(parts[0]), end: parseDutchDate(parts[1]) };
}

export function formatISOToNL(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function toISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateNL(d: Date): string {
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function getHolidayName(type: string): string {
  const names: Record<string, string> = {
    herfstvakantie: 'Herfstvakantie',
    kerstvakantie: 'Kerstvakantie',
    voorjaarsvakantie: 'Voorjaarsvakantie',
    meivakantie: 'Meivakantie',
    zomervakantie: 'Zomervakantie',
  };
  return names[type.toLowerCase()] ?? type;
}

export function getHolidayImage(type: string): string {
  const images: Record<string, string> = {
    herfstvakantie: 'https://images.unsplash.com/photo-1507371341162-763b5e419408?w=800&q=80',
    kerstvakantie: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=800&q=80',
    voorjaarsvakantie: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&q=80',
    meivakantie: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&q=80',
    zomervakantie: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
    custom: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  };
  return images[type] ?? 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';
}
