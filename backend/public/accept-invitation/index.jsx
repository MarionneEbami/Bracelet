import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Linking,
  Animated,
  Easing
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';

// Importez votre service d'authentification
import authService from './services/authService';
// Importez votre service API pour communiquer avec le backend
import { apiRequest, API_CONFIG } from '../constants/api';

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('loading');
  const [invitationData, setInvitationData] = useState(null);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    mot_de_passe: '',
    confirm_password: ''
  });
  const [errors, setErrors] = useState({});
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [token, setToken] = useState(null);

  // Fonction pour récupérer le token d'invitation depuis l'API
  const getInvitationToken = async () => {
    try {
      // Ici vous devriez récupérer le token depuis l'URL ou un autre moyen
      // Pour l'exemple, on simule une réponse
      return { success: true, token: 'token-d-invitation-exemple' };
    } catch (error) {
      console.error('Erreur récupération token:', error);
      throw error;
    }
  };

  // Récupération du token depuis l'API backend
  useEffect(() => {
    const fetchTokenFromAPI = async () => {
      try {
        setIsLoading(true);
        
        // Récupérer le token depuis votre API
        const response = await getInvitationToken();
        
        if (response.success && response.token) {
          setToken(response.token);
          checkInvitation(response.token);
        } else {
          Alert.alert('Erreur', 'Aucun token d\'invitation trouvé');
          setCurrentScreen('error');
        }
      } catch (error) {
        console.error('Erreur de récupération du token:', error);
        Alert.alert('Erreur', 'Impossible de récupérer le token depuis le serveur');
        setCurrentScreen('error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTokenFromAPI();
  }, []);

  const checkInvitation = async (invitationToken) => {
    try {
      setIsLoading(true);
      
      // Utilisation de votre authService pour vérifier l'invitation
      const response = await authService.verifyInvitation(invitationToken);

      if (response && response.success && response.data) {
        // Token valide - les données sont dans response.data
        setInvitationData({
          email: response.data.email,
          role: response.data.role,
          valid: response.data.valid,
          expires_at: response.data.expires_at
        });
        setCurrentScreen('welcome');
        
        // Animation d'entrée
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true
        }).start();
      } else {
        // Token invalide ou expiré
        Alert.alert('Erreur', response?.message || 'L\'invitation est invalide ou a expiré');
        setCurrentScreen('error');
      }
    } catch (error) {
      console.error('Erreur de vérification:', error);
      Alert.alert('Erreur', error.message || 'Impossible de vérifier l\'invitation. Veuillez réessayer.');
      setCurrentScreen('error');
      setIsLoading(false);
    }
  };

  const validateField = (field, value) => {
    const newErrors = {...errors};
    
    switch(field) {
      case 'nom':
      case 'prenom':
        if (!value.trim()) {
          newErrors[field] = 'Ce champ est requis';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'telephone':
        const phoneRegex = /^[0-9+\-\s()]{10,20}$/;
        if (!value.trim()) {
          newErrors[field] = 'Ce champ est requis';
        } else if (!phoneRegex.test(value)) {
          newErrors[field] = 'Numéro de téléphone invalide';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'mot_de_passe':
        validatePassword(value);
        if (!value.trim()) {
          newErrors[field] = 'Le mot de passe est requis';
        } else if (value.length < 8) {
          newErrors[field] = 'Le mot de passe doit contenir au moins 8 caractères';
        } else if (!/[A-Z]/.test(value)) {
          newErrors[field] = 'Le mot de passe doit contenir au moins une majuscule';
        } else if (!/[0-9]/.test(value)) {
          newErrors[field] = 'Le mot de passe doit contenir au moins un chiffre';
        } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
          newErrors[field] = 'Le mot de passe doit contenir au moins un caractère spécial';
        } else {
          delete newErrors[field];
        }
        break;
        
      case 'confirm_password':
        if (value !== formData.mot_de_passe) {
          newErrors[field] = 'Les mots de passe ne correspondent pas';
        } else {
          delete newErrors[field];
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = (password) => {
    setPasswordValidation({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });
  };

  const handleInputChange = (field, value) => {
    setFormData({...formData, [field]: value});
    validateField(field, value);
  };

  const handleSubmit = async () => {
    // Valider tous les champs avant soumission
    const fieldsToValidate = ['nom', 'prenom', 'telephone', 'mot_de_passe', 'confirm_password'];
    let isValid = true;
    
    fieldsToValidate.forEach(field => {
      if (!validateField(field, formData[field])) {
        isValid = false;
      }
    });
    
    if (!isValid) {
      Alert.alert('Erreur', 'Veuillez corriger les erreurs dans le formulaire');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Utilisation de votre authService pour l'inscription des invités
      const result = await authService.registerInvitedUser(
        {
          nom: formData.nom,
          prenom: formData.prenom,
          telephone: formData.telephone,
          email: invitationData?.email || '', // L'email vient de l'invitation
          mot_de_passe: formData.mot_de_passe,
          confirm_password: formData.confirm_password,
          invitation_token: token // Le token d'invitation
        },
        invitationData?.role || 'tuteur' // 'tuteur' ou 'medecin'
      );

      if (result.success) {
        // Inscription réussie
        setCurrentScreen('success');
      } else {
        // Erreur lors de l'inscription
        Alert.alert('Erreur', result.message || 'Une erreur est survenue lors de l\'inscription');
      }
    } catch (error) {
      console.error('Erreur:', error);
      Alert.alert('Erreur', error.message || 'Impossible de se connecter au serveur. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const openStoreLink = (store) => {
    const links = {
      playstore: 'https://play.google.com/store/apps/details?id=com.neurowatch.app',
      appstore: 'https://apps.apple.com/app/idneurowatch'
    };
    
    Linking.openURL(links[store]).catch(err => 
      Alert.alert('Erreur', 'Impossible d\'ouvrir le lien')
    );
  };

  const renderLoadingScreen = () => (
    <View style={[styles.screenContainer, styles.centerContent]}>
      <ActivityIndicator size="large" color="#27AE60" />
      <Text style={styles.loadingText}>Vérification de votre invitation...</Text>
    </View>
  );

  const renderWelcomeScreen = () => (
    <Animated.View style={[styles.screenContainer, {opacity: fadeAnim}]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text style={styles.title}>Bienvenue sur NeuroWatch</Text>
          <Text style={styles.subtitle}>
            Rejoignez notre plateforme dédiée au suivi et à l'accompagnement des enfants. 
            Votre invitation vous donne accès à un espace personnalisé.
          </Text>
          
          <View style={styles.invitationCard}>
            <Text style={styles.invitationLabel}>Invitation pour :</Text>
            {invitationData && (
              <>
                <View style={styles.emailBadge}>
                  <Icon name="envelope" size={12} color="#fff" />
                  <Text style={styles.emailText}>{invitationData.email}</Text>
                </View>
                <View style={styles.roleBadge}>
                  <Icon 
                    name={invitationData.role === 'tuteur' ? 'user-friends' : 'user-md'} 
                    size={12} 
                    color="#fff" 
                  />
                  <Text style={styles.roleText}>
                    {invitationData.role === 'tuteur' ? 'Tuteur' : 'Médecin'}
                  </Text>
                </View>
              </>
            )}
          </View>
          
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => setCurrentScreen('form')}
          >
            <Icon name="user-plus" size={16} color="#fff" />
            <Text style={styles.buttonText}>
              S'inscrire en tant que {invitationData?.role === 'tuteur' ? 'Tuteur' : 'Médecin'}
            </Text>
          </TouchableOpacity>
          
          {invitationData?.role === 'tuteur' && (
            <TouchableOpacity 
              style={styles.secondaryButton}
              onPress={() => {
                // Changer le rôle pour médecin et aller au formulaire
                setInvitationData({...invitationData, role: 'medecin'});
                setCurrentScreen('form');
              }}
            >
              <Icon name="user-plus" size={16} color="#fff" />
              <Text style={styles.buttonText}>S'inscrire en tant que Médecin</Text>
            </TouchableOpacity>
          )}
          
          <View style={styles.downloadSection}>
            <Text style={styles.downloadTitle}>Déjà inscrit ? Téléchargez l'application :</Text>
            <View style={styles.downloadButtons}>
              <TouchableOpacity 
                style={styles.storeButton}
                onPress={() => openStoreLink('playstore')}
              >
                <Icon name="google-play" size={18} color="#fff" />
                <Text style={styles.storeButtonText}>Google Play</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.storeButton}
                onPress={() => openStoreLink('appstore')}
              >
                <Icon name="apple" size={18} color="#fff" />
                <Text style={styles.storeButtonText}>App Store</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );

  const renderFormScreen = () => (
    <View style={styles.screenContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.formHeader}>
            <Icon name="clipboard-list" size={24} color="#fff" />
            <Text style={styles.formTitle}>Formulaire d'inscription</Text>
          </View>
          <Text style={styles.formSubtitle}>Complétez vos informations pour finaliser votre inscription</Text>
          
          {/* Champ Nom */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, errors.nom && styles.inputError]}>
              <Icon name="user" size={16} color="#27AE60" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Votre nom"
                placeholderTextColor="#999"
                value={formData.nom}
                onChangeText={(text) => handleInputChange('nom', text)}
                onBlur={() => validateField('nom', formData.nom)}
              />
            </View>
            {errors.nom && <Text style={styles.errorText}>{errors.nom}</Text>}
          </View>
          
          {/* Champ Prénom */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, errors.prenom && styles.inputError]}>
              <Icon name="user" size={16} color="#27AE60" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Votre prénom"
                placeholderTextColor="#999"
                value={formData.prenom}
                onChangeText={(text) => handleInputChange('prenom', text)}
                onBlur={() => validateField('prenom', formData.prenom)}
              />
            </View>
            {errors.prenom && <Text style={styles.errorText}>{errors.prenom}</Text>}
          </View>
          
          {/* Champ Téléphone */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, errors.telephone && styles.inputError]}>
              <Icon name="phone" size={16} color="#27AE60" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Numéro de téléphone"
                placeholderTextColor="#999"
                value={formData.telephone}
                onChangeText={(text) => handleInputChange('telephone', text)}
                onBlur={() => validateField('telephone', formData.telephone)}
                keyboardType="phone-pad"
              />
            </View>
            {errors.telephone && <Text style={styles.errorText}>{errors.telephone}</Text>}
          </View>
          
          {/* Champ Mot de passe */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, errors.mot_de_passe && styles.inputError]}>
              <Icon name="lock" size={16} color="#27AE60" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Mot de passe (min. 8 caractères)"
                placeholderTextColor="#999"
                value={formData.mot_de_passe}
                onChangeText={(text) => handleInputChange('mot_de_passe', text)}
                onBlur={() => validateField('mot_de_passe', formData.mot_de_passe)}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Icon name={showPassword ? 'eye-slash' : 'eye'} size={16} color="#999" />
              </TouchableOpacity>
            </View>
            {errors.mot_de_passe && <Text style={styles.errorText}>{errors.mot_de_passe}</Text>}
            
            {/* Indicateurs de validation du mot de passe */}
            <View style={styles.validationContainer}>
              <Text style={[
                styles.validationText, 
                passwordValidation.length && styles.validationSuccess
              ]}>
                • Minimum 8 caractères
              </Text>
              <Text style={[
                styles.validationText, 
                passwordValidation.uppercase && styles.validationSuccess
              ]}>
                • Une majuscule
              </Text>
              <Text style={[
                styles.validationText, 
                passwordValidation.number && styles.validationSuccess
              ]}>
                • Un chiffre
              </Text>
              <Text style={[
                styles.validationText, 
                passwordValidation.special && styles.validationSuccess
              ]}>
                • Un caractère spécial
              </Text>
            </View>
          </View>
          
          {/* Confirmation du mot de passe */}
          <View style={styles.inputContainer}>
            <View style={[styles.inputWrapper, errors.confirm_password && styles.inputError]}>
              <Icon name="lock" size={16} color="#27AE60" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Confirmer le mot de passe"
                placeholderTextColor="#999"
                value={formData.confirm_password}
                onChangeText={(text) => handleInputChange('confirm_password', text)}
                onBlur={() => validateField('confirm_password', formData.confirm_password)}
                secureTextEntry={!showConfirmPassword}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Icon name={showConfirmPassword ? 'eye-slash' : 'eye'} size={16} color="#999" />
              </TouchableOpacity>
            </View>
            {errors.confirm_password && <Text style={styles.errorText}>{errors.confirm_password}</Text>}
          </View>
          
          <TouchableOpacity 
            style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Icon name="check-circle" size={16} color="#fff" />
                <Text style={styles.buttonText}>Finaliser l'inscription</Text>
              </>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => setCurrentScreen('welcome')}
          >
            <Icon name="arrow-left" size={16} color="#fff" />
            <Text style={styles.backButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  const renderSuccessScreen = () => (
    <View style={[styles.screenContainer, styles.centerContent]}>
      <Icon name="check-circle" size={80} color="#27AE60" />
      <Text style={styles.successTitle}>Inscription réussie !</Text>
      <Text style={styles.successText}>
        Votre compte a été créé avec succès. Vous pouvez maintenant télécharger l'application et vous connecter.
      </Text>
      
      <TouchableOpacity 
        style={styles.primaryButton}
        onPress={() => openStoreLink('playstore')}
      >
        <Icon name="google-play" size={16} color="#fff" />
        <Text style={styles.buttonText}>Télécharger sur Google Play</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.secondaryButton}
        onPress={() => openStoreLink('appstore')}
      >
        <Icon name="apple" size={16} color="#fff" />
        <Text style={styles.buttonText}>Télécharger sur App Store</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => {
          setCurrentScreen('welcome');
          setFormData({
            nom: '',
            prenom: '',
            telephone: '',
            mot_de_passe: '',
            confirm_password: ''
          });
          setErrors({});
        }}
      >
        <Icon name="redo" size={16} color="#fff" />
        <Text style={styles.backButtonText}>Nouvelle inscription</Text>
      </TouchableOpacity>
    </View>
  );

  const renderErrorScreen = () => (
    <View style={[styles.screenContainer, styles.centerContent]}>
      <Icon name="exclamation-triangle" size={60} color="#DC3545" />
      <Text style={styles.errorTitle}>Erreur de connexion</Text>
      <Text style={styles.errorText}>
        Impossible de se connecter au serveur ou de récupérer le token d'invitation.
      </Text>
      
      <TouchableOpacity 
        style={styles.primaryButton}
        onPress={() => {
          // Réessayer de récupérer le token depuis l'API
          const fetchTokenFromAPI = async () => {
            try {
              setIsLoading(true);
              setCurrentScreen('loading');
              const response = await getInvitationToken();
              
              if (response.success && response.token) {
                setToken(response.token);
                checkInvitation(response.token);
              }
            } catch (error) {
              console.error('Erreur de récupération du token:', error);
              Alert.alert('Erreur', 'Impossible de récupérer le token depuis le serveur');
            } finally {
              setIsLoading(false);
            }
          };
          
          fetchTokenFromAPI();
        }}
      >
        <Icon name="redo" size={16} color="#fff" />
        <Text style={styles.buttonText}>Réessayer</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {currentScreen === 'loading' && renderLoadingScreen()}
      {currentScreen === 'welcome' && renderWelcomeScreen()}
      {currentScreen === 'form' && renderFormScreen()}
      {currentScreen === 'success' && renderSuccessScreen()}
      {currentScreen === 'error' && renderErrorScreen()}
    </View>
  );
};

// Les styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#27AE60',
  },
  screenContainer: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  loadingText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 16,
  },
  invitationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  invitationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
  },
  emailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  emailText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27AE60',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#27AE60',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#219A52',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  downloadSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: 20,
  },
  downloadTitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 16,
  },
  downloadButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  storeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  storeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  formSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    height: 48,
  },
  inputError: {
    borderColor: '#DC3545',
  },
  inputIcon: {
    marginRight: 8,
    color: '#27AE60',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#fff',
  },
  errorText: {
    color: '#DC3545',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
  validationContainer: {
    marginTop: 8,
    marginLeft: 8,
  },
  validationText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 2,
  },
  validationSuccess: {
    color: '#4ade80',
    fontWeight: '500',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#27AE60',
    marginTop: 16,
    marginBottom: 12,
  },
  successText: {
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC3545',
    marginTop: 16,
    marginBottom: 12,
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
});

export default App;