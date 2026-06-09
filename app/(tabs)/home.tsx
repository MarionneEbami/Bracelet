import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Text, Button, Chip, DefaultTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import useBraceletData from '../../hooks/useBraceletData';
import { StatusCard } from '../../components/StatusCard';
import { QuickActions } from '../../components/QuickActions';
import { RecentActivity } from '../../components/RecentActivity';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2E7D32',        // Vert foncé
    secondary: '#4CAF50',      // Vert moyen
    tertiary: '#66BB6A',       // Vert clair
    error: '#388E3C',          // Vert pour les erreurs aussi
    success: '#4CAF50',        // Vert succès
    warning: '#689F38',        // Vert olive pour les avertissements
    info: '#66BB6A',           // Vert clair pour les infos
  },
};

export default function HomeScreen() {
  const { braceletStatus, vitals, lastSync } = useBraceletData();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.surface }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {/* Header */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text variant="headlineMedium" style={styles.headerTitle}>
                NeuroWatch
              </Text>
              <Text variant="bodyMedium" style={styles.headerSubtitle}>
                Surveillance intelligente et prédictive
              </Text>
            </View>
            <MaterialIcons name="psychology" size={48} color="#FFFFFF" />
          </View>
        </LinearGradient>

        {/* Bracelet Status */}
        <View style={styles.section}>
          <StatusCard
            title="État du Bracelet"
            status={braceletStatus}
            lastSync={lastSync}
          />
        </View>

        {/* Vital Signs Overview */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Signes Vitaux Actuels
          </Text>
          <View style={styles.vitalsGrid}>
                                    <Card style={[styles.vitalCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content style={styles.vitalContent}>
                <MaterialIcons name="favorite" size={24} color="#388E3C" />
                <Text variant="bodySmall" style={styles.vitalLabel}>Fréquence Cardiaque</Text>
                <Text variant="titleMedium" style={styles.vitalValue}>{vitals.heartRate} BPM</Text>
              </Card.Content>
            </Card>

            <Card style={[styles.vitalCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content style={styles.vitalContent}>
                <MaterialIcons name="thermostat" size={24} color="#2E7D32" />
                <Text variant="bodySmall" style={styles.vitalLabel}>Température</Text>
                <Text variant="titleMedium" style={styles.vitalValue}>{vitals.temperature.toFixed(1)}°C</Text>
              </Card.Content>
            </Card>

            <Card style={[styles.vitalCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content style={styles.vitalContent}>
                <MaterialIcons name="accessibility" size={24} color="#4CAF50" />
                <Text variant="bodySmall" style={styles.vitalLabel}>Activité</Text>
                <Text variant="titleMedium" style={styles.vitalValue}>{vitals.activity}</Text>
              </Card.Content>
            </Card>

            <Card style={[styles.vitalCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content style={styles.vitalContent}>
                <MaterialIcons name="psychology" size={24} color="#66BB6A" />
                <Text variant="bodySmall" style={styles.vitalLabel}>Niveau de Stress</Text>
                <Text variant="titleMedium" style={styles.vitalValue}>{vitals.stressLevel}</Text>
              </Card.Content>
            </Card>
          </View>
        </View>

        {/* AI Prediction Status - Modifié en vert */}
        <View style={styles.section}>
          <Card style={[styles.predictionCard, { backgroundColor: '#4CAF50' }]}>
            <Card.Content>
              <View style={styles.predictionHeader}>
                <MaterialIcons name="psychology" size={32} color="#FFFFFF" />
                <View style={styles.predictionText}>
                  <Text variant="titleMedium" style={styles.predictionTitle}>
                    Analyse IA en Cours
                  </Text>
                  <Text variant="bodyMedium" style={styles.predictionSubtitle}>
                    Aucun risque de crise détecté
                  </Text>
                </View>
                <Chip mode="outlined" textStyle={{ color: '#FFFFFF' }} style={styles.predictionChip}>
                  Stable
                </Chip>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <QuickActions />
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <RecentActivity />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  vitalCard: {
    flex: 1,
    minWidth: '45%',
    elevation: 2,
  },
  vitalContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  vitalLabel: {
    marginTop: 8,
    textAlign: 'center',
    opacity: 0.7,
  },
  vitalValue: {
    marginTop: 4,
    fontWeight: 'bold',
  },
  predictionCard: {
    elevation: 4,
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  predictionText: {
    flex: 1,
  },
  predictionTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  predictionSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  predictionChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: '#FFFFFF',
  },
});  