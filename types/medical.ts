export interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  age: number;
  sexe: 'M' | 'F';
  diagnostic: string;
  niveauAutisme: 'Léger' | 'Modéré' | 'Sévère';
  photo?: string;
  derniereMesure: string;
  statutSuivi: 'Actif' | 'Pause' | 'Terminé';
  parentContact: {
    nom: string;
    email: string;
    telephone: string;
  };
}

export interface BiometricData {
  patientId: string;
  date: string;
  frequenceCardiaque: {
    moyenne: number;
    min: number;
    max: number;
    tendance: 'stable' | 'hausse' | 'baisse';
  };
  activite: {
    pas: number;
    caloriesBrulees: number;
    tempsActif: number; // en minutes
    sommeil: number; // en heures
  };
  comportement: {
    crisesDuJour: number;
    humeur: 'Calme' | 'Agité' | 'Joyeux' | 'Irritable' | 'Anxieux';
    interactionSociale: number; // score sur 10
    concentrationScore: number; // score sur 10
  };
  environnement: {
    temperature: number;
    bruit: number; // dB
    luminosite: number; // lux
  };
}

export interface AIAnalysis {
  patientId: string;
  date: string;
  resume: string;
  recommandations: string[];
  alertes: {
    niveau: 'info' | 'attention' | 'urgent';
    message: string;
  }[];
  tendances: {
    semaine: string;
    mois: string;
    evolution: 'amelioration' | 'stable' | 'deterioration';
  };
  prochainRendezVous: string;
}

export interface MedicalReport {
  id: string;
  patientId: string;
  dateGeneration: string;
  periode: {
    debut: string;
    fin: string;
  };
  resume: string;
  observations: string[];
  recommandations: string[];
  prochaineSuivi: string;
  medecin: string;
}