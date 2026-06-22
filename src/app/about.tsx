import React from 'react';
import { View, Text, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';

export default function AboutScreen() {
  const { width } = useWindowDimensions();
  const isLandscape = width > 600;
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.container, isLandscape && styles.containerLandscape]}>
      <Text style={styles.pageTitle}>About</Text>

      {/* Profile card */}
      <View style={styles.card}>
        <View style={styles.avatarWrapper}>
          <Image
            source={require('../../assets/images/DylanFoto.jpg')}
            style={styles.avatar}
            contentFit="cover"
          />
        </View>
        <Text style={styles.name}>Dylan Stegeman</Text>
        <Text style={styles.role}>Student Software Development</Text>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>Opleiding</Text>
            <Text style={styles.infoValue}>Software Development</Text>
            <Text style={styles.infoValue}>Keuzedeel Mobile App Development K0497</Text>
            <Text style={styles.infoValue}>Deltion College</Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>Project</Text>
            <Text style={styles.infoValue}>Deltion Holiday App</Text>
            <Text style={styles.infoValue}>
              Een mobiele applicatie die schoolvakanties toont voor verschillende regio&apos;s in Nederland.
            </Text>
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoLabel}>Features</Text>
            {[
              'Vakantie overzicht per regio',
              'Countdown tot volgende vakantie',
              'GPS-detectie voor automatische regio',
              'Meerdere schooljaren',
              'Eigen vakanties toevoegen',
            ].map(f => (
              <Text key={f} style={styles.featureItem}>• {f}</Text>
            ))}
          </View>
        </View>
      </View>

      {/* Data source banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerSmall}>Data bron</Text>
        <Text style={styles.bannerTitle}>Rijksoverheid Open Data</Text>
        <Text style={styles.bannerSmall}>API voor Nederlandse schoolvakanties</Text>
      </View>

      <Text style={styles.footer}>Versie 1.0.0 • Mei 2026</Text>
      <Text style={styles.footer}>© 2026 Deltion College</Text>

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
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
    alignItems: 'center',
  },
  avatarWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#4f46e5',
    marginBottom: 12,
  },
  avatar: { width: '100%', height: '100%' },
  name: { fontSize: 24, fontWeight: 'bold', color: '#1f2937', marginBottom: 4 },
  role: { fontSize: 15, color: '#6b7280', marginBottom: 16 },

  divider: { width: '100%', height: 1, backgroundColor: '#f3f4f6', marginBottom: 16 },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    width: '100%',
    marginBottom: 16,
  },
  infoLabel: { fontSize: 15, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  infoValue: { fontSize: 14, color: '#6b7280', lineHeight: 20 },
  featureItem: { fontSize: 14, color: '#6b7280', lineHeight: 22 },

  banner: {
    borderRadius: 14,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#4f46e5',
  },
  bannerSmall: { fontSize: 13, color: '#c7d2fe', marginBottom: 4 },
  bannerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 4 },

  footer: { textAlign: 'center', fontSize: 13, color: '#9ca3af', marginBottom: 2 },
});
