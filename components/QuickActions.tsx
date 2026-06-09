import React, { useState } from 'react';
import { View, StyleSheet, Platform, Alert, Modal, TextInput, ActivityIndicator } from 'react-native';
import { Card, Text, Button, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';

// ✅ ÉTAPE 1: Importez votre helper API et votre configuration
import { apiRequest, API_CONFIG } from '../constants/api'; // Remplacez par le bon chemin d'accès

type RoleType = 'tuteur' | 'medecin' | null;

export function QuickActions() {
  const theme = useTheme();
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [roleChoice, setRoleChoice] = useState<RoleType>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleOpenInviteModal = () => {
    setInviteModalVisible(true);
  };

  const handleShowHistory = () => {
    Alert.alert('Historique', 'Affichage de l\'historique des données enregistrées.');
  };

  const handleExportData = () => {
    Alert.alert('Export des données', 'Les données biométriques et rapports seront exportés en PDF.');
  };

  // ✅ ÉTAPE 2: La fonction d'envoi a été modifiée pour utiliser votre helper
  const handleSendInvite = async () => {
    if (!email.includes("@")) {
      Alert.alert("Erreur", "Veuillez entrer un email valide");
      return;
    }

    setLoading(true);

    try {
      const token = await SecureStore.getItemAsync('userToken');
      if (!token) {
        Alert.alert("Erreur", "Utilisateur non connecté");
        setLoading(false);
        return;
      }

      const userDataString = await SecureStore.getItemAsync('userData');
      const userData = userDataString ? JSON.parse(userDataString) : null;
      const id_users = userData?.user?.id_users || userData?.id_users;

      if (!id_users) {
        Alert.alert("Erreur", "Impossible de trouver l'identifiant de l'utilisateur.");
        setLoading(false);
        return;
      }

      console.log('📤 Envoi invitation à:', email, 'role:', roleChoice, 'pour user ID:', id_users);

      // Utilisation de votre fonction centralisée `apiRequest`
      const response = await apiRequest(API_CONFIG.ENDPOINTS.INVITE, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          role: roleChoice,
          email: email.toLowerCase(),
          id_users: id_users
        })
      });

      const data = await response.json();
      console.log('Réponse API:', data);

      // Si on arrive ici, la requête a réussi (car `apiRequest` lève une erreur en cas d'échec)
      Alert.alert("Succès", data.message || `Invitation envoyée à ${email}`);
      setEmail("");
      setRoleChoice(null);
      setInviteModalVisible(false);

    } catch (error: any) {
      console.error('Erreur détaillée:', error);
      // L'erreur est déjà bien formatée par votre fonction `apiRequest`
      Alert.alert("Erreur", error.message);
    } finally {
      setLoading(false);
    }
  };

  const actions = [
    {
      title: 'Ajouter un tuteur/médecin',
      icon: 'group-add' as const,
      color: theme.colors.primary,
      onPress: handleOpenInviteModal,
    },
    {
      title: 'Historique',
      icon: 'history' as const,
      color: theme.colors.primary,
      onPress: handleShowHistory,
    },
    {
      title: 'Exporter',
      icon: 'file-download' as const,
      color: theme.colors.primary,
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
          <Card key={index} style={[styles.actionCard, { backgroundColor: '#E8F5E9' }]}>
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

      <Modal visible={inviteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            {!roleChoice ? (
              <>
                <MaterialIcons name="person-add" size={48} color={theme.colors.primary} style={{ marginBottom: 16 }} />
                <Text style={[styles.modalTitle, { color: theme.colors.primary }]}>Inviter un membre</Text>
                <Text style={styles.modalSubtitle}>Qui souhaitez-vous ajouter à votre cercle de confiance ?</Text>
                
                <Button 
                  mode="contained" 
                  style={styles.modalButton}
                  onPress={() => setRoleChoice("tuteur")}
                  icon="account-group" 
                >
                  Ajouter un Tuteur
                </Button>
                <Button 
                  mode="contained" 
                  style={styles.modalButton}
                  onPress={() => setRoleChoice("medecin")}
                  icon="doctor"
                >
                  Ajouter un Médecin
                </Button>
                <Button 
                  mode="text" 
                  style={styles.modalButton}
                  onPress={() => setInviteModalVisible(false)}
                  textColor={theme.colors.onSurfaceVariant}
                >
                  Annuler
                </Button>
              </>
            ) : (
              <>
                <MaterialIcons name={roleChoice === 'tuteur' ? 'people' : 'local-hospital'} size={48} color={theme.colors.primary} style={{ marginBottom: 16 }} />
                <Text style={[styles.modalTitle, { color: theme.colors.primary }]}>
                  {roleChoice === "tuteur" ? "Invitation Tuteur" : "Invitation Médecin"}
                </Text>
                
                <TextInput
                  placeholder="Email de la personne à inviter"
                  value={email}
                  onChangeText={setEmail}
                  style={[styles.input, { borderColor: theme.colors.outline, color: theme.colors.onSurface }]}
                  placeholderTextColor={theme.colors.onSurfaceVariant}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                
                {loading ? (
                  <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 20 }} />
                ) : (
                  <>
                    <Button 
                      mode="contained" 
                      style={styles.modalButton}
                      onPress={handleSendInvite}
                      disabled={!email}
                      icon="send"
                    >
                      Envoyer l'invitation
                    </Button>
                    <Button 
                      mode="text" 
                      style={styles.modalButton}
                      onPress={() => {
                        setRoleChoice(null);
                        setEmail("");
                      }}
                      textColor={theme.colors.onSurfaceVariant}
                    >
                      Retour
                    </Button>
                  </>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { marginBottom: 12, fontWeight: '600' },
  actionsGrid: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  actionCard: { flex: 1, minWidth: 120, elevation: 2, marginBottom: 12 },
  actionContent: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  actionTitle: { textAlign: 'center', fontWeight: '500' },
  actionButton: { marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { padding: 24, borderRadius: 16, width: '100%', maxWidth: 320, alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  modalSubtitle: { fontSize: 14, textAlign: 'center', marginBottom: 24, color: '#666' },
  modalButton: { marginVertical: 6, width: '100%', paddingVertical: 4 },
  input: { borderWidth: 1, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 15, borderRadius: 8, fontSize: 16, width: '100%' },
});