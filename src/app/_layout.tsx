import { DarkTheme, DefaultTheme, ThemeProvider, Tabs } from 'expo-router';
import { useColorScheme, View, Text, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppProvider, useApp } from '@/context/AppContext';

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
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppProvider>
        <AnimatedSplashOverlay />
        <Tabs
          screenOptions={{
            header: () => <AppHeader />,
            tabBarActiveTintColor: '#4f46e5',
            tabBarInactiveTintColor: '#6b7280',
            tabBarStyle: styles.tabBar,
            tabBarLabelStyle: styles.tabLabel,
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Overzicht',
              tabBarIcon: ({ color, size }) => (
                <SymbolView
                  name={{ ios: 'house.fill', android: 'home', web: 'home' }}
                  size={size}
                  tintColor={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="countdown"
            options={{
              title: 'Countdown',
              tabBarIcon: ({ color, size }) => (
                <SymbolView
                  name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                  size={size}
                  tintColor={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="settings"
            options={{
              title: 'Instellingen',
              tabBarIcon: ({ color, size }) => (
                <SymbolView
                  name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }}
                  size={size}
                  tintColor={color}
                />
              ),
            }}
          />
          <Tabs.Screen
            name="about"
            options={{
              title: 'About',
              tabBarIcon: ({ color, size }) => (
                <SymbolView
                  name={{ ios: 'info.circle.fill', android: 'info', web: 'info' }}
                  size={size}
                  tintColor={color}
                />
              ),
            }}
          />
          <Tabs.Screen name="explore" options={{ href: null }} />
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
    height: 64,
    paddingBottom: 8,
  },
  tabLabel: {
    fontSize: 11,
  },
});
