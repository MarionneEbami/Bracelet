import React, { useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Modal,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useMedical } from '../../hooks/useMedical';
import { Patient } from '../../types/medical';

const Colors = {
  medical: {
    primary: '#2196F3',
    secondary: '#1976D2',
    accent: '#03DAC6',
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
  },
  background: '#F5F7FA',
  card: '#FFFFFF',
  text: {
    primary: '#212121',
    secondary: '#757575',
    light: '#FFFFFF',
  },
  status: {
    actif: '#4CAF50',
    pause: '#FF9800',
    termine: '#9E9E9E',
  },
  niveau: {
    leger: '#4CAF50',
    modere: '#FF9800',
    severe: '#F44336',
  },
};

export default function MedecinDashboard() {
  const {
    patients,
    selectedPatient,
    biometricData,
    aiAnalysis,
    generatedReport,
    loading,
    loadingPatients,
    loadingReport,
    error,
    selectPatient,
    generateReport,
    clearSelection,
    clearReport,
    refreshPatients,
  } = useMedical();

  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // État pour le formulaire de rapport médical
  const [reportForm, setReportForm] = useState({
    observations: '',
    diagnostic: '',
    evolution: '',
    recommandations: '',
    prescription: '',
    prochainRendezVous: '',
    notes: ''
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

  const handlePatientPress = async (patientId: string) => {
    await selectPatient(patientId);
    setShowPatientDetails(true);
  };

  const handleOpenReportForm = () => {
    // Réinitialiser le formulaire
    setReportForm({
      observations: '',
      diagnostic: '',
      evolution: '',
      recommandations: '',
      prescription: '',
      prochainRendezVous: '',
      notes: ''
    });
    setShowReportForm(true);
  };

  const handleSaveReport = async () => {
    // Validation des champs obligatoires
    if (!reportForm.observations.trim() || !reportForm.diagnostic.trim()) {
      showWebAlert('Erreur', 'Les champs "Observations cliniques" et "Diagnostic/Évolution" sont obligatoires.');
      return;
    }

    try {
      // Simuler la sauvegarde du rapport personnalisé
      const customReport = {
        id: `custom_report_${selectedPatient?.id}_${Date.now()}`,
        patientId: selectedPatient?.id || '',
        dateGeneration: new Date().toISOString().split('T')[0],
        periode: {
          debut: '2025-01-01',
          fin: new Date().toISOString().split('T')[0]
        },
        observations: reportForm.observations,
        diagnostic: reportForm.diagnostic,
        evolution: reportForm.evolution,
        recommandations: reportForm.recommandations,
        prescription: reportForm.prescription,
        prochaineSuivi: reportForm.prochainRendezVous,
        notes: reportForm.notes,
        medecin: 'Dr. Jean Dubois'
      };

      // Simuler un délai de sauvegarde
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setShowReportForm(false);
      setShowReportModal(true);
      
      // Stockage temporaire du rapport personnalisé
      (window as any).customReport = customReport;
      
      showWebAlert('Succès', 'Rapport médical rédigé avec succès !');
    } catch (error) {
      showWebAlert('Erreur', 'Erreur lors de la sauvegarde du rapport');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshPatients();
    setRefreshing(false);
  };

  const getNiveauColor = (niveau: string) => {
    switch (niveau) {
      case 'Léger': return Colors.niveau.leger;
      case 'Modéré': return Colors.niveau.modere;
      case 'Sévère': return Colors.niveau.severe;
      default: return Colors.text.secondary;
    }
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'Actif': return Colors.status.actif;
      case 'Pause': return Colors.status.pause;
      case 'Terminé': return Colors.status.termine;
      default: return Colors.text.secondary;
    }
  };

  const renderPatientCard = ({ item }: { item: Patient }) => (
    <TouchableOpacity
      style={styles.patientCard}
      onPress={() => handlePatientPress(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.patientHeader}>
        <View style={styles.patientInfo}>
          <Text style={styles.patientName}>{item.prenom} {item.nom}</Text>
          <Text style={styles.patientAge}>{item.age} ans • {item.sexe}</Text>
          <Text style={styles.patientDiagnostic}>{item.diagnostic}</Text>
        </View>
        <View style={styles.patientStatus}>
          <View style={[styles.statutBadge, { backgroundColor: getStatutColor(item.statutSuivi) }]}>
            <Text style={styles.statutText}>{item.statutSuivi}</Text>
          </View>
          <View style={[styles.niveauBadge, { backgroundColor: getNiveauColor(item.niveauAutisme) }]}>
            <Text style={styles.niveauText}>{item.niveauAutisme}</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.patientFooter}>
        <View style={styles.lastMeasure}>
          <Ionicons name="calendar-outline" size={14} color={Colors.text.secondary} />
          <Text style={styles.lastMeasureText}>
            Dernière mesure: {new Date(item.derniereMesure).toLocaleDateString('fr-FR')}
          </Text>
        </View>
        <MaterialIcons name="chevron-right" size={24} color={Colors.medical.primary} />
      </View>
    </TouchableOpacity>
  );

  const renderBiometricCard = (title: string, value: string | number, unit: string, icon: string, color: string) => (
    <View style={[styles.biometricCard, { borderLeftColor: color }]}>
      <View style={styles.biometricHeader}>
        <MaterialIcons name={icon as any} size={20} color={color} />
        <Text style={styles.biometricTitle}>{title}</Text>
      </View>
      <Text style={styles.biometricValue}>{value} <Text style={styles.biometricUnit}>{unit}</Text></Text>
    </View>
  );

  if (loadingPatients) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.medical.primary} />
        <Text style={styles.loadingText}>Chargement des patients...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <MaterialIcons name="error-outline" size={48} color={Colors.medical.error} />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refreshPatients}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <LinearGradient colors={[Colors.medical.primary, Colors.medical.secondary]} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Dashboard Médecin</Text>
            <Text style={styles.headerSubtitle}>{patients.length} patients suivis</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
            <MaterialIcons name="refresh" size={24} color={Colors.text.light} />
          </TouchableOpacity>
        </View>

        {/* Liste des patients */}
        <FlatList
          data={patients}
          renderItem={renderPatientCard}
          keyExtractor={(item) => item.id}
          style={styles.patientsList}
          contentContainerStyle={styles.patientsListContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          showsVerticalScrollIndicator={false}
        />

        {/* Modal détails patient */}
        <Modal
          visible={showPatientDetails}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => {
            setShowPatientDetails(false);
            clearSelection();
          }}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => {
                  setShowPatientDetails(false);
                  clearSelection();
                }}
              >
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {selectedPatient?.prenom} {selectedPatient?.nom}
              </Text>
              <View style={{ width: 24 }} />
            </View>

            {loading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={Colors.medical.primary} />
                <Text style={styles.loadingText}>Chargement des données...</Text>
              </View>
            ) : (
              <ScrollView style={styles.patientDetailsContainer}>
                {/* Bouton Rédiger Rapport Médical */}
                <TouchableOpacity
                  style={styles.generateReportButton}
                  onPress={handleOpenReportForm}
                >
                  <LinearGradient
                    colors={[Colors.medical.primary, Colors.medical.secondary]}
                    style={styles.reportButtonGradient}
                  >
                    <View style={styles.reportButtonContent}>
                      <MaterialIcons name="edit" size={24} color={Colors.text.light} />
                      <Text style={styles.reportButtonText}>Rédiger Rapport Médical</Text>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Informations patient */}
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Informations Patient</Text>
                  <View style={styles.infoGrid}>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Âge</Text>
                      <Text style={styles.infoValue}>{selectedPatient?.age} ans</Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Diagnostic</Text>
                      <Text style={styles.infoValue}>{selectedPatient?.diagnostic}</Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Niveau</Text>
                      <Text style={[styles.infoValue, { color: getNiveauColor(selectedPatient?.niveauAutisme || '') }]}>
                        {selectedPatient?.niveauAutisme}
                      </Text>
                    </View>
                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>Contact Parent</Text>
                      <Text style={styles.infoValue}>{selectedPatient?.parentContact.nom}</Text>
                      <Text style={styles.infoSubValue}>{selectedPatient?.parentContact.email}</Text>
                    </View>
                  </View>
                </View>

                {/* Données biométriques */}
                {biometricData && (
                  <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Données Biométriques</Text>
                    <View style={styles.biometricGrid}>
                      {renderBiometricCard(
                        'Fréquence Cardiaque',
                        biometricData.frequenceCardiaque.moyenne,
                        'bpm',
                        'favorite',
                        Colors.medical.error
                      )}
                      {renderBiometricCard(
                        'Activité Physique',
                        biometricData.activite.pas.toLocaleString(),
                        'pas',
                        'directions-walk',
                        Colors.medical.accent
                      )}
                      {renderBiometricCard(
                        'Sommeil',
                        biometricData.activite.sommeil,
                        'heures',
                        'bedtime',
                        Colors.medical.primary
                      )}
                      {renderBiometricCard(
                        'Crises du Jour',
                        biometricData.comportement.crisesDuJour,
                        '',
                        'warning',
                        Colors.medical.warning
                      )}
                      {renderBiometricCard(
                        'Interaction Sociale',
                        `${biometricData.comportement.interactionSociale}/10`,
                        '',
                        'people',
                        Colors.medical.success
                      )}
                      {renderBiometricCard(
                        'Concentration',
                        `${biometricData.comportement.concentrationScore}/10`,
                        '',
                        'psychology',
                        Colors.medical.secondary
                      )}
                    </View>
                  </View>
                )}

                {/* Analyse IA */}
                {aiAnalysis && (
                  <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Analyse IA</Text>
                    
                    <View style={styles.analysisCard}>
                      <Text style={styles.analysisTitle}>Résumé</Text>
                      <Text style={styles.analysisText}>{aiAnalysis.resume}</Text>
                    </View>

                    <View style={styles.analysisCard}>
                      <Text style={styles.analysisTitle}>Recommandations</Text>
                      {aiAnalysis.recommandations.map((rec, index) => (
                        <View key={index} style={styles.recommendationItem}>
                          <MaterialIcons name="check-circle" size={16} color={Colors.medical.success} />
                          <Text style={styles.recommendationText}>{rec}</Text>
                        </View>
                      ))}
                    </View>

                    {aiAnalysis.alertes.length > 0 && (
                      <View style={styles.analysisCard}>
                        <Text style={styles.analysisTitle}>Alertes</Text>
                        {aiAnalysis.alertes.map((alerte, index) => (
                          <View key={index} style={[styles.alerteItem, { backgroundColor: `${alerte.niveau === 'urgent' ? Colors.medical.error : Colors.medical.warning}20` }]}>
                            <MaterialIcons 
                              name={alerte.niveau === 'urgent' ? 'error' : 'info'} 
                              size={16} 
                              color={alerte.niveau === 'urgent' ? Colors.medical.error : Colors.medical.warning} 
                            />
                            <Text style={styles.alerteText}>{alerte.message}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    <View style={styles.analysisCard}>
                      <Text style={styles.analysisTitle}>Évolution</Text>
                      <View style={styles.evolutionItem}>
                        <MaterialIcons 
                          name={
                            aiAnalysis.tendances.evolution === 'amelioration' ? 'trending-up' :
                            aiAnalysis.tendances.evolution === 'deterioration' ? 'trending-down' : 'trending-flat'
                          } 
                          size={20} 
                          color={
                            aiAnalysis.tendances.evolution === 'amelioration' ? Colors.medical.success :
                            aiAnalysis.tendances.evolution === 'deterioration' ? Colors.medical.error : Colors.medical.warning
                          } 
                        />
                        <Text style={styles.evolutionText}>
                          {aiAnalysis.tendances.evolution === 'amelioration' ? 'Amélioration' :
                           aiAnalysis.tendances.evolution === 'deterioration' ? 'Détérioration' : 'Stable'}
                        </Text>
                      </View>
                      <Text style={styles.tendanceText}>Semaine: {aiAnalysis.tendances.semaine}</Text>
                      <Text style={styles.tendanceText}>Mois: {aiAnalysis.tendances.mois}</Text>
                    </View>
                  </View>
                )}
              </ScrollView>
            )}
          </SafeAreaView>
        </Modal>

        {/* Modal formulaire de rapport médical */}
        <Modal
          visible={showReportForm}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowReportForm(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowReportForm(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Rédiger Rapport Médical</Text>
              <TouchableOpacity onPress={handleSaveReport}>
                <Text style={styles.saveButton}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formContainer}>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Observations cliniques *</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Décrivez vos observations cliniques..."
                  value={reportForm.observations}
                  onChangeText={(text) => setReportForm({...reportForm, observations: text})}
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Diagnostic/Évolution *</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Diagnostic actuel et évolution..."
                  value={reportForm.diagnostic}
                  onChangeText={(text) => setReportForm({...reportForm, diagnostic: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Évolution depuis dernière visite</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Changements observés..."
                  value={reportForm.evolution}
                  onChangeText={(text) => setReportForm({...reportForm, evolution: text})}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Recommandations</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Recommandations pour le patient et la famille..."
                  value={reportForm.recommandations}
                  onChangeText={(text) => setReportForm({...reportForm, recommandations: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Prescription/Traitement</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Prescriptions médicamenteuses ou thérapeutiques..."
                  value={reportForm.prescription}
                  onChangeText={(text) => setReportForm({...reportForm, prescription: text})}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Prochain rendez-vous</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Date et motif du prochain rendez-vous..."
                  value={reportForm.prochainRendezVous}
                  onChangeText={(text) => setReportForm({...reportForm, prochainRendezVous: text})}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Notes complémentaires</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Autres observations ou notes..."
                  value={reportForm.notes}
                  onChangeText={(text) => setReportForm({...reportForm, notes: text})}
                  multiline
                  numberOfLines={2}
                />
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>

        {/* Modal rapport médical final */}
        <Modal
          visible={showReportModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowReportModal(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowReportModal(false)}>
                <Ionicons name="close" size={24} color={Colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Rapport Médical</Text>
              <TouchableOpacity onPress={() => showWebAlert('Rapport', 'Rapport envoyé aux parents !')}>
                <MaterialIcons name="send" size={24} color={Colors.medical.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.reportContainer}>
              {(window as any).customReport && (
                <>
                  <View style={styles.reportHeader}>
                    <Text style={styles.reportTitle}>Rapport Médical</Text>
                    <Text style={styles.reportDate}>
                      Généré le {new Date((window as any).customReport.dateGeneration).toLocaleDateString('fr-FR')}
                    </Text>
                    <Text style={styles.reportPatient}>
                      Patient: {selectedPatient?.prenom} {selectedPatient?.nom}
                    </Text>
                  </View>

                  <View style={styles.reportSection}>
                    <Text style={styles.reportSectionTitle}>Observations Cliniques</Text>
                    <Text style={styles.reportText}>{(window as any).customReport.observations}</Text>
                  </View>

                  <View style={styles.reportSection}>
                    <Text style={styles.reportSectionTitle}>Diagnostic/Évolution</Text>
                    <Text style={styles.reportText}>{(window as any).customReport.diagnostic}</Text>
                  </View>

                  {(window as any).customReport.evolution && (
                    <View style={styles.reportSection}>
                      <Text style={styles.reportSectionTitle}>Évolution</Text>
                      <Text style={styles.reportText}>{(window as any).customReport.evolution}</Text>
                    </View>
                  )}

                  {(window as any).customReport.recommandations && (
                    <View style={styles.reportSection}>
                      <Text style={styles.reportSectionTitle}>Recommandations</Text>
                      <Text style={styles.reportText}>{(window as any).customReport.recommandations}</Text>
                    </View>
                  )}

                  {(window as any).customReport.prescription && (
                    <View style={styles.reportSection}>
                      <Text style={styles.reportSectionTitle}>Prescription/Traitement</Text>
                      <Text style={styles.reportText}>{(window as any).customReport.prescription}</Text>
                    </View>
                  )}

                  {(window as any).customReport.prochaineSuivi && (
                    <View style={styles.reportSection}>
                      <Text style={styles.reportSectionTitle}>Prochain Suivi</Text>
                      <Text style={styles.reportText}>{(window as any).customReport.prochaineSuivi}</Text>
                    </View>
                  )}

                  {(window as any).customReport.notes && (
                    <View style={styles.reportSection}>
                      <Text style={styles.reportSectionTitle}>Notes Complémentaires</Text>
                      <Text style={styles.reportText}>{(window as any).customReport.notes}</Text>
                    </View>
                  )}

                  <View style={styles.reportFooter}>
                    <Text style={styles.doctorSignature}>Dr. {(window as any).customReport.medecin}</Text>
                    <Text style={styles.signatureDate}>
                      {new Date().toLocaleDateString('fr-FR')}
                    </Text>
                  </View>
                </>
              )}
            </ScrollView>
          </SafeAreaView>
        </Modal>

        {/* Web Alert Modal */}
        {Platform.OS === 'web' && (
          <Modal visible={alertConfig.visible} transparent animationType="fade">
            <View style={styles.alertOverlay}>
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>{alertConfig.title}</Text>
                <Text style={styles.alertMessage}>{alertConfig.message}</Text>
                <TouchableOpacity 
                  style={styles.alertButton}
                  onPress={() => {
                    alertConfig.onOk?.();
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                  }}
                >
                  <Text style={styles.alertButtonText}>OK</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.light,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.text.secondary,
  },
  errorText: {
    fontSize: 16,
    color: Colors.medical.error,
    textAlign: 'center',
    marginTop: 12,
    marginHorizontal: 20,
  },
  retryButton: {
    backgroundColor: Colors.medical.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: Colors.text.light,
    fontSize: 16,
    fontWeight: '600',
  },
  patientsList: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  patientsListContent: {
    padding: 20,
  },
  patientCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  patientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  patientAge: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  patientDiagnostic: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  patientStatus: {
    alignItems: 'flex-end',
  },
  statutBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statutText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.text.light,
  },
  niveauBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  niveauText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.text.light,
  },
  patientFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  lastMeasure: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastMeasureText: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginLeft: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  saveButton: {
    color: Colors.medical.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  patientDetailsContainer: {
    flex: 1,
    padding: 20,
  },
  generateReportButton: {
    marginBottom: 24,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reportButtonGradient: {
    padding: 16,
    borderRadius: 12,
  },
  reportButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportButtonText: {
    color: Colors.text.light,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 16,
  },
  infoGrid: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
  },
  infoItem: {
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: Colors.text.primary,
    fontWeight: '500',
  },
  infoSubValue: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  biometricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  biometricCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  biometricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  biometricTitle: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginLeft: 6,
    fontWeight: '500',
  },
  biometricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  biometricUnit: {
    fontSize: 12,
    color: Colors.text.secondary,
    fontWeight: 'normal',
  },
  analysisCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  analysisText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  alerteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  alerteText: {
    fontSize: 14,
    color: Colors.text.primary,
    marginLeft: 8,
    flex: 1,
  },
  evolutionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  evolutionText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  tendanceText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  formContainer: {
    flex: 1,
    padding: 20,
  },
  formSection: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: Colors.card,
    color: Colors.text.primary,
  },
  formTextArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  reportContainer: {
    flex: 1,
    padding: 20,
  },
  reportHeader: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.medical.primary,
    paddingBottom: 16,
    marginBottom: 24,
  },
  reportTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  reportDate: {
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: 4,
  },
  reportPatient: {
    fontSize: 16,
    color: Colors.text.primary,
    textAlign: 'center',
    fontWeight: '600',
  },
  reportSection: {
    marginBottom: 24,
  },
  reportSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.medical.primary,
    marginBottom: 12,
  },
  reportText: {
    fontSize: 14,
    color: Colors.text.primary,
    lineHeight: 20,
  },
  reportFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 24,
    alignItems: 'center',
    marginTop: 24,
  },
  doctorSignature: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  signatureDate: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    minWidth: 280,
    maxWidth: '80%',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  alertMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  alertButton: {
    backgroundColor: Colors.medical.primary,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  alertButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});