// src/services/AuthService.ts
import { apiRequest, API_CONFIG } from '../constants/api';

export interface RegisterData {
  nom: string;
  prenom: string;
  age: string;
  email: string;
  bracelet_code: string;
  motDePasse: string;
  confirmPassword: string;
}

export interface LoginData {
  email: string;
  motDePasse: string;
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

export class AuthService {
  private static async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const data = await response.json();
    
    if (!response.ok) {
      const error = new Error(data.message || 'Erreur inconnue');
      (error as any).response = data;
      throw error;
    }

    return data;
  }

  private static async handleError(error: any): Promise<never> {
    console.error('AuthService Error:', error);
    
    if (error.response) {
      // Erreur retournée par l'API
      throw {
        message: error.response.message || 'Erreur serveur',
        code: error.response.error?.code,
        details: error.response.error?.details
      };
    } else if (error.message.includes('Failed to fetch')) {
      throw {
        message: 'Erreur de connexion au serveur',
        code: 'NETWORK_ERROR'
      };
    } else {
      throw {
        message: error.message || 'Erreur inconnue',
        code: 'UNKNOWN_ERROR'
      };
    }
  }

  static async register(userData: RegisterData): Promise<ApiResponse<AuthResponse>> {
    try {
      // Normalisation des données avant envoi
      const normalizedData = {
        ...userData,
        email: userData.email.toLowerCase().trim(),
        bracelet_code: userData.bracelet_code.trim()
      };

      const response = await apiRequest(API_CONFIG.ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(normalizedData)
      });

      return await this.handleResponse<AuthResponse>(response);
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  static async login(credentials: LoginData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...credentials,
          email: credentials.email.toLowerCase().trim()
        })
      });

      return await this.handleResponse<AuthResponse>(response);
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  static async getProfile(token: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.PROFILE, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      return await this.handleResponse<User>(response);
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  static async validateBraceletCode(code: string): Promise<ApiResponse<BraceletValidationResponse>> {
    try {
      if (!code || code.trim().length === 0) {
        throw {
          message: 'Le code bracelet ne peut pas être vide',
          code: 'EMPTY_CODE'
        };
      }

      const response = await apiRequest(API_CONFIG.ENDPOINTS.VALIDATE_BRACELET, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          braceletCode: code.trim() 
        })
      });

      const result = await this.handleResponse<BraceletValidationResponse>(response);
      
      if (!result.data?.isValid) {
        throw {
          message: 'Code bracelet invalide',
          code: 'INVALID_BRACELET_CODE',
          details: result.data
        };
      }

      return result;
    } catch (error: any) {
      return this.handleError(error);
    }
  }

  static async healthCheck(): Promise<{ ok: boolean; message?: string }> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.HEALTH, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      return {
        ok: response.ok,
        message: response.ok ? 'Serveur opérationnel' : 'Problème avec le serveur'
      };
    } catch (error) {
      return {
        ok: false,
        message: 'Impossible de contacter le serveur'
      };
    }
  }
}