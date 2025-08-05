import React from 'react';
import { View, StyleSheet, Platform, Alert, Modal, TouchableOpacity } from 'react-native';
import { Card, Text, Button, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';

export function QuickActions() {
  const theme = useTheme();
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const showWebAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  const handleEmergencyCall = () => {
    showWebAlert(
      'Appel d\'urgence', 
      'Cette fonctionnalité permettra de contacter automatiquement les services d\'urgence en cas de crise détectée.',
      () => console.log('Emergency call initiated')
    );
  };

  const handleCalibration = () => {
    showWebAlert(
      'Calibration du bracelet', 
      'Le processus de calibration permettra d\'ajuster la sensibilité des capteurs selon le profil de l\'utilisateur.',
      () => console.log('Calibration started')
    );
  };

  const handleExportData = () => {
    showWebAlert(
      'Export des données', 
      'Les données biométriques et les rapports d\'analyse seront exportés au format PDF pour le suivi médical.',
      () => console.log('Data export initiated')
    );
  };

  const actions = [
    {
      title: 'Appel d\'Urgence',
      icon: 'emergency' as const,
      color: theme.colors.error,
      onPress: handleEmergencyCall,
    },
    {
      title: 'Calibrer',
      icon: 'tune' as const,
      color: theme.colors.primary,
      onPress: handleCalibration,
    },
    {
      title: 'Exporter',
      icon: 'file-download' as const,
      color: theme.colors.secondary,
      onPress: handleExportData,
    },
  ];

  return (
    <View>
      <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
        Actions Rapides
      </Text>
      
      <View style={styles.actionsGrid}>
        {actions.map((action, index) => (
          <Card key={index} style={[styles.actionCard, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Card.Content style={styles.actionContent}>
              <MaterialIcons name={action.icon} size={32} color={action.color} />
              <Text variant="bodyMedium" style={styles.actionTitle}>
                {action.title}
              </Text>
              <Button 
                mode="contained" 
                compact
                style={[styles.actionButton, { backgroundColor: action.color }]}
                onPress={action.onPress}
              >
                Lancer
              </Button>
            </Card.Content>
          </Card>
        ))}
      </View>

      {Platform.OS === 'web' && (
        <Modal visible={alertConfig.visible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{alertConfig.title}</Text>
              <Text style={styles.modalMessage}>{alertConfig.message}</Text>
              <TouchableOpacity 
                style={styles.modalButton}
                onPress={() => {
                  alertConfig.onOk?.();
                  setAlertConfig(prev => ({ ...prev, visible: false }));
                }}
              >
                <Text style={styles.modalButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    elevation: 2,
  },
  actionContent: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  actionTitle: {
    textAlign: 'center',
    fontWeight: '500',
  },
  actionButton: {
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    minWidth: 280,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});