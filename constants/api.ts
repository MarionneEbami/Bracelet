export const API_CONFIG = {
  BASE_URL: 'https://68391f2238be.ngrok-free.app',
  ENDPOINTS: {
    REGISTER: '/api/register/parent',
    LOGIN: '/api/login',
    PROFILE: '/api/profile',
    VALIDATE_BRACELET: '/api/invitation/validate',
    HEALTH: '/api/health',
    INVITE: '/api/invite',
    REGISTER_TUTEUR: '/api/register/tuteur',
    REGISTER_MEDECIN: '/api/register/medecin',
    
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

  // 🛠️ Ne pas essayer de parser JSON si la réponse n'est pas du type JSON
  const contentType = response.headers.get("content-type");

  if (!response.ok) {
    let errorMessage = `Erreur ${response.status}`;

    // ✅ Vérifie si la réponse est JSON
    if (contentType && contentType.includes("application/json")) {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } else {
      // ⚠️ Peut être une page HTML ou vide (donc pas parsable en JSON)
      const errorText = await response.text();
      console.error('Réponse non-JSON :', errorText);
    }

    throw new Error(errorMessage);
  }

  return response;
}
