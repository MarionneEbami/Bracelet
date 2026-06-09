import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Text, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import useBraceletData from "../../hooks/useBraceletData"; // ✅


export default function MonitoringScreen() {
  const theme = useTheme();
  const { vitals } = useBraceletData();

  const monitoringData = [
    {
      title: 'Fréquence Cardiaque',
      value: vitals.heartRate,
      unit: 'BPM',
      icon: 'favorite' as const,
      color: theme.colors.error,
      status: 'normal',
      trend: 'stable',
    },
    {
      title: 'Température Corporelle',
      value: vitals.temperature,
      unit: '°C',
      icon: 'thermostat' as const,
      color: theme.colors.primary,
      status: 'normal',
      trend: 'stable',
    },
    {
      title: 'Variabilité Cardiaque',
      value: 42,
      unit: 'ms',
      icon: 'timeline' as const,
      color: theme.colors.secondary,
      status: 'normal',
      trend: 'improving',
    },
    {
      title: 'Conductance Cutanée',
      value: 15.2,
      unit: 'μS',
      icon: 'sensors' as const,
      color: '#FF9800',
      status: 'attention',
      trend: 'increasing',
    },
    {
      title: 'Activité Motrice',
      value: 68,
      unit: '%',
      icon: 'directions-walk' as const,
      color: theme.colors.tertiary,
      status: 'normal',
      trend: 'stable',
    },
    {
      title: 'Qualité du Signal',
      value: 96,
      unit: '%',
      icon: 'signal-cellular-4-bar' as const,
      color: theme.colors.secondary,
      status: 'excellent',
      trend: 'stable',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return theme.colors.secondary;
      case 'normal': return theme.colors.primary;
      case 'attention': return '#FF9800';
      case 'critical': return theme.colors.error;
      default: return theme.colors.onSurfaceVariant;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return 'trending-up';
      case 'increasing': return 'trending-up';
      case 'decreasing': return 'trending-down';
      case 'stable': return 'trending-flat';
      default: return 'trending-flat';
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.surface }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Text variant="headlineSmall" style={styles.headerTitle}>
              Monitoring en Temps Réel
            </Text>
            <Text variant="bodyMedium" style={styles.headerSubtitle}>
              Surveillance continue des paramètres vitaux
            </Text>
          </View>
        </LinearGradient>

        {/* Monitoring Cards */}
        <View style={styles.content}>
          {monitoringData.map((item, index) => (
            <Card key={index} style={[styles.monitoringCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content>
                <View style={styles.cardHeader}>
                  <View style={styles.cardLeft}>
                    <MaterialIcons name={item.icon} size={24} color={item.color} />
                    <Text variant="titleMedium" style={styles.cardTitle}>
                      {item.title}
                    </Text>
                  </View>
                  <MaterialIcons 
                    name={getTrendIcon(item.trend) as any} 
                    size={20} 
                    color={getStatusColor(item.status)} 
                  />
                </View>
                
                <View style={styles.cardContent}>
                  <View style={styles.valueContainer}>
                    <Text variant="headlineMedium" style={[styles.value, { color: item.color }]}>
                      {item.value}
                    </Text>
                    <Text variant="bodyMedium" style={[styles.unit, { color: theme.colors.onSurfaceVariant }]}>
                      {item.unit}
                    </Text>
                  </View>
                  
                  <View style={styles.statusContainer}>
                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text 
                      variant="bodySmall" 
                      style={[styles.statusText, { color: getStatusColor(item.status) }]}
                    >
                      {item.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* Real-time Graph Placeholder */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Graphique Temps Réel
          </Text>
          <Card style={[styles.graphCard, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Card.Content style={styles.graphContent}>
              <MaterialIcons name="show-chart" size={48} color={theme.colors.onSurfaceVariant} />
              <Text variant="bodyMedium" style={[styles.graphPlaceholder, { color: theme.colors.onSurfaceVariant }]}>
                Graphique interactif des données biométriques
              </Text>
              <Text variant="bodySmall" style={[styles.graphDescription, { color: theme.colors.onSurfaceVariant }]}>
                Visualisation en temps réel des tendances et anomalies
              </Text>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  monitoringCard: {
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    fontWeight: '600',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  value: {
    fontWeight: 'bold',
  },
  unit: {
    fontSize: 12,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  graphCard: {
    elevation: 2,
  },
  graphContent: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  graphPlaceholder: {
    marginTop: 16,
    fontWeight: '500',
  },
  graphDescription: {
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.7,
  },
});