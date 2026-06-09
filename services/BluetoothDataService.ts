// services/BluetoothDataService.ts
import { BleManager, Device, Characteristic } from 'react-native-ble-plx';

export interface BiometricData {
  // Données cardiaques
  heartRate: number;
  heartRateVariability?: number;
  rrIntervals?: number[];
  
  // Données physiologiques
  temperature: number;
  bloodOxygen?: number;
  stressLevel: number; // 0-100%
  activityLevel: number; // 0-100%
  
  // Données d'activité
  steps: number;
  calories: number;
  distance: number; // en mètres
  
  // État du bracelet
  batteryLevel: number;
  signalStrength: number; // RSSI en dBm
  sensorContact: boolean;
  
  // Métadonnées
  timestamp: number;
  deviceId: string;
  rawData?: string; // Données brutes pour le débogage
}

export interface DeviceInfo {
  id: string;
  name: string;
  localName?: string;
  serviceUUIDs?: string[];
  manufacturerData?: string;
  rssi?: number;
}

class BluetoothDataService {
  private bleManager: BleManager;
  private connectedDevice: Device | null = null;
  private dataCallbacks: ((data: BiometricData) => void)[] = [];
  private errorCallbacks: ((error: string) => void)[] = [];

  // UUIDs standards et personnalisés
  private readonly SERVICE_UUIDS = {
    HEART_RATE: '180d',
    BATTERY: '180f',
    DEVICE_INFO: '180a',
    CUSTOM_SERVICE: '12345678-1234-1234-1234-123456789abc'
  };

  private readonly CHARACTERISTIC_UUIDS = {
    // Standards
    HEART_RATE_MEASUREMENT: '2a37',
    BATTERY_LEVEL: '2a19',
    
    // Personnalisés (doivent correspondre à l'ESP32)
    TEMPERATURE: '2a6e',
    OXYGEN_SATURATION: '2a5f',
    ACTIVITY_LEVEL: '2a73',
    STRESS_LEVEL: '2a76',
    STEP_COUNT: '2a53',
    RAW_DATA: '2a58'
  };

  constructor() {
    this.bleManager = new BleManager();
  }

  // S'abonner aux données biométriques
  subscribeToBiometricData(callback: (data: BiometricData) => void): () => void {
    this.dataCallbacks.push(callback);
    
    // Retourne une fonction de désabonnement
    return () => {
      this.dataCallbacks = this.dataCallbacks.filter(cb => cb !== callback);
    };
  }

  // S'abonner aux erreurs
  subscribeToErrors(callback: (error: string) => void): () => void {
    this.errorCallbacks.push(callback);
    return () => {
      this.errorCallbacks = this.errorCallbacks.filter(cb => cb !== callback);
    };
  }

