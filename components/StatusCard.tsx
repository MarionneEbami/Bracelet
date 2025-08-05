import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Chip, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

interface StatusCardProps {
  title: string;
  status: 'connected' | 'disconnected' | 'low-battery';
  lastSync: string;
}

export function StatusCard({ title, status, lastSync }: StatusCardProps) {
  const theme = useTheme();

  const getStatusInfo = () => {
    switch (status) {
      case 'connected':
        return {
          icon: 'bluetooth-connected' as const,
          color: theme.colors.secondary,
          label: 'Connecté',
          bgColor: theme.colors.surfaceVariant,
        };
      case 'disconnected':
        return {
          icon: 'bluetooth-disabled' as const,
          color: theme.colors.error,
          label: 'Déconnecté',
          bgColor: '#FFEBEE',
        };
      case 'low-battery':
        return {
          icon: 'battery-alert' as const,
          color: '#FF9800',
          label: 'Batterie Faible',
          bgColor: '#FFF3E0',
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <Card style={[styles.card, { backgroundColor: statusInfo.bgColor }]}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onSurface }]}>
            {title}
          </Text>
          <MaterialIcons name={statusInfo.icon} size={24} color={statusInfo.color} />
        </View>
        
        <View style={styles.content}>
          <Chip 
            mode="outlined" 
            style={[styles.statusChip, { borderColor: statusInfo.color }]}
            textStyle={{ color: statusInfo.color }}
          >
            {statusInfo.label}
          </Chip>
          <Text variant="bodySmall" style={[styles.lastSync, { color: theme.colors.onSurfaceVariant }]}>
            Dernière synchronisation: {lastSync}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontWeight: '600',
  },
  content: {
    gap: 8,
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  lastSync: {
    fontSize: 12,
  },
});