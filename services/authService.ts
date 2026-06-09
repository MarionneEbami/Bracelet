import { apiRequest, API_CONFIG } from '../constants/api';
import * as SecureStore from 'expo-secure-store';
import { Alert } from 'react-native';

// Interfaces
export interface RegisterData {
  nom: string;
  prenom: string;
  age: string;
  email: string;
  braceletCode: string;
  mot_de_passe: string;
  confirm_password: string;
}

export interface LoginData {
  email: string;
  motDePasse: string;
  role: 'parent' | 'tuteur' | 'medecin';
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: {
    code?: string;
    details?: any;
  };
}

export interface User {
  id: number;
  nom: string;
  prenom: string;
  age: number;
  email: string;
  bracelet_code: string;
  role: string;
  telephone?: string; // Ajout du champ téléphone optionnel
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface BraceletValidationResponse {
  isValid: boolean;
  isUsed: boolean;
  code: string;
}

// Interface pour l'inscription des tuteurs et médecins
export interface InvitedUserRegisterData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string; // Champ téléphone requis pour tuteur et médecin
  mot_de_passe: string;
  confirm_password: string;
  invitation_token: string;
}

export class AuthService {
  private static async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    try {
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erreur parsing JSON:', error);
      throw new Error('Erreur de format de réponse du serveur');
    }
  }

  private static handleError(error: any): never {
    console.error('AuthService Error:', error);
    if (error.message?.includes('Failed to fetch') || error.message?.includes('Network')) {
      throw new Error('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
    }
    throw new Error(error.message || 'Erreur inconnue');
  }

  static async register(userData: RegisterData): Promise<ApiResponse<AuthResponse>> {
    try {
      const normalizedData = {
        ...userData,
        email: userData.email.toLowerCase().trim(),
        braceletCode: userData.braceletCode.trim()
      };
      
      const response = await apiRequest(API_CONFIG.ENDPOINTS.REGISTER, {
        method: 'POST',
        body: JSON.stringify(normalizedData)
      });
      
      const result = await this.handleResponse<AuthResponse>(response);
      
      if (result.success && result.data) {
        // Stocker le token et les informations utilisateur
        await this.saveAuthData(result.data.token, result.data.user);
      }
      
      return result;
    } catch (error: any) {
      this.handleError(error);
    }
  }

  static async login(credentials: LoginData): Promise<ApiResponse<AuthResponse>> {
    try {
      console.log('📤 Données de connexion envoyées:', credentials);
      
      // ✅ FORMAT CORRECT pour correspondre au serveur
      const requestBody = {
        email: credentials.email,
        motDePasse: credentials.motDePasse,
        role: credentials.role
      };

      console.log('📦 Corps de la requête:', JSON.stringify(requestBody));
      
      const response = await apiRequest(API_CONFIG.ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Email ou mot de passe incorrect');
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        // Stocker le token et les informations utilisateur
        await this.saveAuthData(result.data.token, result.data.user);
      }

      return result;
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Erreur réseau');
    }
  }

  static async getProfile(): Promise<ApiResponse<User>> {
    try {
      const { token } = await this.getAuthData();
      
      if (!token) {
        throw new Error('Token non disponible');
      }
      
      const response = await apiRequest(API_CONFIG.ENDPOINTS.PROFILE, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      return await this.handleResponse<User>(response);
    } catch (error: any) {
      this.handleError(error);
    }
  }

  // Inscription via invitation (tuteur/médecin) avec téléphone
  static async registerInvitedUser(userData: InvitedUserRegisterData, role: 'tuteur' | 'medecin'): Promise<ApiResponse<AuthResponse>> {
    try {
      const endpoint = role === 'tuteur' ? API_CONFIG.ENDPOINTS.REGISTER_TUTEUR : API_CONFIG.ENDPOINTS.REGISTER_MEDECIN;
      
      // Normaliser les données
      const normalizedData = {
        ...userData,
        email: userData.email.toLowerCase().trim(),
        telephone: userData.telephone.trim()
      };
      
      const response = await apiRequest(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(normalizedData)
      });
      
      const result = await this.handleResponse<AuthResponse>(response);
      
      if (result.success && result.data) {
        // Stocker le token et les informations utilisateur
        await this.saveAuthData(result.data.token, result.data.user);
      }
      
      return result;
    } catch (error: any) {
      console.error(`Erreur lors de l'inscription ${role}:`, error);
      throw error.response?.data || { message: 'Erreur de connexion' };
    }
  }

  // Vérification d'invitation
  static async verifyInvitation(token: string): Promise<ApiResponse> {
    try {
      const response = await apiRequest('/api/verify-invitation', {
        method: 'POST',
        body: JSON.stringify({ token })
      });
      
      return await this.handleResponse(response);
    } catch (error: any) {
      console.error('Erreur lors de la vérification de l\'invitation:', error);
      throw error.response?.data || { message: 'Erreur de connexion' };
    }
  }

  // Accepter une invitation
  static async acceptInvitation(token: string): Promise<ApiResponse> {
    try {
      const response = await apiRequest('/api/invitation/accept', {
        method: 'POST',
        body: JSON.stringify({ token })
      });
      
      return await this.handleResponse(response);
    } catch (error: any) {
      console.error('Erreur lors de l\'acceptation de l\'invitation:', error);
      throw error.response?.data || { message: 'Erreur de connexion' };
    }
  }

  // Envoyer une invitation avec téléphone optionnel
  static async sendInvitation(
    role: 'tuteur' | 'medecin', 
    email: string, 
    userId: number, 
    telephone?: string // Ajout du téléphone optionnel
  ): Promise<ApiResponse> {
    try {
      const { token } = await this.getAuthData();
      
      if (!token) {
        throw new Error('Token non disponible');
      }
      
      const invitationData: any = {
        role,
        email,
        id_users: userId
      };
      
      // Ajouter le téléphone seulement s'il est fourni
      if (telephone) {
        invitationData.telephone = telephone;
      }
      
      const response = await apiRequest(API_CONFIG.ENDPOINTS.INVITE, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(invitationData)
      });
      
      return await this.handleResponse(response);
    } catch (error: any) {
      console.error('Erreur lors de l\'envoi de l\'invitation:', error);
      throw error.response?.data || { message: 'Erreur de connexion' };
    }
  }

  // Récupère les données de l'utilisateur sauvegardées localement
  static async getUserData(): Promise<User | null> {
    try {
      const { user } = await this.getAuthData();
      return user;
    } catch (error) {
      console.error('Erreur lors de la récupération des données utilisateur locales:', error);
      return null;
    }
  }

  static async logout(): Promise<boolean> {
    try {
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userData');
      return true;
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
      return false;
    }
  }

  static async saveAuthData(token: string, userData: User): Promise<void> {
    await SecureStore.setItemAsync('userToken', token);
    await SecureStore.setItemAsync('userData', JSON.stringify(userData));
  }

  static async getAuthData(): Promise<{ token: string | null; user: User | null }> {
    const token = await SecureStore.getItemAsync('userToken');
    const userDataString = await SecureStore.getItemAsync('userData');
    return {
      token,
      user: userDataString ? JSON.parse(userDataString) : null
    };
  }

  // Vérifier si l'utilisateur est connecté
  static async isLoggedIn(): Promise<{ isLoggedIn: boolean; user: User | null }> {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const userDataString = await SecureStore.getItemAsync('userData');
      return { 
        isLoggedIn: !!token, 
        user: userDataString ? JSON.parse(userDataString) : null 
      };
    } catch (error) {
      console.error('Erreur lors de la vérification de connexion:', error);
      return { isLoggedIn: false, user: null };
    }
  }

  // Obtenir le token
  static async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync('userToken');
    } catch (error) {
      console.error('Erreur lors de la récupération du token:', error);
      return null;
    }
  }

  // Obtenir les données utilisateur
  static async getUser(): Promise<User | null> {
    try {
      const userDataString = await SecureStore.getItemAsync('userData');
      return userDataString ? JSON.parse(userDataString) : null;
    } catch (error) {
      console.error('Erreur lors de la récupération des données utilisateur:', error);
      return null;
    }
  }

  // Valider un bracelet
  static async validateBracelet(braceletCode: string): Promise<ApiResponse<BraceletValidationResponse>> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.VALIDATE_BRACELET, {
        method: 'POST',
        body: JSON.stringify({ code: braceletCode })
      });
      
      return await this.handleResponse<BraceletValidationResponse>(response);
    } catch (error: any) {
      this.handleError(error);
    }
  }

  // Vérifier la santé de l'API
  static async checkHealth(): Promise<ApiResponse> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.HEALTH, {
        method: 'GET'
      });
      
      return await this.handleResponse(response);
    } catch (error: any) {
      this.handleError(error);
    }
  }
}

export default AuthService;