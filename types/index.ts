export type UserRole = 'parent' | 'tuteur' | 'medecin';

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: UserRole | string; // Accepte soit le type strict, soit string
  bracelet_code?: string;
  age?: number;
}

// Fonction utilitaire pour valider et convertir le rôle
export function ensureUserRole(role: string): UserRole {
  if (role === 'parent' || role === 'tuteur' || role === 'medecin') {
    return role as UserRole;
  }
  // Valeur par défaut ou erreur selon votre besoin
  console.warn(`Rôle inattendu reçu: ${role}, utilisation de 'parent' par défaut`);
  return 'parent';
}