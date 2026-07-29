import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { theme } from '../theme';
import { useProjectStore } from '../store/projectStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { projects, setCurrentProject } = useProjectStore();

  const handleCreateNew = () => {
    setCurrentProject(null); // This signals WorkspaceScreen to create a new project on mount
    navigation.navigate('Workspace', {});
  };

  const handleOpenProject = (project: any) => {
    setCurrentProject(project);
    navigation.navigate('Workspace', { projectId: project.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Textile Pattern Designer</Text>
          <Text style={styles.subtitle}>Create beautiful African-inspired fabrics.</Text>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: theme.colors.primary }]}
            onPress={handleCreateNew}
          >
            <Text style={{color: theme.colors.surface, fontSize: 24}}>+</Text>
            <Text style={[styles.actionText, { color: theme.colors.surface }]}>Create New</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <Text style={{color: theme.colors.primaryDark, fontSize: 24}}>O</Text>
            <Text style={styles.actionText}>Open Project</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionCard}>
            <Text style={{color: theme.colors.primaryDark, fontSize: 24}}>T</Text>
            <Text style={styles.actionText}>Templates</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={{color: theme.colors.text, fontSize: 20}}>L</Text>
            <Text style={styles.sectionTitle}>Recent Designs</Text>
          </View>
          
          {projects.length > 0 ? (
            <View style={styles.recentProjectsList}>
              {projects.map((project) => (
                <TouchableOpacity 
                  key={project.id} 
                  style={styles.recentProjectCard}
                  onPress={() => handleOpenProject(project)}
                >
                  <View style={styles.recentProjectInfo}>
                    <Text style={styles.recentProjectTitle}>{project.name}</Text>
                    <Text style={styles.recentProjectDate}>
                      Last modified: {new Date(project.lastModified).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.recentProjectDimensions}>
                    <Text style={styles.recentProjectDimensionsText}>
                      {project.canvasData.gridCols}x{project.canvasData.gridRows}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No recent designs found.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.md,
  },
  header: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.xl,
  },
  title: {
    ...theme.typography.h1,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.sm,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  actionCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: theme.spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  actionText: {
    ...theme.typography.caption,
    fontWeight: '600',
    marginTop: theme.spacing.sm,
    color: theme.colors.text,
  },
  section: {
    marginTop: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  emptyState: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.xl,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  emptyStateText: {
    ...theme.typography.body,
    color: theme.colors.textMuted,
  },
  recentProjectsList: {
    gap: theme.spacing.sm,
  },
  recentProjectCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  recentProjectInfo: {
    flex: 1,
  },
  recentProjectTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginBottom: 4,
  },
  recentProjectDate: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
  recentProjectDimensions: {
    backgroundColor: theme.colors.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  recentProjectDimensionsText: {
    ...theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
