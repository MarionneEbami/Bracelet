import React, { useState, useEffect } from 'react';
import { Platform, Alert, Modal, TouchableOpacity } from 'react-native';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Text, Button, Avatar, Chip, Divider, PaperProvider, DefaultTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { AuthService } from '../../services/authService';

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

export default function ProfileScreen() {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState({
    name: 'Patient NeuroWatch',
    age: '5 ans',
    email: 'parent@email.com',
    registrationDate: new Date().toLocaleDateString('fr-FR'),
    braceletCode: 'NW-2024-001',
  });
  
  const [gpsData, setGpsData] = useState({
    latitude: 48.8566,
    longitude: 2.3522,
    address: '12 Rue de la Paix, 75001 Paris',
    lastUpdate: 'Il y a 2 minutes',
    zone: 'Zone sécurisée - Domicile'
  });
  
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      // --- CORRECTION APPLIQUÉE ICI ---
      // On appelle la méthode statique directement sur la classe
      const userData = await AuthService.getUserData(); 
      
      if (userData) {
        setUserProfile({
          name: `${userData.prenom} ${userData.nom}`,
          age: `${userData.age} ans`,
          email: userData.email,
          registrationDate: new Date().toLocaleDateString('fr-FR'),
          braceletCode: userData.bracelet_code,
        });
      }
    } catch (error) {
      console.log('Erreur chargement profil:', error);
    }
  };

  const showWebAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  const handleLogout = () => {
    showWebAlert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      async () => {
        try {
          // --- CORRECTION APPLIQUÉE ICI ---
          // On appelle la méthode statique directement sur la classe
          await AuthService.logout(); 
          router.replace('/connexion');
        } catch (error) {
          console.error('Erreur déconnexion:', error);
        }
      }
    );
  };

  const handleEmergencyCall = () => {
    showWebAlert(
      'Appel d\'urgence',
      'Voulez-vous déclencher l\'appel d\'urgence ? Les services d\'urgence et tous vos contacts seront automatiquement alertés.',
      () => {
        showWebAlert('Urgence déclenchée', 'Appel d\'urgence en cours... Les secours ont été contactés.');
      }
    );
  };

  const deviceInfo = {
    model: 'NeuroWatch Pro',
    serialNumber: userProfile.braceletCode,
    firmware: '1.2.0',
    batteryLevel: 85,
    lastSync: 'Il y a 2 minutes',
    totalDays: 12,
  };

  const settingsItems = [
    {
      title: 'Appel d\'urgence',
      description: 'Déclencher un appel d\'urgence immédiat',
      icon: 'emergency' as const,
      color: '#D32F2F',
      action: handleEmergencyCall,
    },
    {
      title: 'Notifications',
      description: 'Gérer les alertes et notifications',
      icon: 'notifications' as const,
      color: theme.colors.primary,
      action: () => showWebAlert('Notifications', 'Configuration des notifications'),
    },
    {
      title: 'Données de Santé',
      description: 'Voir l\'historique des données',
      icon: 'analytics' as const,
      color: theme.colors.secondary,
      action: () => showWebAlert('Données', 'Accès aux données de santé'),
    },
    {
      title: 'Confidentialité',
      description: 'Paramètres de confidentialité',
      icon: 'security' as const,
      color: theme.colors.tertiary,
      action: () => showWebAlert('Confidentialité', 'Gestion de la confidentialité'),
    },
  ];

  return (
    <PaperProvider theme={theme}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.surface }]} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.secondary]}
            style={styles.header}
          >
            <View style={styles.headerContent}>
              <Avatar.Text 
                size={80} 
                label={userProfile.name.split(' ').map(n => n[0]).join('')}
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                labelStyle={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' }}
              />
              <Text variant="headlineSmall" style={styles.headerTitle}>
                {userProfile.name}
              </Text>
              <Text variant="bodyMedium" style={styles.headerSubtitle}>
                Surveillance NeuroWatch Active
              </Text>
            </View>
          </LinearGradient>

          {/* User Information */}
          <View style={styles.content}>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Informations du Profil
            </Text>
            
            <Card style={[styles.infoCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content>
                <View style={styles.infoGrid}>
                  <View style={styles.infoItem}>
                    <MaterialIcons name="person" size={20} color={theme.colors.primary} />
                    <View style={styles.infoText}>
                      <Text variant="bodySmall" style={styles.infoLabel}>
                        Âge de l'enfant
                      </Text>
                      <Text variant="titleMedium" style={styles.infoValue}>
                        {userProfile.age}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.infoItem}>
                    <MaterialIcons name="email" size={20} color={theme.colors.primary} />
                    <View style={styles.infoText}>
                      <Text variant="bodySmall" style={styles.infoLabel}>
                        Email du parent
                      </Text>
                      <Text variant="titleMedium" style={styles.infoValue}>
                        {userProfile.email}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.infoItem}>
                    <MaterialIcons name="watch" size={20} color={theme.colors.primary} />
                    <View style={styles.infoText}>
                      <Text variant="bodySmall" style={styles.infoLabel}>
                        Code Bracelet
                      </Text>
                      <Text variant="titleMedium" style={styles.infoValue}>
                        {userProfile.braceletCode}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.infoItem}>
                    <MaterialIcons name="calendar-today" size={20} color={theme.colors.primary} />
                    <View style={styles.infoText}>
                      <Text variant="bodySmall" style={styles.infoLabel}>
                        Inscription
                      </Text>
                      <Text variant="titleMedium" style={styles.infoValue}>
                        {userProfile.registrationDate}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </View>

          {/* Position GPS */}
          <View style={styles.content}>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Position GPS de l'enfant
            </Text>
            
            <Card style={[styles.gpsCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content>
                <View style={styles.gpsHeader}>
                  <MaterialIcons name="location-on" size={32} color={theme.colors.primary} />
                  <View style={styles.gpsInfo}>
                    <Text variant="titleMedium" style={styles.gpsZone}>
                      {gpsData.zone}
                    </Text>
                    <Text variant="bodyMedium" style={styles.gpsAddress}>
                      {gpsData.address}
                    </Text>
                  </View>
                  <Chip style={[styles.statusChip, { backgroundColor: theme.colors.success }]}>
                    <MaterialIcons name="check-circle" size={16} color="#FFFFFF" />
                    <Text style={styles.statusText}> Sécurisé</Text>
                  </Chip>
                </View>
                
                <Divider style={styles.divider} />
                
                <View style={styles.gpsDetails}>
                  <View style={styles.coordItem}>
                    <Text variant="bodySmall" style={styles.coordLabel}>
                      Latitude
                    </Text>
                    <Text variant="titleSmall" style={styles.coordValue}>
                      {gpsData.latitude.toFixed(4)}°
                    </Text>
                  </View>
                  
                  <View style={styles.coordItem}>
                    <Text variant="bodySmall" style={styles.coordLabel}>
                      Longitude
                    </Text>
                    <Text variant="titleSmall" style={styles.coordValue}>
                      {gpsData.longitude.toFixed(4)}°
                    </Text>
                  </View>
                  
                  <View style={styles.coordItem}>
                    <Text variant="bodySmall" style={styles.coordLabel}>
                      Dernière MAJ
                    </Text>
                    <Text variant="titleSmall" style={styles.coordValue}>
                      {gpsData.lastUpdate}
                    </Text>
                  </View>
                </View>

                <Button 
                  mode="contained" 
                  style={[styles.mapButton, { backgroundColor: theme.colors.primary }]}
                  onPress={() => showWebAlert('Carte', 'Ouverture de la carte avec la position en temps réel...')}
                  icon="map"
                >
                  Voir sur la carte
                </Button>
              </Card.Content>
            </Card>
          </View>

          {/* Device Status */}
          <View style={styles.content}>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              État du Bracelet
            </Text>
            
            <Card style={[styles.deviceCard, { backgroundColor: '#C8E6C9' }]}>
              <Card.Content>
                <View style={styles.deviceHeader}>
                  <MaterialIcons name="watch" size={32} color={theme.colors.primary} />
                  <View style={styles.deviceInfo}>
                    <Text variant="titleMedium" style={styles.deviceName}>
                      {deviceInfo.model}
                    </Text>
                    <Text variant="bodyMedium" style={styles.deviceSerial}>
                      {deviceInfo.serialNumber}
                    </Text>
                  </View>
                  <Chip style={[styles.batteryChip, { backgroundColor: theme.colors.success }]}>
                    <MaterialIcons name="battery-full" size={16} color="#FFFFFF" />
                    <Text style={styles.batteryText}> {deviceInfo.batteryLevel}%</Text>
                  </Chip>
                </View>
                
                <Divider style={styles.divider} />
                
                <View style={styles.deviceStats}>
                  <View style={styles.statItem}>
                    <Text variant="bodySmall" style={styles.statLabel}>
                      Version
                    </Text>
                    <Text variant="titleSmall" style={styles.statValue}>
                      v{deviceInfo.firmware}
                    </Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="bodySmall" style={styles.statLabel}>
                      Dernière Sync
                    </Text>
                    <Text variant="titleSmall" style={styles.statValue}>
                      {deviceInfo.lastSync}
                    </Text>
                  </View>
                  
                  <View style={styles.statItem}>
                    <Text variant="bodySmall" style={styles.statLabel}>
                      Jours d'Usage
                    </Text>
                    <Text variant="titleSmall" style={styles.statValue}>
                      {deviceInfo.totalDays}
                    </Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </View>

          {/* Settings */}
          <View style={styles.content}>
            <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Paramètres
            </Text>
            
            {settingsItems.map((setting, index) => (
              <Card key={index} style={[styles.settingCard, { backgroundColor: '#C8E6C9' }]}>
                <Card.Content>
                  <TouchableOpacity style={styles.settingContent} onPress={setting.action}>
                    <MaterialIcons name={setting.icon} size={24} color={setting.color} />
                    <View style={styles.settingText}>
                      <Text variant="titleMedium" style={styles.settingTitle}>
                        {setting.title}
                      </Text>
                      <Text variant="bodyMedium" style={styles.settingDescription}>
                        {setting.description}
                      </Text>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color={theme.colors.onSurfaceVariant} />
                  </TouchableOpacity>
                </Card.Content>
              </Card>
            ))}
          </View>

          {/* Logout Button */}
          <View style={styles.content}>
            <Card style={[styles.logoutCard, { backgroundColor: '#FFCDD2' }]}>
              <Card.Content>
                <Button 
                  mode="contained" 
                  icon="logout"
                  style={[styles.logoutButton, { backgroundColor: '#D32F2F' }]}
                  onPress={handleLogout}
                >
                  Se Déconnecter
                </Button>
              </Card.Content>
            </Card>
          </View>

          {/* App Info */}
          <View style={styles.content}>
            <Card style={[styles.appInfoCard, { backgroundColor: theme.colors.tertiary }]}>
              <Card.Content>
                <View style={styles.appInfoContent}>
                  <MaterialIcons name="psychology" size={32} color="#FFFFFF" />
                  <View style={styles.appInfoText}>
                    <Text variant="titleMedium" style={styles.appInfoTitle}>
                      NeuroWatch v1.0.0
                    </Text>
                    <Text variant="bodyMedium" style={styles.appInfoDescription}>
                      Surveillance intelligente et prédictive des crises d'épilepsie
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
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, { backgroundColor: '#D32F2F' }]}
                    onPress={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
                  >
                    <Text style={styles.modalButtonText}>Annuler</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, { backgroundColor: theme.colors.primary }]}
                    onPress={() => {
                      alertConfig.onOk?.();
                      setAlertConfig(prev => ({ ...prev, visible: false }));
                    }}
                  >
                    <Text style={styles.modalButtonText}>Confirmer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </PaperProvider>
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
    marginTop: 16,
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
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 2,
    opacity: 0.7,
  },
  infoValue: {
    fontWeight: '600',
  },
  gpsCard: {
    elevation: 2,
  },
  gpsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  gpsInfo: {
    flex: 1,
  },
  gpsZone: {
    fontWeight: '600',
  },
  gpsAddress: {
    marginTop: 2,
    fontSize: 13,
    opacity: 0.7,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  divider: {
    marginVertical: 16,
  },
  gpsDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  coordItem: {
    alignItems: 'center',
  },
  coordLabel: {
    fontSize: 12,
    marginBottom: 4,
    opacity: 0.7,
  },
  coordValue: {
    fontWeight: '600',
  },
  mapButton: {
    marginTop: 8,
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
    opacity: 0.7,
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
    opacity: 0.7,
  },
  statValue: {
    fontWeight: '600',
  },
  settingCard: {
    marginBottom: 8,
    elevation: 2,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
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
    opacity: 0.7,
  },
  logoutCard: {
    elevation: 2,
  },
  logoutButton: {
    paddingVertical: 4,
  },
  appInfoCard: {
    elevation: 4,
    marginBottom: 32,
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
    maxWidth: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});