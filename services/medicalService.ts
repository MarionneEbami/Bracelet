import { Patient, BiometricData, AIAnalysis, MedicalReport } from '../types/medical';

// Mock data pour les patients
const MOCK_PATIENTS: Patient[] = [
  {
    id: '1',
    nom: 'Dupont',
    prenom: 'Lucas',
    dateNaissance: '2018-03-15',
    age: 6,
    sexe: 'M',
    diagnostic: 'Trouble du spectre autistique',
    niveauAutisme: 'Modéré',
    derniereMesure: '2025-01-20',
    statutSuivi: 'Actif',
    parentContact: {
      nom: 'Marie Dupont',
      email: 'marie.dupont@email.com',
      telephone: '06.12.34.56.78'
    }
  },
  {
    id: '2',
    nom: 'Martin',
    prenom: 'Emma',
    dateNaissance: '2016-07-22',
    age: 8,
    sexe: 'F',
    diagnostic: 'Autisme avec déficience intellectuelle',
    niveauAutisme: 'Sévère',
    derniereMesure: '2025-01-19',
    statutSuivi: 'Actif',
    parentContact: {
      nom: 'Pierre Martin',
      email: 'pierre.martin@email.com',
      telephone: '06.98.76.54.32'
    }
  },
  {
    id: '3',
    nom: 'Bernard',
    prenom: 'Thomas',
    dateNaissance: '2019-11-08',
    age: 5,
    sexe: 'M',
    diagnostic: 'Syndrome d\'Asperger',
    niveauAutisme: 'Léger',
    derniereMesure: '2025-01-21',
    statutSuivi: 'Actif',
    parentContact: {
      nom: 'Sophie Bernard',
      email: 'sophie.bernard@email.com',
      telephone: '06.45.67.89.12'
    }
  },
  {
    id: '4',
    nom: 'Rousseau',
    prenom: 'Léa',
    dateNaissance: '2017-05-14',
    age: 7,
    sexe: 'F',
    diagnostic: 'Trouble envahissant du développement',
    niveauAutisme: 'Modéré',
    derniereMesure: '2025-01-18',
    statutSuivi: 'Pause',
    parentContact: {
      nom: 'Julie Rousseau',
      email: 'julie.rousseau@email.com',
      telephone: '06.23.45.67.89'
    }
  }
];

const MOCK_BIOMETRIC_DATA: Record<string, BiometricData> = {
  '1': {
    patientId: '1',
    date: '2025-01-20',
    frequenceCardiaque: {
      moyenne: 85,
      min: 72,
      max: 98,
      tendance: 'stable'
    },
    activite: {
      pas: 4250,
      caloriesBrulees: 180,
      tempsActif: 95,
      sommeil: 8.5
    },
    comportement: {
      crisesDuJour: 2,
      humeur: 'Calme',
      interactionSociale: 6,
      concentrationScore: 7
    },
    environnement: {
      temperature: 22,
      bruit: 45,
      luminosite: 350
    }
  },
  '2': {
    patientId: '2',
    date: '2025-01-19',
    frequenceCardiaque: {
      moyenne: 92,
      min: 78,
      max: 115,
      tendance: 'hausse'
    },
    activite: {
      pas: 2800,
      caloriesBrulees: 120,
      tempsActif: 65,
      sommeil: 6.5
    },
    comportement: {
      crisesDuJour: 5,
      humeur: 'Agité',
      interactionSociale: 3,
      concentrationScore: 4
    },
    environnement: {
      temperature: 24,
      bruit: 60,
      luminosite: 420
    }
  },
  '3': {
    patientId: '3',
    date: '2025-01-21',
    frequenceCardiaque: {
      moyenne: 78,
      min: 65,
      max: 88,
      tendance: 'baisse'
    },
    activite: {
      pas: 5500,
      caloriesBrulees: 220,
      tempsActif: 120,
      sommeil: 9.0
    },
    comportement: {
      crisesDuJour: 0,
      humeur: 'Joyeux',
      interactionSociale: 8,
      concentrationScore: 9
    },
    environnement: {
      temperature: 21,
      bruit: 38,
      luminosite: 280
    }
  },
  '4': {
    patientId: '4',
    date: '2025-01-18',
    frequenceCardiaque: {
      moyenne: 88,
      min: 74,
      max: 105,
      tendance: 'stable'
    },
    activite: {
      pas: 3600,
      caloriesBrulees: 150,
      tempsActif: 80,
      sommeil: 7.5
    },
    comportement: {
      crisesDuJour: 3,
      humeur: 'Anxieux',
      interactionSociale: 5,
      concentrationScore: 6
    },
    environnement: {
      temperature: 23,
      bruit: 52,
      luminosite: 380
    }
  }
};

