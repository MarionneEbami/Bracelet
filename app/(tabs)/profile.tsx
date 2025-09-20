import React, { useState, Platform, Alert, Modal, TouchableOpacity } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Text, Button, Avatar, Chip, useTheme, Divider } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function ProfileScreen() {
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

  const userProfile = {
    name: 'Alexandre Kouam',
    age: 28,
    condition: 'Trouble du Spectre Autistique',
    caregiverName: 'Marie Kouam',
    medicalId: 'TSA-2024-001',
    registrationDate: '15 Janvier 2024',
  };

  const deviceInfo = {
    model: 'NeuroGuard Pro V2',
    serialNumber: 'NG-2024-A7X9',
    firmware: '2.1.3',
    batteryLevel: 87,
    lastSync: 'Il y a 5 minutes',
    totalDays: 45,
  };

  const medicalSettings = [
    {
      title: 'Seuils de Détection',
      description: 'Personnaliser la sensibilité de détection des crises',
      icon: 'tune' as const,
      action: () => showWebAlert('Seuils de Détection', 'Interface de configuration des seuils personnalisés pour optimiser la détection selon votre profil.'),
    },
    {
      title: 'Profil Médical',
      description: 'Mettre à jour les informations de santé',
      icon: 'medical-bag' as const,
      action: () => showWebAlert('Profil Médical', 'Formulaire de mise à jour des informations médicales et historique des crises.'),
    },
    {
      title: 'Contacts Médicaux',
      description: 'Gérer l\'équipe soignante',
      icon: 'group' as const,
      action: () => showWebAlert('Contacts Médicaux', 'Gestion des contacts de l\'équipe médicale et des aidants.'),
    },
    {
      title: 'Données Partagées',
      description: 'Contrôler le partage des données de santé',
      icon: 'share' as const,
      action: () => showWebAlert('Données Partagées', 'Configuration du partage des données avec les professionnels de santé autorisés.'),
    },
  ];

  const deviceActions = [
    {
      title: 'Synchroniser',
      description: 'Synchroniser les données avec le cloud',
      icon: 'sync' as const,
      color: theme.colors.primary,
      action: () => showWebAlert('Synchronisation', 'Synchronisation des données en cours...'),
    },
    {
      title: 'Calibrer',
      description: 'Recalibrer les capteurs du bracelet',
      icon: 'settings' as const,
      color: theme.colors.secondary,
      action: () => showWebAlert('Calibration', 'Processus de calibration des capteurs biométriques.'),
    },
    {
      title: 'Redémarrer',
      description: 'Redémarrer le bracelet',
      icon: 'restart-alt' as const,
      color: '#FF9800',
      action: () => showWebAlert('Redémarrage', 'Le bracelet va redémarrer pour appliquer les nouveaux paramètres.'),
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.surface }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Avatar.Text size={64} label={userProfile.name.split(' ').map(n => n[0]).join('')} />
            <Text variant="headlineSmall" style={styles.headerTitle}>
              {userProfile.name}
            </Text>
            <Text variant="bodyMedium" style={styles.headerSubtitle}>
              {userProfile.condition}
            </Text>
          </View>
        </LinearGradient>

        {/* User Information */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Informations Personnelles
          </Text>
          
          <Card style={[styles.infoCard, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Card.Content>
              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text variant="bodySmall" style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Âge
                  </Text>
                  <Text variant="titleMedium" style={styles.infoValue}>
                    {userProfile.age} ans
                  </Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text variant="bodySmall" style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                    ID Médical
                  </Text>
                  <Text variant="titleMedium" style={styles.infoValue}>
                    {userProfile.medicalId}
                  </Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text variant="bodySmall" style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Aidant Principal
                  </Text>
                  <Text variant="titleMedium" style={styles.infoValue}>
                    {userProfile.caregiverName}
                  </Text>
                </View>
                
                <View style={styles.infoItem}>
                  <Text variant="bodySmall" style={[styles.infoLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Inscription
                  </Text>
                  <Text variant="titleMedium" style={styles.infoValue}>
                    {userProfile.registrationDate}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Device Information */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Information Bracelet
          </Text>
          
          <Card style={[styles.deviceCard, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Card.Content>
              <View style={styles.deviceHeader}>
                <MaterialIcons name="watch" size={32} color={theme.colors.primary} />
                <View style={styles.deviceInfo}>
                  <Text variant="titleMedium" style={styles.deviceName}>
                    {deviceInfo.model}
                  </Text>
                  <Text variant="bodyMedium" style={[styles.deviceSerial, { color: theme.colors.onSurfaceVariant }]}>
                    S/N: {deviceInfo.serialNumber}
                  </Text>
                </View>
                <Chip style={[styles.batteryChip, { backgroundColor: theme.colors.secondary }]}>
                  <MaterialIcons name="battery-charging-full" size={16} color="#FFFFFF" />
                  <Text style={styles.batteryText}> {deviceInfo.batteryLevel}%</Text>
                </Chip>
              </View>
              
              <Divider style={styles.divider} />
              
              <View style={styles.deviceStats}>
                <View style={styles.statItem}>
                  <Text variant="bodySmall" style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Firmware
                  </Text>
                  <Text variant="titleSmall" style={styles.statValue}>
                    v{deviceInfo.firmware}
                  </Text>
                </View>
                
                <View style={styles.statItem}>
                  <Text variant="bodySmall" style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Dernière Sync
                  </Text>
                  <Text variant="titleSmall" style={styles.statValue}>
                    {deviceInfo.lastSync}
                  </Text>
                </View>
                
                <View style={styles.statItem}>
                  <Text variant="bodySmall" style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Jours d\'Usage
                  </Text>
                  <Text variant="titleSmall" style={styles.statValue}>
                    {deviceInfo.totalDays}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Device Actions */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Actions Appareil
          </Text>
          
          <View style={styles.actionsGrid}>
            {deviceActions.map((action, index) => (
              <Card key={index} style={[styles.actionCard, { backgroundColor: theme.colors.surfaceVariant }]}>
                <Card.Content style={styles.actionContent}>
                  <MaterialIcons name={action.icon} size={28} color={action.color} />
                  <Text variant="titleSmall" style={styles.actionTitle}>
                    {action.title}
                  </Text>
                  <Text variant="bodySmall" style={[styles.actionDescription, { color: theme.colors.onSurfaceVariant }]}>
                    {action.description}
                  </Text>
                  <Button 
                    mode="contained" 
                    compact
                    style={[styles.actionButton, { backgroundColor: action.color }]}
                    onPress={action.action}
                  >
                    Lancer
                  </Button>
                </Card.Content>
              </Card>
            ))}
          </View>
        </View>

        {/* Medical Settings */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Paramètres Médicaux
          </Text>
          
          {medicalSettings.map((setting, index) => (
            <Card key={index} style={[styles.settingCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content>
                <View style={styles.settingContent}>
                  <MaterialIcons name={setting.icon} size={24} color={theme.colors.primary} />
                  <View style={styles.settingText}>
                    <Text variant="titleMedium" style={styles.settingTitle}>
                      {setting.title}
                    </Text>
                    <Text variant="bodyMedium" style={[styles.settingDescription, { color: theme.colors.onSurfaceVariant }]}>
                      {setting.description}
                    </Text>
                  </View>
                  <Button 
                    mode="outlined" 
                    compact
                    onPress={setting.action}
                  >
                    Configurer
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.content}>
          <Card style={[styles.appInfoCard, { backgroundColor: theme.colors.tertiary }]}>
            <Card.Content>
              <View style={styles.appInfoContent}>
                <MaterialIcons name="info" size={24} color="#FFFFFF" />
                <View style={styles.appInfoText}>
                  <Text variant="titleMedium" style={styles.appInfoTitle}>
                    NeuroGuard App v1.0.0
                  </Text>
                  <Text variant="bodyMedium" style={styles.appInfoDescription}>
                    Développé pour le monitoring intelligent des troubles neurologiques
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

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
    marginTop: 12,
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
  infoCard: {
    elevation: 2,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  infoItem: {
    flex: 1,
    minWidth: '45%',
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontWeight: '600',
  },
  deviceCard: {
    elevation: 2,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontWeight: '600',
  },
  deviceSerial: {
    marginTop: 2,
    fontSize: 13,
  },
  batteryChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  divider: {
    marginVertical: 16,
  },
  deviceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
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
    fontWeight: '600',
    textAlign: 'center',
  },
  actionDescription: {
    textAlign: 'center',
    fontSize: 12,
  },
  actionButton: {
    marginTop: 4,
  },
  settingCard: {
    marginBottom: 8,
    elevation: 2,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontWeight: '600',
  },
  settingDescription: {
    marginTop: 4,
    fontSize: 13,
  },
  appInfoCard: {
    elevation: 4,
  },
  appInfoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  appInfoText: {
    flex: 1,
  },
  appInfoTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  appInfoDescription: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
    fontSize: 13,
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