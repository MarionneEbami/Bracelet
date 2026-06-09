import React, { useState, useEffect, useCallback } from 'react';
import { BleManager, Device, Characteristic, State } from 'react-native-ble-plx';

interface VitalSigns {
  heartRate: number;
  temperature: number;
  activity: string;
  stressLevel: string;
}

interface BraceletData {
  braceletStatus: 'connected' | 'disconnected' | 'low-battery' | 'scanning' | 'error';
  vitals: VitalSigns;
  lastSync: string;
  connect: () => Promise<void>;
  disconnect: () => void;
  scanning: boolean;
}

// UUIDs exacts de votre code Arduino
const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';

// Créer une instance unique du BleManager
const bleManager = new BleManager();

export default function useBraceletData(): BraceletData {
  const [braceletStatus, setBraceletStatus] = useState<'connected' | 'disconnected' | 'low-battery' | 'scanning' | 'error'>('disconnected');
  const [vitals, setVitals] = useState<VitalSigns>({
    heartRate: 0,
    temperature: 0,
    activity: 'Inconnue',
    stressLevel: 'Inconnu',
  });
  const [lastSync, setLastSync] = useState<string>('Jamais');
  const [scanning, setScanning] = useState<boolean>(false);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);
  const [scanTimeout, setScanTimeout] = useState<NodeJS.Timeout | null>(null);

  // Vérifier l'état du Bluetooth
  useEffect(() => {
    const subscription = bleManager.onStateChange((state: State) => {
      if (state === 'PoweredOn') {
        console.log('Bluetooth activé');
      } else {
        console.log('Bluetooth non disponible:', state);
        setBraceletStatus('disconnected');
        setScanning(false);
      }
    }, true);

    return () => {
      subscription.remove();
      if (scanTimeout) clearTimeout(scanTimeout);
    };
  }, [scanTimeout]);

  const connect = useCallback(async (): Promise<void> => {
    try {
      setScanning(true);
      setBraceletStatus('scanning');

      console.log('Recherche du bracelet ESP32...');

      // Arrêter tout scan précédent
      bleManager.stopDeviceScan();

      // Scanner les appareils avec le service spécifique
      bleManager.startDeviceScan([SERVICE_UUID], null, (error: any, device: Device | null) => {
        if (error) {
          console.error('Erreur scan:', error);
          setBraceletStatus('error');
          setScanning(false);
          return;
        }

        if (device && (device.name?.includes('ESP32') || device.localName?.includes('ESP32'))) {
          console.log('Bracelet trouvé:', device.name || device.localName);
          bleManager.stopDeviceScan();
          setScanning(false);
          if (scanTimeout) clearTimeout(scanTimeout);
          connectToDevice(device);
        }
      });

      // Timeout après 15 secondes
      const timeout = setTimeout(() => {
        console.log('Timeout - Arrêt du scan');
        bleManager.stopDeviceScan();
        setScanning(false);
        if (braceletStatus === 'scanning') {
          setBraceletStatus('disconnected');
        }
      }, 15000);

      setScanTimeout(timeout);

    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      setBraceletStatus('error');
      setScanning(false);
    }
  }, [braceletStatus, scanTimeout]);

  const connectToDevice = async (device: Device) => {
    try {
      console.log('Connexion au bracelet...');
      
      // Se connecter au dispositif
      const deviceConnected = await device.connect();
      setConnectedDevice(deviceConnected);
      
      // Découvrir les services et caractéristiques
      await deviceConnected.discoverAllServicesAndCharacteristics();
      
      setBraceletStatus('connected');
      setLastSync(new Date().toLocaleTimeString());
      
      // Configurer les notifications
      await setupNotifications(deviceConnected);
      
      console.log('Bracelet connecté avec succès');

    } catch (error) {
      console.error('Erreur connexion au dispositif:', error);
      setBraceletStatus('error');
      setScanning(false);
    }
  };

  const setupNotifications = async (device: Device) => {
    try {
      // S'abonner aux notifications de la caractéristique
      device.monitorCharacteristicForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        (error: any, characteristic: Characteristic | null) => {
          if (error) {
            console.error('Erreur notification:', error);
            setBraceletStatus('error');
            return;
          }
          
          if (characteristic?.value) {
            processReceivedData(characteristic.value);
          }
        }
      );

    } catch (error) {
      console.error('Erreur configuration notifications:', error);
    }
  };

  const processReceivedData = (base64Value: string) => {
    try {
      // Convertir Base64 en string - méthode compatible React Native
      const decodedString = decodeBase64(base64Value);
      console.log('Données reçues:', decodedString);
      
      // Nettoyer la chaîne et parser le JSON
      const cleanString = decodedString.replace(/[^\x20-\x7E]/g, '').trim();
      
      let data;
      try {
        data = JSON.parse(cleanString);
      } catch (parseError) {
        // Si le JSON est invalide, essayer de récupérer les valeurs directement
        console.log('JSON invalide, tentative d\'extraction manuelle');
        data = extractDataFromString(cleanString);
      }
      
      // Mapper les données
      const newVitals: VitalSigns = {
        heartRate: data.bpm || data.heartRate || 0,
        temperature: data.temperature || 36.5 + (Math.random() * 2),
        activity: getActivityLevel(data.bpm || data.heartRate),
        stressLevel: getStressLevel(data.bpm || data.heartRate, data.signalQuality)
      };
      
      setVitals(newVitals);
      setLastSync(new Date().toLocaleTimeString());
      
      // Vérifier la batterie
      if (data.battery && data.battery < 20) {
        setBraceletStatus('low-battery');
      } else {
        setBraceletStatus('connected');
      }

    } catch (error) {
      console.error('Erreur traitement données:', error);
    }
  };

  // Fonction pour décoder Base64 en React Native
  const decodeBase64 = (base64: string): string => {
    try {
      // Méthode pour React Native
      if (typeof atob !== 'undefined') {
        return atob(base64);
      } else {
        // Fallback pour React Native
        return Buffer.from(base64, 'base64').toString('utf8');
      }
    } catch (error) {
      console.error('Erreur décodage Base64:', error);
      return '';
    }
  };

  // Extraire les données si le JSON est mal formaté
  const extractDataFromString = (text: string): any => {
    const data: any = {};
    
    // Extraire BPM/Heart Rate
    const bpmMatch = text.match(/(bpm|BPM|heart.?rate):?\s*(\d+)/i);
    if (bpmMatch) {
      data.bpm = parseInt(bpmMatch[2]);
    }
    
    // Extraire température
    const tempMatch = text.match(/(temp|temperature):?\s*(\d+\.?\d*)/i);
    if (tempMatch) {
      data.temperature = parseFloat(tempMatch[2]);
    }
    
    // Extraire batterie
    const batteryMatch = text.match(/(battery|batt):?\s*(\d+)/i);
    if (batteryMatch) {
      data.battery = parseInt(batteryMatch[2]);
    }
    
    return data;
  };

  // Helper functions
  const getActivityLevel = (bpm: number): string => {
    if (!bpm || bpm === 0) return 'Inconnue';
    if (bpm < 60) return 'Très calme';
    if (bpm < 80) return 'Calme';
    if (bpm < 100) return 'Normal';
    if (bpm < 120) return 'Actif';
    return 'Très actif';
  };

  const getStressLevel = (bpm: number, signalQuality: number): string => {
    if (!bpm || bpm === 0) return 'Inconnu';
    
    let stress = 'Faible';
    if (bpm > 100) stress = 'Élevé';
    else if (bpm > 85) stress = 'Modéré';
    
    if (signalQuality && signalQuality < 50) {
      stress += ' (Signal faible)';
    }
    
    return stress;
  };

  const disconnect = useCallback(async (): Promise<void> => {
    try {
      if (connectedDevice) {
        await connectedDevice.cancelConnection();
        setConnectedDevice(null);
      }
      
      bleManager.stopDeviceScan();
      if (scanTimeout) clearTimeout(scanTimeout);
      
      setBraceletStatus('disconnected');
      setLastSync('Déconnecté');
      setScanning(false);
      
      console.log('Bracelet déconnecté');
      
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  }, [connectedDevice, scanTimeout]);

  // Nettoyage
  useEffect(() => {
    return () => {
      disconnect();
      if (scanTimeout) clearTimeout(scanTimeout);
    };
  }, [disconnect, scanTimeout]);

  // Simulation si déconnecté
  useEffect(() => {
    if (braceletStatus !== 'connected') {
      const interval = setInterval(() => {
        setVitals(prev => ({
          ...prev,
          heartRate: Math.floor(Math.random() * 20) + 70,
          temperature: Math.round((Math.random() * 2 + 36) * 10) / 10,
          activity: getActivityLevel(Math.floor(Math.random() * 20) + 70),
          stressLevel: getStressLevel(Math.floor(Math.random() * 20) + 70, 100),
        }));
        
        setLastSync(`Simulé - ${new Date().toLocaleTimeString()}`);
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [braceletStatus]);

  return {
    braceletStatus,
    vitals,
    lastSync,
    connect,
    disconnect,
    scanning,
  };
}