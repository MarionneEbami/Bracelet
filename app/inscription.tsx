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
import { AuthService, RegisterData } from '../services/authService';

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
    main: ['#2ECC71', '#27AE60'],
  },
};

interface FormData {
  nom: string;
  prenom: string;
  age: string;
  email: string;
  braceletCode: string;
  motDePasse: string;
  confirmPassword: string;
}

export default function RegisterScreen() {
  const [formData, setFormData] = useState<FormData>({
    nom: '',
    prenom: '',
    age: '',
    email: '',
    braceletCode: '',
    motDePasse: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isLoading, setIsLoading] = useState(false);

  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    onOk?: () => void;
  }>({ visible: false, title: '', message: '' });

  const router = useRouter();

  const showWebAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
      setAlertConfig({ visible: true, title, message, onOk });
    } else {
      Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
    }
  };

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom.trim()) newErrors.prenom = 'Le prénom est requis';
    
    if (!formData.age.trim()) {
      newErrors.age = "L'âge est requis";
    } else if (isNaN(Number(formData.age)) || Number(formData.age) < 0 || Number(formData.age) > 120) {
      newErrors.age = 'Veuillez entrer un âge valide';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Veuillez entrer un email valide';
    }
    
    if (!formData.braceletCode.trim()) {
      newErrors.braceletCode = 'Le code bracelet est requis';
    } else if (formData.braceletCode.length < 6) {
      newErrors.braceletCode = 'Le code bracelet doit contenir au moins 6 caractères';
    }
    
    if (!formData.motDePasse.trim()) {
      newErrors.motDePasse = 'Le mot de passe est requis';
    } else {
      if (formData.motDePasse.length < 8) {
        newErrors.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères';
      } else if (!/[A-Z]/.test(formData.motDePasse)) {
        newErrors.motDePasse = 'Le mot de passe doit contenir au moins une majuscule';
      } else if (!/[0-9]/.test(formData.motDePasse)) {
        newErrors.motDePasse = 'Le mot de passe doit contenir au moins un chiffre';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.motDePasse)) {
        newErrors.motDePasse = 'Le mot de passe doit contenir au moins un caractère spécial';
      }
    }
    
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Veuillez confirmer votre mot de passe';
    } else if (formData.motDePasse !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const registerData: RegisterData = {
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        age: formData.age.trim(),
        email: formData.email.trim().toLowerCase(),
        braceletCode: formData.braceletCode.trim(),
        mot_de_passe: formData.motDePasse,
        confirm_password: formData.confirmPassword,
      };

      console.log('📤 Envoi des données d\'inscription...');
      const result = await AuthService.register(registerData);

      if (result.success && result.data) {
        await AuthService.saveAuthData(result.data.token, result.data.user);
        
        const message = 'Votre compte a été créé avec succès. Bienvenue !';
        
        showWebAlert('Inscription réussie !', message, () => {
          router.replace('/(tabs)/home');
        });

      } else {
        const errorMsg = result.message || "Une erreur est survenue lors de l'inscription";
        showWebAlert('Erreur', errorMsg);
      }
    } catch (error: any) {
      const errorMsg = error.message || 'Impossible de se connecter au serveur';
      showWebAlert('Erreur de connexion', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const renderInput = (
    field: keyof FormData,
    placeholder: string,
    icon: string,
    iconFamily: 'Ionicons' | 'MaterialIcons' = 'Ionicons',
    keyboardType: 'default' | 'email-address' | 'numeric' = 'default',
    secureTextEntry = false
  ) => {
    const IconComponent = iconFamily === 'Ionicons' ? Ionicons : MaterialIcons;
    const isPasswordField = field === 'motDePasse' || field === 'confirmPassword';
    const showCurrentPassword = field === 'motDePasse' ? showPassword : showConfirmPassword;
    
    return (
      <View style={styles.inputContainer}>
        <View style={[styles.inputWrapper, errors[field] && styles.inputWrapperError]}>
          <View style={styles.iconContainer}>
            <IconComponent
              name={icon as any}
              size={20}
              color={errors[field] ? Colors.error : Colors.autism.primary}
            />
          </View>
          <TextInput
            style={styles.textInput}
            placeholder={placeholder}
            placeholderTextColor={Colors.placeholder}
            value={formData[field]}
            onChangeText={(value) => updateFormData(field, value)}
            keyboardType={keyboardType}
            secureTextEntry={isPasswordField && !showCurrentPassword}
            autoCapitalize={field === 'email' ? 'none' : 'words'}
            autoCorrect={false}
            editable={!isLoading}
          />
          {isPasswordField && (
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => {
                if (field === 'motDePasse') {
                  setShowPassword(!showPassword);
                } else {
                  setShowConfirmPassword(!showConfirmPassword);
                }
              }}
              disabled={isLoading}
            >
              <Ionicons
                name={showCurrentPassword ? 'eye-off' : 'eye'}
                size={20}
                color={Colors.text.secondary}
              />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Messages de validation pour le mot de passe */}
        {field === 'motDePasse' && formData.motDePasse.length > 0 && (
          <View style={styles.passwordValidation}>
            <Text style={[
              styles.validationText,
              formData.motDePasse.length >= 8 && styles.validationSuccess
            ]}>
              {formData.motDePasse.length >= 8 ? '✓ ' : '• '}
              Minimum 8 caractères
            </Text>
            <Text style={[
              styles.validationText,
              /[A-Z]/.test(formData.motDePasse) && styles.validationSuccess
            ]}>
              {/[A-Z]/.test(formData.motDePasse) ? '✓ ' : '• '}
              Une majuscule
            </Text>
            <Text style={[
              styles.validationText,
              /[0-9]/.test(formData.motDePasse) && styles.validationSuccess
            ]}>
              {/[0-9]/.test(formData.motDePasse) ? '✓ ' : '• '}
              Un chiffre
            </Text>
            <Text style={[
              styles.validationText,
              /[!@#$%^&*(),.?":{}|<>]/.test(formData.motDePasse) && styles.validationSuccess
            ]}>
              {/[!@#$%^&*(),.?":{}|<>]/.test(formData.motDePasse) ? '✓ ' : '• '}
              Un caractère spécial
            </Text>
          </View>
        )}
        
        {errors[field] && (
          <Text style={styles.errorText}>{errors[field]}</Text>
        )}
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
              disabled={isLoading}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Inscription</Text>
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
              <Text style={styles.title}>Créer un compte</Text>
              <Text style={styles.subtitle}>Protégez votre enfant avec NeuroWatch</Text>
            </View>

            <View style={styles.formContainer}>
              {renderInput('nom', 'Nom de famille', 'person')}
              {renderInput('prenom', 'Prénom', 'person-outline')}
              {renderInput('age', "Âge de l'enfant", 'calendar', 'Ionicons', 'numeric')}
              {renderInput('email', 'Adresse email', 'mail', 'Ionicons', 'email-address')}
              {renderInput('braceletCode', 'Code du bracelet', 'watch', 'MaterialIcons')}
              {renderInput('motDePasse', 'Mot de passe', 'lock-closed', 'Ionicons', 'default', true)}
              {renderInput('confirmPassword', 'Confirmer le mot de passe', 'lock-closed-outline', 'Ionicons', 'default', true)}

              <View style={styles.infoContainer}>
                <MaterialIcons name="info-outline" size={16} color={Colors.autism.support} />
                <Text style={styles.infoText}>
                  Le code bracelet se trouve au dos de votre dispositif NeuroWatch
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.registerButton, isLoading && styles.buttonDisabled]}
                onPress={handleRegister}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={isLoading ? ['#CCCCCC', '#AAAAAA'] : [Colors.autism.support, Colors.success]}
                  style={styles.buttonGradient}
                >
                  {isLoading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.buttonText}>Inscription en cours...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContent}>
                      <MaterialIcons name="person-add" size={20} color="#FFFFFF" />
                      <Text style={styles.buttonText}>Créer mon compte</Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.loginLinkContainer}>
                <Text style={styles.loginLinkText}>Vous avez déjà un compte ? </Text>
                <TouchableOpacity 
                  onPress={() => router.replace('/connexion')} 
                  disabled={isLoading}
                >
                  <Text style={styles.loginLink}>Se connecter</Text>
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
                    setAlertConfig(prev => ({ ...prev, visible: false }));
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
  container: { flex: 1 },
  safeArea: { flex: 1 },
  keyboardContainer: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.2)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#FFFFFF' },
  placeholder: { width: 40, height: 40 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40, paddingHorizontal: 20 },
  logoContainer: { alignItems: 'center', marginTop: 16, marginBottom: 24 },
  logoCircle: { backgroundColor: '#FFFFFF', padding: 20, borderRadius: 50, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#DDDDDD', textAlign: 'center' },
  formContainer: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  inputContainer: { marginBottom: 16 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderColor: '#E0E0E0', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, backgroundColor: '#F9F9F9' },
  inputWrapperError: { borderColor: '#DC3545' },
  iconContainer: { marginRight: 8 },
  textInput: { flex: 1, height: 48, fontSize: 14, color: '#333333' },
  eyeButton: { padding: 4 },
  passwordValidation: { marginTop: 5, marginLeft: 8 },
  validationText: { fontSize: 12, color: '#666666', marginBottom: 2 },
  validationSuccess: { color: '#28A745', fontWeight: '500' },
  errorText: { color: '#DC3545', fontSize: 12, marginTop: 4, marginLeft: 8 },
  infoContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  infoText: { marginLeft: 6, fontSize: 12, color: '#2ECC71', flex: 1 },
  registerButton: { borderRadius: 12, overflow: 'hidden', marginBottom: 16 },
  buttonGradient: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
  buttonDisabled: { opacity: 0.6 },
  buttonContent: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  loadingContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', marginLeft: 8 },
  loginLinkContainer: { flexDirection: 'row', justifyContent: 'center' },
  loginLinkText: { fontSize: 14, color: '#666666' },
  loginLink: { fontSize: 14, color: '#2ECC71', fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', padding: 20, borderRadius: 8, minWidth: 280, maxWidth: '80%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  modalMessage: { fontSize: 16, marginBottom: 20, textAlign: 'center', lineHeight: 22 },
  modalButton: { backgroundColor: '#27AE60', padding: 12, borderRadius: 6, alignItems: 'center' },
  modalButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});