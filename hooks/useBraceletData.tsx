import { useState, useEffect } from 'react';

interface VitalSigns {
  heartRate: number;
  temperature: number;
  activity: string;
  stressLevel: string;
}

interface BraceletData {
  braceletStatus: 'connected' | 'disconnected' | 'low-battery';
  vitals: VitalSigns;
  lastSync: string;
}

export default function useBraceletData(): BraceletData {
  const [braceletStatus, setBraceletStatus] = useState<'connected' | 'disconnected' | 'low-battery'>('connected');
  const [vitals, setVitals] = useState<VitalSigns>({
    heartRate: 78,
    temperature: 36.8,
    activity: 'Calme',
    stressLevel: 'Faible',
  });
  const [lastSync, setLastSync] = useState<string>('Il y a 2 minutes');

  useEffect(() => {
    // Simuler des mises à jour en temps réel
    const interval = setInterval(() => {
      setVitals(prev => ({
        ...prev,
        heartRate: Math.floor(Math.random() * 20) + 70, // 70-90 BPM
        temperature: Math.round((Math.random() * 2 + 36) * 10) / 10, // 36-38°C
      }));
      
      // Mettre à jour l'heure de synchronisation
      const now = new Date();
      const minutes = Math.floor(Math.random() * 5) + 1;
      setLastSync(`Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`);
    }, 30000); // Toutes les 30 secondes

    return () => clearInterval(interval);
  }, []);

  return {
    braceletStatus,
    vitals,
    lastSync,
  };
}