  // Notifier les callbacks de données
  private notifyDataCallbacks(data: BiometricData) {
    this.dataCallbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in data callback:', error);
      }
    });
  }

  // Notifier les callbacks d'erreur
  private notifyErrorCallbacks(error: string) {
    this.errorCallbacks.forEach(callback => {
      try {
        callback(error);
      } catch (err) {
        console.error('Error in error callback:', err);
      }
    });
  }

  // Connexion au dispositif et abonnement aux données
  async connectAndSubscribe(deviceId: string): Promise<boolean> {
    try {
      console.log('🔗 Connexion au dispositif:', deviceId);
      
      // Connexion
      this.connectedDevice = await this.bleManager.connectToDevice(deviceId);
      await this.connectedDevice.discoverAllServicesAndCharacteristics();
      
      console.log('✅ Services et caractéristiques découverts');

      // S'abonner à toutes les caractéristiques biométriques
      await this.subscribeToAllCharacteristics();
      
      this.notifyErrorCallbacks(''); // Clear errors
      return true;

    } catch (error) {
      const errorMsg = `❌ Erreur de connexion: ${error}`;
      console.error(errorMsg);
      this.notifyErrorCallbacks(errorMsg);
      return false;
    }
  }

  // S'abonner à toutes les caractéristiques
  private async subscribeToAllCharacteristics(): Promise<void> {
    if (!this.connectedDevice) return;

    try {
      // 1. Rythme cardiaque
      await this.subscribeToCharacteristic(
        this.SERVICE_UUIDS.HEART_RATE,
        this.CHARACTERISTIC_UUIDS.HEART_RATE_MEASUREMENT,
        this.parseHeartRateData.bind(this)
      );

      // 2. Niveau de batterie
      await this.subscribeToCharacteristic(
        this.SERVICE_UUIDS.BATTERY,
        this.CHARACTERISTIC_UUIDS.BATTERY_LEVEL,
        this.parseBatteryData.bind(this)
      );

      // 3. Données personnalisées (température, activité, etc.)
      await this.subscribeToCharacteristic(
        this.SERVICE_UUIDS.CUSTOM_SERVICE,
        this.CHARACTERISTIC_UUIDS.TEMPERATURE,
        this.parseTemperatureData.bind(this)
      );

      await this.subscribeToCharacteristic(
        this.SERVICE_UUIDS.CUSTOM_SERVICE,
        this.CHARACTERISTIC_UUIDS.ACTIVITY_LEVEL,
        this.parseActivityData.bind(this)
      );

      await this.subscribeToCharacteristic(
        this.SERVICE_UUIDS.CUSTOM_SERVICE,
        this.CHARACTERISTIC_UUIDS.STRESS_LEVEL,
        this.parseStressData.bind(this)
      );

      console.log('✅ Abonnements aux données activés');

    } catch (error) {
      console.error('❌ Erreur abonnements:', error);
      throw error;
    }
  }

  // Méthode générique pour s'abonner à une caractéristique
  private async subscribeToCharacteristic(
    serviceUUID: string,
    characteristicUUID: string,
    parser: (value: string, deviceId: string) => Partial<BiometricData>
  ): Promise<void> {
    if (!this.connectedDevice) return;

    await this.connectedDevice.monitorCharacteristicForService(
      serviceUUID,
      characteristicUUID,
      (error, characteristic) => {
        if (error) {
          console.error(`❌ Erreur monitoring ${characteristicUUID}:`, error);
          return;
        }

        if (characteristic?.value) {
          try {
            const partialData = parser(characteristic.value, this.connectedDevice!.id);
            this.handleIncomingData(partialData, characteristicUUID);
          } catch (parseError) {
            console.error(`❌ Erreur parsing ${characteristicUUID}:`, parseError);
          }
        }
      }
    );
  }

  // Parser pour le rythme cardiaque
  private parseHeartRateData(base64Value: string, deviceId: string): Partial<BiometricData> {
    const buffer = Buffer.from(base64Value, 'base64');
    const flags = buffer.readUInt8(0);
    
    let offset = 1;
    let heartRate = 0;
    let sensorContact = false;
    let rrIntervals: number[] = [];

    // Format des données (8-bit ou 16-bit)
    if (flags & 0x01) {
      heartRate = buffer.readUInt16LE(offset);
      offset += 2;
    } else {
      heartRate = buffer.readUInt8(offset);
      offset += 1;
    }

    // Contact du capteur
    sensorContact = (flags & 0x06) !== 0;

    // Intervalles RR (optionnel)
    if (flags & 0x10) {
      while (offset < buffer.length) {
        const rrInterval = buffer.readUInt16LE(offset) / 1024.0; // en secondes
        rrIntervals.push(rrInterval);
        offset += 2;
      }
    }

    return {
      heartRate,
      sensorContact,
      rrIntervals: rrIntervals.length > 0 ? rrIntervals : undefined,
      deviceId,
      timestamp: Date.now()
    };
  }

  // Parser pour la température
  private parseTemperatureData(base64Value: string, deviceId: string): Partial<BiometricData> {
    const buffer = Buffer.from(base64Value, 'base64');
    
    // Format: température en Celsius * 100 (pour éviter les floats)
    const temperatureInt = buffer.readInt16LE(0);
    const temperature = temperatureInt / 100.0;

    return {
      temperature,
      deviceId,
      timestamp: Date.now()
    };
  }

  // Parser pour l'activité
  private parseActivityData(base64Value: string, deviceId: string): Partial<BiometricData> {
    const buffer = Buffer.from(base64Value, 'base64');
    
    const activityLevel = buffer.readUInt8(0); // 0-100%
    const steps = buffer.readUInt16LE(1);
    const calories = buffer.readUInt16LE(3);

    return {
      activityLevel,
      steps,
      calories,
      deviceId,
      timestamp: Date.now()
    };
  }

  // Parser pour le stress
  private parseStressData(base64Value: string, deviceId: string): Partial<BiometricData> {
    const buffer = Buffer.from(base64Value, 'base64');
    
    const stressLevel = buffer.readUInt8(0); // 0-100%

    return {
      stressLevel,
      deviceId,
      timestamp: Date.now()
    };
  }

  // Parser pour la batterie
  private parseBatteryData(base64Value: string, deviceId: string): Partial<BiometricData> {
    const buffer = Buffer.from(base64Value, 'base64');
    
    const batteryLevel = buffer.readUInt8(0); // 0-100%

    return {
      batteryLevel,
      deviceId,
      timestamp: Date.now()
    };
  }

  // Agrégation des données partielles
  private lastFullData: BiometricData = this.getDefaultBiometricData();
  
  private handleIncomingData(partialData: Partial<BiometricData>, characteristicUUID: string) {
    // Mettre à jour les données avec les nouvelles valeurs
    this.lastFullData = {
      ...this.lastFullData,
      ...partialData,
      timestamp: Date.now(),
      rawData: `Characteristic: ${characteristicUUID}`
    };

    console.log('📊 Données reçues:', {
      characteristic: characteristicUUID,
      data: partialData,
      fullData: this.lastFullData
    });

    // Notifier les callbacks
    this.notifyDataCallbacks(this.lastFullData);
  }

  private getDefaultBiometricData(): BiometricData {
    return {
      heartRate: 0,
      temperature: 0,
      stressLevel: 0,
      activityLevel: 0,
      steps: 0,
      calories: 0,
      distance: 0,
      batteryLevel: 0,
      signalStrength: 0,
      sensorContact: false,
      timestamp: Date.now(),
      deviceId: this.connectedDevice?.id || 'unknown'
    };
  }

  // Lire les données une fois (au lieu de s'abonner)
  async readBiometricData(): Promise<BiometricData | null> {
    if (!this.connectedDevice) return null;

    try {
      const characteristics = await this.connectedDevice.characteristicsForService(
        this.SERVICE_UUIDS.CUSTOM_SERVICE
      );

      let biometricData: Partial<BiometricData> = {};

      for (const characteristic of characteristics) {
        const value = await characteristic.read();
        if (value?.value) {
          // Parser les données selon l'UUID de la caractéristique
          const parsedData = this.parseCharacteristicData(characteristic.uuid, value.value);
          Object.assign(biometricData, parsedData);
        }
      }

      return {
        ...this.getDefaultBiometricData(),
        ...biometricData,
        timestamp: Date.now()
      };

    } catch (error) {
      console.error('❌ Erreur lecture données:', error);
      return null;
    }
  }

  private parseCharacteristicData(uuid: string, base64Value: string): Partial<BiometricData> {
    // Implémentez le parsing spécifique à chaque UUID
    // Similaire aux méthodes parse*Data ci-dessus
    return {};
  }

  // Déconnexion
  async disconnect(): Promise<void> {
    if (this.connectedDevice) {
      await this.connectedDevice.cancelConnection();
      this.connectedDevice = null;
      this.lastFullData = this.getDefaultBiometricData();
    }
  }

  // Obtenir l'état de connexion
  isConnected(): boolean {
    return this.connectedDevice !== null;
  }

  // Obtenir le dispositif connecté
  getConnectedDevice(): Device | null {
    return this.connectedDevice;
  }
}

export default new BluetoothDataService();