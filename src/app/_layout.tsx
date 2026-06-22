import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useColorScheme, View, Text, StyleSheet } from 'react-native';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppProvider, useApp } from '@/context/AppContext';

type IoniconsName = ComponentProps<typeof Ionicons>['name'];

function TabIcon({
  sfSymbol,
  ioniconsName,
  color,
  size,
}: {
  sfSymbol: SFSymbol;
  ioniconsName: IoniconsName;
  color: string;
  size: number;
}) {
  return (
    <SymbolView
      name={sfSymbol}
      size={size}
      tintColor={color}
      fallback={<Ionicons name={ioniconsName} size={size} color={color} />}
    />
  );
}

function AppHeader() {
  const { settings } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <Text style={styles.headerTitle}>Deltion Vakanties</Text>
      <Text style={styles.headerRegion}>
        Regio: <Text style={styles.headerRegionBold}>{settings.region}</Text>
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppProvider>
        <AnimatedSplashOverlay />
        <Tabs
          screenOptions={{
            header: () => <AppHeader />,
            tabBarActiveTintColor: '#4f46e5',
            tabBarInactiveTintColor: '#6b7280',
            tabBarStyle: [styles.tabBar, { height: 56 + insets.bottom, paddingBottom: insets.bottom + 8 }],
            tabBarLabelStyle: styles.tabLabel,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Overzicht',
              tabBarIcon: ({ color, size }) => (
                <TabIcon sfSymbol="house.fill" ioniconsName="home" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="countdown"
            options={{
              title: 'Countdown',
              tabBarIcon: ({ color, size }) => (
                <TabIcon sfSymbol="calendar" ioniconsName="calendar" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: 'Instellingen',
              tabBarIcon: ({ color, size }) => (
                <TabIcon sfSymbol="gearshape.fill" ioniconsName="settings" color={color} size={size} />
              ),
            }}
          />
          <Tabs.Screen
            name="about"
            options={{
              title: 'About',
              tabBarIcon: ({ color, size }) => (
                <TabIcon sfSymbol="info.circle.fill" ioniconsName="information-circle" color={color} size={size} />
              ),
            }}
          />
        </Tabs>
      </AppProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4f46e5',
  },
  headerRegion: {
    fontSize: 14,
    color: '#374151',
  },
  headerRegionBold: {
    fontWeight: '600',
    color: '#4f46e5',
  },
  tabBar: {
    backgroundColor: '#ffffff',
    borderTopColor: '#e5e7eb',
  },
  tabLabel: {
    fontSize: 11,
  },
});
