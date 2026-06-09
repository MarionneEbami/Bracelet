// app/connexion.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AuthService } from '../services/authService';
import { useAuth } from '../contexts/authContext';

// Définition de l'interface pour la réponse de connexion
interface LoginResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    user: any;
  };
}

const Colors = {
  autism: {
    primary: '#27AE60',
    support: '#2ECC71',
  },
  success: '#28A745',
  error: '#DC3545',
  text: {
    primary: '#333333',
    secondary: '#666666',
  },
  placeholder: '#999999',
  gradients: {
    main: ['#2ECC71', '#27AE60'] as [string, string],
  },
};

// Définition des couleurs pour les dégradés
const GradientColors = {
  main: [Colors.gradients.main[0], Colors.gradients.main[1]] as [string, string],
  disabled: ['#CCCCCC', '#AAAAAA'] as [string, string],
  success: [Colors.autism.support, Colors.success] as [string, string],
};

// URL de l'API locale de votre PC
const API_URL = 'https://40eb59b10b68.ngrok-free.app';

// Fonction pour déterminer la route de redirection en fonction du rôle
const getHomeRouteByRole = (role: string): string => {
  switch (role) {
    case 'parent':
      return '/(tabs)/home';
    case 'tuteur':
      return '/(tabs)/home'; // Rediriger vers la même page que parent
    case 'medecin':
      return '/(medecin)/dasboard'; // Aligné avec le fichier existant
    default:
      return '/(tabs)/home';
  }
};

