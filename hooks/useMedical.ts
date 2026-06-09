import { useState, useEffect } from 'react';
import { Patient, BiometricData, AIAnalysis, MedicalReport } from '../types/medical';
import { MedicalService } from '../services/medicalService';

export function useMedical() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [biometricData, setBiometricData] = useState<BiometricData | null>(null);
  const [aiAnalysis, setAIAnalysis] = useState<AIAnalysis | null>(null);
  const [generatedReport, setGeneratedReport] = useState<MedicalReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger la liste des patients
  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoadingPatients(true);
      setError(null);
      const patientsData = await MedicalService.getPatients();
      setPatients(patientsData);
    } catch (err) {
      setError('Erreur lors du chargement des patients');
      console.error('Error loading patients:', err);
    } finally {
      setLoadingPatients(false);
    }
  };

  const selectPatient = async (patientId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Charger les données du patient en parallèle
      const [patient, biometric, analysis] = await Promise.all([
        MedicalService.getPatientById(patientId),
        MedicalService.getBiometricData(patientId),
        MedicalService.getAIAnalysis(patientId)
      ]);

      setSelectedPatient(patient);
      setBiometricData(biometric);
      setAIAnalysis(analysis);
    } catch (err) {
      setError('Erreur lors du chargement des données patient');
      console.error('Error loading patient data:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (patientId: string) => {
    try {
      setLoadingReport(true);
      setError(null);
      const report = await MedicalService.generateMedicalReport(patientId);
      setGeneratedReport(report);
      return report;
    } catch (err) {
      setError('Erreur lors de la génération du rapport');
      console.error('Error generating report:', err);
      throw err;
    } finally {
      setLoadingReport(false);
    }
  };

  const clearSelection = () => {
    setSelectedPatient(null);
    setBiometricData(null);
    setAIAnalysis(null);
    setGeneratedReport(null);
  };

  const clearReport = () => {
    setGeneratedReport(null);
  };

  return {
    // États
    patients,
    selectedPatient,
    biometricData,
    aiAnalysis,
    generatedReport,
    loading,
    loadingPatients,
    loadingReport,
    error,
    
    // Actions
    selectPatient,
    generateReport,
    clearSelection,
    clearReport,
    refreshPatients: loadPatients
  };
}