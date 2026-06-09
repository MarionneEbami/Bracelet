import React, { useState, useEffect } from 'react';
import { View, 
  Text, 
  ActivityIndicator, 
  StyleSheet, 
  Linking, 
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FormulaireTuteur } from '../components/FormulaireTuteur';
import { FormulaireMedecin } from '../components/FormulaireMedecin';

// ⚠️ METTRE À JOUR ICI AVEC VOTRE NOUVELLE URL
const API_URL = 'https://196f879c786e.ngrok-free.app';

interface InvitationData {
  role: 'tuteur' | 'medecin';
  email: string;
}

const AcceptInvitationScreen = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    // Récupérer le token depuis les paramètres de l'URL
    const invitationToken = params.token as string || '';
    setToken(invitationToken);

    if (!invitationToken) {
      setError("Le lien d'invitation est invalide ou le token est manquant.");
      setIsLoading(false);
      return;
    }

    const processInvitation = async () => {
      try {
        setIsLoading(true);
        
        // Vérifier la validité du token
        const verifyResponse = await fetch(
          `${API_URL}/api/verify-invitation?token=${encodeURIComponent(invitationToken)}`
        );
        
        const verifyData = await verifyResponse.json();

        if (!verifyResponse.ok || !verifyData.success) {
          throw new Error(verifyData.message || "Invitation invalide ou expirée.");
        }
        
        // Stocker les informations de l'invitation
        setInvitationData(verifyData.invitation);
        
        // Marquer l'invitation comme "acceptée" dans la BDD
        const acceptResponse = await fetch(`${API_URL}/api/invitation/accept`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token: invitationToken }),
        });

        if (!acceptResponse.ok) {
          console.warn("Avertissement : L'invitation n'a pas pu être marquée comme 'acceptée' sur le serveur.");
        }
        
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("Une erreur inattendue est survenue.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    processInvitation();
  }, [params.token]);

  const handleOpenInBrowser = () => {
    // Ouvrir la version web dans le navigateur
    Linking.openURL(`${API_URL}/accept-invitation?token=${token}`)
      .catch(err => {
        Alert.alert('Erreur', 'Impossible d\'ouvrir le navigateur');
        console.error('Erreur d\'ouverture du navigateur:', err);
      });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.infoText}>Vérification de votre invitation...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Erreur</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity 
            style={styles.button} 
            onPress={() => router.replace('/')}
          >
            <Text style={styles.buttonText}>Retour à l'accueil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Afficher le formulaire approprié
  if (invitationData) {
    if (invitationData.role === 'tuteur') {
      return (
        <FormulaireTuteur 
          emailPreRempli={invitationData.email} 
          invitationToken={token} 
        />
      );
    } else if (invitationData.role === 'medecin') {
      return (
        <FormulaireMedecin 
          emailPreRempli={invitationData.email} 
          invitationToken={token} 
        />
      );
    }
  }

  return (
    <View style={styles.container}>
      <Text>Une erreur inattendue est survenue.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#E8F5E9',
  },
  infoText: {
    marginTop: 10,
    fontSize: 16,
    color: '#1B5E20',
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    width: '100%',
    maxWidth: 400,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  browserButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
});

export default AcceptInvitationScreen;