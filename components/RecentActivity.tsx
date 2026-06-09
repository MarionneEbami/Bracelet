import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

export function RecentActivity() {
  const theme = useTheme();

  const activities = [
    {
      id: 1,
      time: '14:30',
      type: 'calibration',
      title: 'Calibration automatique',
      description: 'Ajustement des seuils de détection',
      icon: 'tune' as const,
      color: theme.colors.primary,
    },
    {
      id: 2,
      time: '12:15',
      type: 'analysis',
      title: 'Analyse IA complétée',
      description: 'Aucun risque détecté - Niveau de stress faible',
      icon: 'psychology' as const,
      color: theme.colors.secondary,
    },
    {
      id: 3,
      time: '09:45',
      type: 'sync',
      title: 'Synchronisation réussie',
      description: 'Données transférées vers le cloud',
      icon: 'cloud-sync' as const,
      color: theme.colors.tertiary,
    },
    {
      id: 4,
      time: '08:00',
      type: 'morning',
      title: 'Début de monitoring',
      description: 'Session de surveillance quotidienne démarrée',
      icon: 'play-circle' as const,
      color: '#FF9800',
    },
  ];

  return (
    <View>
      <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
        Activité Récente
      </Text>
      
      <Card style={[styles.card, { backgroundColor: theme.colors.surfaceVariant }]}>
        <Card.Content style={{ backgroundColor: '#C8E6C9' }}>
          {activities.map((activity, index) => (
            <View key={activity.id} style={styles.activityItem}>
              <View style={styles.activityLeft}>
                <View style={[styles.iconContainer, { backgroundColor: activity.color }]}>
                  <MaterialIcons name={activity.icon} size={20} color="#F2FCF3FF" />
                </View>
                <View style={styles.activityDetails}>
                  <Text variant="titleSmall" style={styles.activityTitle}>
                    {activity.title}
                  </Text>
                  <Text variant="bodySmall" style={[styles.activityDescription, { color: theme.colors.onSurfaceVariant }]}>
                    {activity.description}
                  </Text>
                </View>
              </View>
              <Text variant="bodySmall" style={[styles.activityTime, { color: theme.colors.primary }]}>
                {activity.time}
              </Text>
            </View>
          ))}
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  card: {
    elevation: 2,
  },
  content: {
    paddingVertical: 8,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  activityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityDetails: {
    flex: 1,
  },
  activityTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  activityDescription: {
    fontSize: 12,
  },
  activityTime: {
    fontWeight: '500',
    fontSize: 12,
  },
});