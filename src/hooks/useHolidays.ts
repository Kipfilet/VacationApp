import { useState, useEffect } from 'react';
import type { Region, SchoolYear } from '@/context/AppContext';

export interface Holiday {
  type: string;
  dates: string[];
}

interface ApiRegion {
  region: string;
  startdate: string;
  enddate: string;
}

interface ApiVacation {
  type: string;
  compulsorydates: string;
  regions: ApiRegion[];
}

interface ApiContent {
  schoolyear: string;
  vacations: ApiVacation[];
}

interface ApiEntry {
  content: ApiContent[];
}

const API_URL = 'https://opendata.rijksoverheid.nl/v1/infotypes/schoolholidays?output=json';

let apiCache: ApiEntry[] | null = null;

async function fetchAndCache(): Promise<ApiEntry[]> {
  if (apiCache) return apiCache;
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  apiCache = await res.json();
  return apiCache!;
}

function extractYears(entries: ApiEntry[]): SchoolYear[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return entries
    .filter(e => {
      const vacations = e.content?.[0]?.vacations ?? [];
      return vacations.some(v =>
        v.regions.some(r => isoToLocalDate(r.enddate) >= today)
      );
    })
    .map(e => e.content?.[0]?.schoolyear?.trim())
    .filter((y): y is SchoolYear => !!y)
    .sort();
}

function isoToLocalDate(iso: string): Date {
  // API end dates are at 22:59 UTC = 00:59 next day in CET/CEST — strip time and parse as local date
  return new Date(iso.substring(0, 10) + 'T00:00:00');
}

function isoRangeToNL(start: string, end: string): string {
  const s = isoToLocalDate(start);
  const e = isoToLocalDate(end);
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
  return `${s.toLocaleDateString('nl-NL', opts)} t/m ${e.toLocaleDateString('nl-NL', opts)}`;
}

function mapToHolidays(entries: ApiEntry[], schoolYear: SchoolYear, region: Region): Holiday[] {
  const regionKey = region.toLowerCase();

  for (const entry of entries) {
    const content = entry.content?.[0];
    if (!content) continue;
    if (content.schoolyear.trim() !== schoolYear) continue;

    return content.vacations.map(v => {
      const matched = v.regions.filter(r => {
        const r2 = r.region.toLowerCase();
        return r2 === regionKey || r2 === 'heel nederland';
      });
      return {
        type: v.type.trim().toLowerCase(),
        dates: matched.map(r => isoRangeToNL(r.startdate, r.enddate)),
      };
    });
  }
  return [];
}

export function useHolidays(schoolYear: SchoolYear, region: Region) {
  const [holidays, setHolidays] = useState<Holiday[]>(() =>
    apiCache ? mapToHolidays(apiCache, schoolYear, region) : []
  );
  const [loading, setLoading] = useState(!apiCache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (apiCache) {
      setHolidays(mapToHolidays(apiCache, schoolYear, region));
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchAndCache()
      .then(entries => {
        if (!cancelled) setHolidays(mapToHolidays(entries, schoolYear, region));
      })
      .catch(() => {
        if (!cancelled) {
          setError('Vakanties konden niet worden geladen. Controleer je internetverbinding.');
          setHolidays([]);
        }
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [schoolYear, region]);

  return { holidays, loading, error };
}

export function useAvailableSchoolYears() {
  const [years, setYears] = useState<SchoolYear[]>(() =>
    apiCache ? extractYears(apiCache) : []
  );
  const [loading, setLoading] = useState(!apiCache);

  useEffect(() => {
    if (apiCache) {
      setYears(extractYears(apiCache));
      setLoading(false);
      return;
    }

    let cancelled = false;
    fetchAndCache()
      .then(entries => { if (!cancelled) setYears(extractYears(entries)); })
      .catch(() => { if (!cancelled) setYears([]); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  return { years, loading };
}
