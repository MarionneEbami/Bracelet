// src/constants/api.ts
export const API_CONFIG = {
  BASE_URL: 'http://192.168.43.250:3000', // Votre IP locale
  ENDPOINTS: {
    REGISTER: '/api/register',
    LOGIN: '/api/login',
    PROFILE: '/api/profile',
    VALIDATE_BRACELET: '/api/validate-bracelet',
    HEALTH: '/api/health'
  }
};

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Erreur réseau');
  }

  return response;
}