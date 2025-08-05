// src/services/AuthService.ts
import { apiRequest, API_CONFIG } from '../../constants/api';

export interface RegisterData {
  nom: string;
  prenom: string;
  age: string;
  email: string;
  braceletCode: string;
  motDePasse: string;
  confirmPassword: string; // ✅ AJOUTÉ ICI
}

export interface LoginData {
  email: string;
  motDePasse: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface User {
  id: number;
  nom: string;
  prenom: string;
  age: number;
  email: string;
  braceletCode: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export class AuthService {
  static async register(userData: RegisterData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.REGISTER, {
        method: 'POST',
        body: JSON.stringify(userData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'inscription');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Register error:', error);
      throw new Error(error.message || 'Erreur réseau');
    }
  }

  static async login(credentials: LoginData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.LOGIN, {
        method: 'POST',
        body: JSON.stringify(credentials)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Email ou mot de passe incorrect');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Erreur réseau');
    }
  }

  static async getProfile(token: string): Promise<ApiResponse<User>> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.PROFILE, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Session expirée');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Profile error:', error);
      throw new Error(error.message || 'Erreur réseau');
    }
  }

  static async validateBraceletCode(code: string): Promise<ApiResponse> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.VALIDATE_BRACELET, {
        method: 'POST',
        body: JSON.stringify({ braceletCode: code })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Code bracelet invalide');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Bracelet validation error:', error);
      throw new Error(error.message || 'Erreur réseau');
    }
  }

  static async healthCheck(): Promise<boolean> {
    try {
      const response = await apiRequest(API_CONFIG.ENDPOINTS.HEALTH);
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}
