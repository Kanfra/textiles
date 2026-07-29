import React from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet, Text } from 'react-native';
import { useProjectStore } from '../store/projectStore';
import { theme } from '../theme';
import { KENTE_MOTIFS } from '../constants/motifs';
import { Canvas, Path } from '@shopify/react-native-skia';

export default function MotifPicker() {
  const { activeMotifId, setActiveMotifId, activeColor } = useProjectStore();

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Motifs</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {KENTE_MOTIFS.map((motif) => {
          const isActive = activeMotifId === motif.id;
          return (
            <TouchableOpacity
              key={motif.id}
              style={[
                styles.motifCard,
                isActive && styles.activeCard
              ]}
              onPress={() => setActiveMotifId(motif.id)}
              activeOpacity={0.7}
            >
              <View style={styles.canvasWrapper}>
                <Canvas style={styles.previewCanvas}>
                  <Path 
                    path={motif.path} 
                    color={isActive ? activeColor : theme.colors.text} 
                    // Scale down the 100x100 path to fit in the 40x40 preview box
                    transform={[{ scale: 0.4 }]}
                  />
                </Canvas>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 80,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    justifyContent: 'center',
    position: 'absolute',
    bottom: 60, // Sits exactly above the ColorPicker (which is height 60)
    left: 0,
    right: 0,
    zIndex: 90,
  },
  label: {
    ...theme.typography.caption,
    color: theme.colors.text,
    marginLeft: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
  },
  motifCard: {
    width: 50,
    height: 50,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  activeCard: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  canvasWrapper: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCanvas: {
    width: 40,
    height: 40,
  }
});