const MOCK_AI_ANALYSIS: Record<string, AIAnalysis> = {
  '1': {
    patientId: '1',
    date: '2025-01-20',
    resume: 'Lucas montre une stabilité comportementale avec des signes d\'amélioration dans les interactions sociales. Le niveau d\'activité physique est approprié pour son âge.',
    recommandations: [
      'Maintenir la routine actuelle d\'activité physique',
      'Encourager les interactions sociales structurées',
      'Surveiller les pics de fréquence cardiaque pendant les activités'
    ],
    alertes: [
      {
        niveau: 'info',
        message: 'Progrès notable dans la concentration'
      }
    ],
    tendances: {
      semaine: 'Amélioration graduelle du comportement social',
      mois: 'Stabilité générale avec réduction des crises',
      evolution: 'amelioration'
    },
    prochainRendezVous: '2025-02-15'
  },
  '2': {
    patientId: '2',
    date: '2025-01-19',
    recommandations: [
      'Réduire les stimuli environnementaux',
      'Adapter l\'environnement sonore',
      'Renforcer les stratégies de gestion de crise'
    ],
    resume: 'Emma traverse une période d\'agitation accrue. L\'augmentation de la fréquence cardiaque et le nombre de crises nécessitent une attention particulière.',
    alertes: [
      {
        niveau: 'attention',
        message: 'Augmentation du nombre de crises'
      },
      {
        niveau: 'attention',
        message: 'Fréquence cardiaque élevée'
      }
    ],
    tendances: {
      semaine: 'Période d\'agitation inhabituelle',
      mois: 'Fluctuations comportementales importantes',
      evolution: 'deterioration'
    },
    prochainRendezVous: '2025-01-30'
  },
  '3': {
    patientId: '3',
    date: '2025-01-21',
    resume: 'Thomas présente d\'excellents résultats avec une absence de crises et des scores comportementaux élevés. Son niveau d\'activité est optimal.',
    recommandations: [
      'Continuer les activités qui favorisent l\'épanouissement',
      'Maintenir l\'environnement stable actuel',
      'Introduire progressivement de nouveaux défis sociaux'
    ],
    alertes: [
      {
        niveau: 'info',
        message: 'Excellente progression générale'
      }
    ],
    tendances: {
      semaine: 'Stabilité exceptionnelle',
      mois: 'Amélioration continue sur tous les aspects',
      evolution: 'amelioration'
    },
    prochainRendezVous: '2025-03-01'
  },
  '4': {
    patientId: '4',
    date: '2025-01-18',
    resume: 'Léa montre des signes d\'anxiété persistante. Les données biométriques indiquent un besoin d\'ajustement des stratégies thérapeutiques.',
    recommandations: [
      'Revoir les techniques de relaxation',
      'Évaluer les déclencheurs d\'anxiété',
      'Adapter l\'approche thérapeutique'
    ],
    alertes: [
      {
        niveau: 'attention',
        message: 'Niveau d\'anxiété préoccupant'
      }
    ],
    tendances: {
      semaine: 'Anxiété fluctuante',
      mois: 'Besoin d\'ajustement thérapeutique',
      evolution: 'stable'
    },
    prochainRendezVous: '2025-02-01'
  }
};

export class MedicalService {
  static async getPatients(): Promise<Patient[]> {
    // Simuler un délai d'API
    await new Promise(resolve => setTimeout(resolve, 800));
    return MOCK_PATIENTS;
  }

  static async getPatientById(id: string): Promise<Patient | null> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return MOCK_PATIENTS.find(p => p.id === id) || null;
  }

  static async getBiometricData(patientId: string): Promise<BiometricData | null> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return MOCK_BIOMETRIC_DATA[patientId] || null;
  }

  static async getAIAnalysis(patientId: string): Promise<AIAnalysis | null> {
    await new Promise(resolve => setTimeout(resolve, 400));
    return MOCK_AI_ANALYSIS[patientId] || null;
  }

  static async generateMedicalReport(patientId: string): Promise<MedicalReport> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const patient = MOCK_PATIENTS.find(p => p.id === patientId);
    const biometric = MOCK_BIOMETRIC_DATA[patientId];
    const analysis = MOCK_AI_ANALYSIS[patientId];
    
    if (!patient || !biometric || !analysis) {
      throw new Error('Données patient incomplètes');
    }

    const report: MedicalReport = {
      id: `report_${patientId}_${Date.now()}`,
      patientId,
      dateGeneration: new Date().toISOString().split('T')[0],
      periode: {
        debut: '2025-01-01',
        fin: '2025-01-21'
      },
      resume: `Rapport médical pour ${patient.prenom} ${patient.nom}. ${analysis.resume}`,
      observations: [
        `Fréquence cardiaque moyenne: ${biometric.frequenceCardiaque.moyenne} bpm`,
        `Activité physique: ${biometric.activite.pas} pas/jour`,
        `Qualité du sommeil: ${biometric.activite.sommeil} heures`,
        `Nombre de crises: ${biometric.comportement.crisesDuJour}/jour`,
        `Score d'interaction sociale: ${biometric.comportement.interactionSociale}/10`
      ],
      recommandations: analysis.recommandations,
      prochaineSuivi: analysis.prochainRendezVous,
      medecin: 'Dr. Jean Dubois'
    };

    return report;
  }
}