export default function ConnexionScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [role, setRole] = useState<'parent' | 'tuteur' | 'medecin'>('parent');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{email?: string; motDePasse?: string}>({});

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const router = useRouter();

  const validateForm = () => {
    const newErrors: {email?: string; motDePasse?: string} = {};

    if (!email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email invalide';
    }

    if (!motDePasse) {
      newErrors.motDePasse = 'Le mot de passe est requis';
    } else if (motDePasse.length < 6) {
      newErrors.motDePasse = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const showWebAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  // La fonction testConnexionServeur a été supprimée car elle faisait partie des outils de débogage

  const handleConnexion = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      console.log('Tentative de connexion avec:', { email, role });
      
      const timeoutPromise = (new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout: La connexion a pris trop de temps. Vérifiez votre connexion au serveur.')), 15000)
      )) as Promise<never>;
      
      const loginPromise = AuthService.login({
        email: email.trim().toLowerCase(),
        motDePasse: motDePasse,
        role
      });
      
      const result = await Promise.race([loginPromise, timeoutPromise]) as LoginResponse;
      
      console.log('Réponse du serveur:', result);

      if (result.success && result.data) {
        await login(result.data.token, result.data.user);
        const homeRoute = getHomeRouteByRole(role);
        showWebAlert('Succès', `Connexion réussie !\nBienvenue ${role}`, () => {
          // Correction TypeScript ici
          router.replace(homeRoute as Parameters<typeof router.replace>[0]);
        });
      } else {
        showWebAlert('Erreur', result.message || 'Échec de la connexion. Vérifiez vos identifiants.');
      }
    } catch (error: any) {
      console.error('Erreur de connexion complète:', error);
      
      let errorMessage = 'Une erreur est survenue lors de la connexion';
      
      if (error.message?.includes('Network Error') || error.message?.includes('Network request failed')) {
        errorMessage = 'Erreur de connexion au serveur. Vérifiez votre connexion internet.';
      } else if (error.message?.includes('Timeout')) {
        errorMessage = 'Le serveur ne répond pas. Vérifiez que le serveur est démarré et accessible.';
      } else if (error.response?.status === 401) {
        errorMessage = 'Email ou mot de passe incorrect';
      } else if (error.response?.status === 500) {
        errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      showWebAlert('Erreur', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    placeholder: string,
    value: string,
    onChangeText: (text: string) => void,
    icon: string,
    iconFamily: 'Ionicons' | 'MaterialIcons' = 'Ionicons',
    keyboardType: 'default' | 'email-address' | 'numeric' = 'default',
    secureTextEntry = false,
    showEyeIcon = false,
    error?: string
  ) => {
    const IconComponent = iconFamily === 'Ionicons' ? Ionicons : MaterialIcons;
    const hasError = !!error;
    
    return (
      <View style={styles.inputContainer}>
        <View style={[
          styles.inputWrapper,
          hasError && styles.inputError
        ]}>
          <View style={styles.iconContainer}>
            <IconComponent
              name={icon as any}
              size={20}
              color={hasError ? Colors.error : Colors.autism.primary}
            />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder={placeholder}
            placeholderTextColor={Colors.placeholder}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            secureTextEntry={secureTextEntry && !showPassword}
            autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
            autoCorrect={false}
            editable={!loading}
          />
          {showEyeIcon && (
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color={Colors.text.secondary}
              />
            </TouchableOpacity>
          )}
        </View>
        {hasError && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  };

  const BackgroundTouchable = Platform.OS !== 'web' ? (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={StyleSheet.absoluteFillObject} />
    </TouchableWithoutFeedback>
  ) : null;

  return (
    <LinearGradient colors={Colors.gradients.main} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
        >
          {BackgroundTouchable}
          
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              disabled={loading}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Connexion</Text>
            <View style={styles.placeholder} />
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.logoContainer}>
              <View style={styles.logoCircle}>
                <MaterialIcons name="child-care" size={40} color={Colors.autism.primary} />
              </View>
              <Text style={styles.title}>Bienvenue</Text>
              <Text style={styles.subtitle}>Connectez-vous à votre compte NeuroWatch</Text>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.roleSelector}>
                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    role === 'parent' && styles.roleButtonSelected
                  ]}
                  onPress={() => setRole('parent')}
                  disabled={loading}
                >
                  <Text style={role === 'parent' ? styles.roleTextSelected : styles.roleText}>
                    Parent
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    role === 'tuteur' && styles.roleButtonSelected
                  ]}
                  onPress={() => setRole('tuteur')}
                  disabled={loading}
                >
                  <Text style={role === 'tuteur' ? styles.roleTextSelected : styles.roleText}>
                    Tuteur
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleButton,
                    role === 'medecin' && styles.roleButtonSelected
                  ]}
                  onPress={() => setRole('medecin')}
                  disabled={loading}
                >
                  <Text style={role === 'medecin' ? styles.roleTextSelected : styles.roleText}>
                    Médecin
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.roleHint}>
                Rôle sélectionné: {role}
              </Text>

              {renderInput(
                'Adresse email',
                email,
                setEmail,
                'mail',
                'Ionicons',
                'email-address',
                false,
                false,
                errors.email
              )}

              {renderInput(
                'Mot de passe',
                motDePasse,
                setMotDePasse,
                'lock-closed',
                'Ionicons',
                'default',
                true,
                true,
                errors.motDePasse
              )}

              <TouchableOpacity
                style={[styles.registerButton, (loading || !email || !motDePasse) && styles.buttonDisabled]}
                onPress={handleConnexion}
                disabled={loading || !email || !motDePasse}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={loading ? GradientColors.disabled : GradientColors.success}
                  style={styles.buttonGradient}
                >
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.buttonText}>Connexion en cours...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContent}>
                      <MaterialIcons name="login" size={20} color="#FFFFFF" />
                      <Text style={styles.buttonText}>Se connecter</Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.loginLinkContainer}>
                <Text style={styles.loginLinkText}>Vous n'avez pas de compte ? </Text>
                <TouchableOpacity 
                  onPress={() => router.push('/inscription')} 
                  disabled={loading}
                >
                  <Text style={styles.loginLink}>S'inscrire</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {Platform.OS === 'web' && (
          <Modal visible={alertConfig.visible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>{alertConfig.title}</Text>
                <Text style={styles.modalMessage}>{alertConfig.message}</Text>
                <TouchableOpacity 
                  style={styles.modalButton}
                  onPress={() => {
                    alertConfig.onOk?.();
                    setAlertConfig((prevState) => ({ ...prevState, visible: false }));
                  }}
                >
                  <Text style={styles.modalButtonText}>OK</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
    height: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  logoCircle: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 50,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#DDDDDD',
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  roleSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  roleButton: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    minWidth: 80,
    alignItems: 'center',
  },
  roleButtonSelected: {
    backgroundColor: Colors.autism.primary,
    borderColor: Colors.autism.primary,
  },
  roleText: {
    color: '#000',
    fontSize: 12,
  },
  roleTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  roleHint: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 12,
    color: '#666',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#F9F9F9',
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: '#FFF5F5',
  },
  iconContainer: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    height: 48,
    fontSize: 14,
    color: Colors.text.primary,
  },
  eyeButton: {
    padding: 4,
  },
  errorText: {
    color: Colors.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
  registerButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    marginTop: 8,
  },
  buttonGradient: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginLinkText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  loginLink: {
    fontSize: 14,
    color: Colors.autism.support,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    minWidth: 280,
    maxWidth: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 22,
  },
  modalButton: {
    backgroundColor: Colors.autism.primary,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});