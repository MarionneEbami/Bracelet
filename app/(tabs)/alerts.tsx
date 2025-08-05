import React, { useState, Platform, Alert, Modal, TouchableOpacity } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Text, Button, Switch, useTheme, Chip } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function AlertsScreen() {
  const theme = useTheme();
  const [alertSettings, setAlertSettings] = useState({
    emergencyCall: true,
    smsNotifications: true,
    emailNotifications: false,
    caregiverAlerts: true,
    medicalTeam: true,
  });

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

  const recentAlerts = [
    {
      id: 1,
      type: 'system',
      title: 'Calibration requise',
      description: 'Le bracelet nécessite une recalibration',
      time: '14:30',
      status: 'resolved',
      priority: 'medium',
    },
    {
      id: 2,
      type: 'health',
      title: 'Pic de stress détecté',
      description: 'Augmentation temporaire des indicateurs de stress',
      time: '12:45',
      status: 'monitoring',
      priority: 'high',
    },
    {
      id: 3,
      type: 'battery',
      title: 'Batterie faible',
      description: 'Niveau de batterie à 15%',
      time: '09:15',
      status: 'resolved',
      priority: 'low',
    },
  ];

  const emergencyContacts = [
    {
      id: 1,
      name: 'Dr. Martin Dubois',
      role: 'Neurologue',
      phone: '+237 6XX XXX XXX',
      status: 'available',
    },
    {
      id: 2,
      name: 'Marie Kouam',
      role: 'Aidant Principal',
      phone: '+237 6XX XXX XXX',
      status: 'available',
    },
    {
      id: 3,
      name: 'Centre Médical Yaoundé',
      role: 'Urgences',
      phone: '+237 2XX XXX XXX',
      status: 'available',
    },
  ];

  const handleSettingChange = (setting: string, value: boolean) => {
    setAlertSettings(prev => ({ ...prev, [setting]: value }));
    showWebAlert(
      'Paramètre modifié', 
      `Les ${setting} ont été ${value ? 'activées' : 'désactivées'}.`
    );
  };

  const handleEmergencyTest = () => {
    showWebAlert(
      'Test d\'urgence', 
      'Un signal de test a été envoyé à tous les contacts d\'urgence configurés.',
      () => console.log('Emergency test sent')
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return theme.colors.secondary;
      case 'monitoring': return '#FF9800';
      case 'critical': return theme.colors.error;
      default: return theme.colors.onSurfaceVariant;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return theme.colors.error;
      case 'medium': return '#FF9800';
      default: return theme.colors.secondary;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'health': return 'health-and-safety';
      case 'system': return 'settings';
      case 'battery': return 'battery-alert';
      default: return 'info';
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
            <MaterialIcons name="notifications-active" size={32} color="#FFFFFF" />
            <Text variant="headlineSmall" style={styles.headerTitle}>
              Alertes & Urgences
            </Text>
            <Text variant="bodyMedium" style={styles.headerSubtitle}>
              Gestion des notifications et contacts d\'urgence
            </Text>
          </View>
        </LinearGradient>

        {/* Emergency Button */}
        <View style={styles.content}>
          <Card style={[styles.emergencyCard, { backgroundColor: theme.colors.error }]}>
            <Card.Content>
              <View style={styles.emergencyContent}>
                <MaterialIcons name="emergency" size={32} color="#FFFFFF" />
                <View style={styles.emergencyText}>
                  <Text variant="titleLarge" style={styles.emergencyTitle}>
                    Urgence
                  </Text>
                  <Text variant="bodyMedium" style={styles.emergencyDescription}>
                    Appuyez pour déclencher une alerte d\'urgence
                  </Text>
                </View>
              </View>
              <Button 
                mode="contained" 
                style={styles.emergencyButton}
                buttonColor="#FFFFFF"
                textColor={theme.colors.error}
                onPress={handleEmergencyTest}
              >
                DÉCLENCHER URGENCE
              </Button>
            </Card.Content>
          </Card>
        </View>

        {/* Alert Settings */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Paramètres d\'Alerte
          </Text>
          
          <Card style={[styles.settingsCard, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Card.Content>
              {Object.entries(alertSettings).map(([key, value]) => (
                <View key={key} style={styles.settingItem}>
                  <View style={styles.settingLeft}>
                    <Text variant="titleMedium" style={styles.settingTitle}>
                      {key === 'emergencyCall' && 'Appel d\'urgence automatique'}
                      {key === 'smsNotifications' && 'Notifications SMS'}
                      {key === 'emailNotifications' && 'Notifications Email'}
                      {key === 'caregiverAlerts' && 'Alertes aidants'}
                      {key === 'medicalTeam' && 'Équipe médicale'}
                    </Text>
                    <Text variant="bodySmall" style={[styles.settingDescription, { color: theme.colors.onSurfaceVariant }]}>
                      {key === 'emergencyCall' && 'Appel automatique en cas de crise détectée'}
                      {key === 'smsNotifications' && 'Recevoir les alertes par SMS'}
                      {key === 'emailNotifications' && 'Recevoir les rapports par email'}
                      {key === 'caregiverAlerts' && 'Notifier les aidants en temps réel'}
                      {key === 'medicalTeam' && 'Partager les données avec l\'équipe soignante'}
                    </Text>
                  </View>
                  <Switch
                    value={value}
                    onValueChange={(newValue) => handleSettingChange(key, newValue)}
                  />
                </View>
              ))}
            </Card.Content>
          </Card>
        </View>

        {/* Recent Alerts */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Alertes Récentes
          </Text>
          
          {recentAlerts.map((alert) => (
            <Card key={alert.id} style={[styles.alertCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content>
                <View style={styles.alertHeader}>
                  <MaterialIcons 
                    name={getAlertIcon(alert.type) as any} 
                    size={24} 
                    color={getPriorityColor(alert.priority)} 
                  />
                  <View style={styles.alertInfo}>
                    <Text variant="titleMedium" style={styles.alertTitle}>
                      {alert.title}
                    </Text>
                    <Text variant="bodyMedium" style={[styles.alertDescription, { color: theme.colors.onSurfaceVariant }]}>
                      {alert.description}
                    </Text>
                  </View>
                  <View style={styles.alertMeta}>
                    <Text variant="bodySmall" style={[styles.alertTime, { color: theme.colors.primary }]}>
                      {alert.time}
                    </Text>
                    <Chip 
                      mode="outlined" 
                      style={[styles.statusChip, { borderColor: getStatusColor(alert.status) }]}
                      textStyle={{ color: getStatusColor(alert.status), fontSize: 10 }}
                    >
                      {alert.status}
                    </Chip>
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* Emergency Contacts */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Contacts d\'Urgence
          </Text>
          
          {emergencyContacts.map((contact) => (
            <Card key={contact.id} style={[styles.contactCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content>
                <View style={styles.contactHeader}>
                  <MaterialIcons name="person" size={24} color={theme.colors.primary} />
                  <View style={styles.contactInfo}>
                    <Text variant="titleMedium" style={styles.contactName}>
                      {contact.name}
                    </Text>
                    <Text variant="bodyMedium" style={[styles.contactRole, { color: theme.colors.onSurfaceVariant }]}>
                      {contact.role}
                    </Text>
                    <Text variant="bodySmall" style={[styles.contactPhone, { color: theme.colors.primary }]}>
                      {contact.phone}
                    </Text>
                  </View>
                  <View style={styles.contactActions}>
                    <View style={[styles.statusDot, { backgroundColor: theme.colors.secondary }]} />
                    <Button 
                      mode="outlined" 
                      compact
                      icon="phone"
                      onPress={() => showWebAlert('Appel', `Appel vers ${contact.name}`)}
                    >
                      Appeler
                    </Button>
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))}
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
    marginTop: 8,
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
  emergencyCard: {
    elevation: 4,
  },
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  emergencyText: {
    flex: 1,
  },
  emergencyTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  emergencyDescription: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  emergencyButton: {
    marginTop: 8,
  },
  settingsCard: {
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  settingLeft: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontWeight: '600',
  },
  settingDescription: {
    marginTop: 4,
    fontSize: 12,
  },
  alertCard: {
    marginBottom: 8,
    elevation: 2,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontWeight: '600',
  },
  alertDescription: {
    marginTop: 4,
    fontSize: 13,
  },
  alertMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  alertTime: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusChip: {
    height: 24,
  },
  contactCard: {
    marginBottom: 8,
    elevation: 2,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontWeight: '600',
  },
  contactRole: {
    marginTop: 2,
    fontSize: 13,
  },
  contactPhone: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  contactActions: {
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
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