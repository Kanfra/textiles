import React from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useProjectStore } from '../store/projectStore';
import { theme } from '../theme';

// A curated palette inspired by traditional African textiles (Kente, Mudcloth, etc.)
const KENTE_PALETTE = [
  '#D4AF37', // Gold/Yellow (Royalty, Wealth, Fertility)
  '#8B0000', // Dark Red (Political/Spiritual passion, Death)
  '#006400', // Dark Green (Vegetation, Planting, Harvesting, Growth)
  '#000000', // Black (Maturation, Intensified spiritual energy)
  '#4169E1', // Royal Blue (Peacefulness, Harmony, Love)
  '#FFFFFF', // White (Purification, Sanctification rites)
  '#8B4513', // Saddle Brown (Mother earth, Healing)
  '#FF8C00', // Dark Orange
  '#800080', // Purple (Feminine aspects of life)
  '#A0522D', // Sienna (Mudcloth brown)
  '#F5DEB3', // Wheat (Natural cotton)
];

export default function ColorPicker() {
  const { activeColor, setActiveColor } = useProjectStore();

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {KENTE_PALETTE.map((color) => (
          <TouchableOpacity
            key={color}
            style={[
              styles.colorSwatch,
              { backgroundColor: color },
              activeColor === color && styles.activeSwatch
            ]}
            onPress={() => setActiveColor(color)}
            activeOpacity={0.7}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    justifyContent: 'center',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  colorSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  activeSwatch: {
    borderColor: theme.colors.primary,
    transform: [{ scale: 1.1 }],
  }
});
