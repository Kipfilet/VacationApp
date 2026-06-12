import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Region = 'Noord' | 'Midden' | 'Zuid';
export type SchoolYear = string;

export interface Settings {
  region: Region;
  schoolYear: SchoolYear;
}

export interface CustomHoliday {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export type HolidayOverride =
  | { kind: 'hidden' }
  | { kind: 'modified'; startISO: string; endISO: string };

export type OverrideMap = Record<string, HolidayOverride>;

interface AppContextType {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  customHolidays: CustomHoliday[];
  addHoliday: (holiday: Omit<CustomHoliday, 'id'>) => void;
  removeHoliday: (id: string) => void;
  overrides: OverrideMap;
  hideHoliday: (key: string) => void;
  modifyHoliday: (key: string, startISO: string, endISO: string) => void;
  resetHoliday: (key: string) => void;
}

const DEFAULT_SETTINGS: Settings = {
  region: 'Midden',
  schoolYear: '2025-2026',
};

const AppContext = createContext<AppContextType>({} as AppContextType);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [customHolidays, setCustomHolidays] = useState<CustomHoliday[]>([]);
  const [overrides, setOverrides] = useState<OverrideMap>({});

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('deltion-settings'),
      AsyncStorage.getItem('custom-holidays'),
      AsyncStorage.getItem('holiday-overrides'),
    ]).then(([s, c, o]) => {
      if (s) setSettings(JSON.parse(s));
      if (c) setCustomHolidays(JSON.parse(c));
      if (o) setOverrides(JSON.parse(o));
    });
  }, []);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      AsyncStorage.setItem('deltion-settings', JSON.stringify(next));
      return next;
    });
  };

  const addHoliday = (holiday: Omit<CustomHoliday, 'id'>) => {
    setCustomHolidays(prev => {
      const next = [...prev, { ...holiday, id: Date.now().toString() }];
      AsyncStorage.setItem('custom-holidays', JSON.stringify(next));
      return next;
    });
  };

  const removeHoliday = (id: string) => {
    setCustomHolidays(prev => {
      const next = prev.filter(h => h.id !== id);
      AsyncStorage.setItem('custom-holidays', JSON.stringify(next));
      return next;
    });
  };

  const hideHoliday = (key: string) => {
    setOverrides(prev => {
      const next = { ...prev, [key]: { kind: 'hidden' as const } };
      AsyncStorage.setItem('holiday-overrides', JSON.stringify(next));
      return next;
    });
  };

  const modifyHoliday = (key: string, startISO: string, endISO: string) => {
    setOverrides(prev => {
      const next = { ...prev, [key]: { kind: 'modified' as const, startISO, endISO } };
      AsyncStorage.setItem('holiday-overrides', JSON.stringify(next));
      return next;
    });
  };

  const resetHoliday = (key: string) => {
    setOverrides(prev => {
      const next = { ...prev };
      delete next[key];
      AsyncStorage.setItem('holiday-overrides', JSON.stringify(next));
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        settings, updateSettings,
        customHolidays, addHoliday, removeHoliday,
        overrides, hideHoliday, modifyHoliday, resetHoliday,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
