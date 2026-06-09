import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';

interface StatusCardProps {
  title: string;
  status: 'connected' | 'disconnected' | 'syncing' | 'low-battery';
  lastSync: Date | string;
}

export function StatusCard({ title, status, lastSync }: StatusCardProps) {
  const theme = useTheme();

  const getStatusInfo = () => {
    switch (status) {
      case 'connected':
        return {
          icon: 'bluetooth-connected' as const,
          color: theme.colors.primary,
          text: 'Connecté',
        };
      case 'disconnected':
        return {
          icon: 'bluetooth-disabled' as const,
          color: theme.colors.error,
          text: 'Déconnecté',
        };
      case 'syncing':
        return {
          icon: 'sync' as const,
          color: theme.colors.secondary,
          text: 'Synchronisation...',
        };
      case 'low-battery':
        return {
          icon: 'battery-alert' as const,
          color: theme.colors.error,
          text: 'Batterie faible',
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
        <Card style={[styles.card, { backgroundColor: '#BEF0BFFF' }]}>
      <Card.Content>
        <View style={styles.content}>
          <View style={styles.statusInfo}>
            <MaterialIcons 
              name={statusInfo.icon} 
              size={24} 
              color={statusInfo.color} 
            />
            <View style={styles.textInfo}>
              <Text variant="titleMedium" style={styles.title}>{title}</Text>
              <Text variant="bodyMedium" style={[styles.status, { color: statusInfo.color }]}>
                {statusInfo.text}
              </Text>
            </View>
          </View>
          <Text variant="bodySmall" style={styles.lastSync}>
            Dernière synchro: {typeof lastSync === 'string' 
              ? lastSync 
              : lastSync.toLocaleTimeString('fr-FR', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })
            }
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
  content: {
    gap: 8,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  textInfo: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
  },
  status: {
    fontWeight: '500',
  },
  lastSync: {
    opacity: 0.7,
    marginLeft: 36,
  },
});