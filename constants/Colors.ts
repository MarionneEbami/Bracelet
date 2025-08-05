// Powered by OnSpace.AI
export const Colors = {
  // Primary Colors - Thème neurologique/autisme
  primary: '#6B73FF',
  primaryDark: '#5A6BFF',
  primaryLight: '#9D50BB',

  // Autism & Neurology Theme Colors
  autism: {
    primary: '#6B73FF',
    secondary: '#9D50BB',
    accent: '#FF6EC7',
    support: '#00E676',
    calm: '#64B5F6',
    warning: '#FFB74D',
  },

  // Health & Neural Status Colors
  neural: {
    normal: '#00E676',
    attention: '#FFB74D',
    alert: '#FF7043',
    critical: '#F44336',
  },

  // Bracelet Status Colors
  bracelet: {
    connected: '#00E676',
    connecting: '#2196F3',
    disconnected: '#9E9E9E',
    lowBattery: '#FF9800',
    charging: '#4CAF50',
  },

  // AI & Prediction Colors
  ai: {
    prediction: '#9C27B0',
    learning: '#3F51B5',
    processing: '#00BCD4',
    confident: '#4CAF50',
    uncertain: '#FF9800',
  },

  // Emergency
  emergency: '#F44336',

  // Neutral Colors
  background: '#F8F9FA',
  surface: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.1)',

  // Text Colors
  text: {
    primary: '#1D1D1F',
    secondary: '#8E8E93',
    inverse: '#FFFFFF',
    muted: 'rgba(255,255,255,0.7)',
  },

  // UI Elements
  border: '#E5E5EA',
  separator: '#D1D1D6',
  placeholder: '#C7C7CC',

  // Status Colors
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',

  // Chart Colors - Données neurologiques
  chart: {
    brainActivity: '#9C27B0',
    heartRate: '#F44336',
    temperature: '#2196F3',
    stress: '#FF9800',
    movement: '#4CAF50',
    sleep: '#673AB7',
  },

  // Gradient Collections (fusion des deux précédents)
  gradients: {
    main: ['#4c669f', '#3b5998', '#192f6a'] as const, // version "importante"
    neural: ['#9C27B0', '#3F51B5'],
    success: ['#4CAF50', '#00E676'],
    warning: ['#FF9800', '#FFB74D'],
    emergency: ['#FF7043', '#F44336'],
    calm: ['#64B5F6', '#42A5F5'],
  },

  // ... tu peux rajouter d'autres propriétés ici ...
};

export default Colors;
