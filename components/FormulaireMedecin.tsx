// Fichier : components/FormulaireMedecin.tsx

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  SafeAreaView,
} from 'react-native';

// Définit les props que le composant attend (de AcceptInvitationScreen)
interface FormulaireMedecinProps {
  emailPreRempli: string;
  invitationToken: string;
}

export const FormulaireMedecin: React.FC<FormulaireMedecinProps> = ({ emailPreRempli, invitationToken }) => {
  // États pour les champs du formulaire
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmerMotDePasse, setConfirmerMotDePasse] = useState('');

  // États pour la gestion de l'envoi du formulaire
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInscription = async () => {
    // 1. Validation des champs côté client
    if (!nom || !prenom || !telephone || !motDePasse || !confirmerMotDePasse) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (motDePasse !== confirmerMotDePasse) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    // Simple validation pour le numéro de téléphone
    if (!/^\d+$/.test(telephone)) {
        setError("Le numéro de téléphone ne doit contenir que des chiffres.");
        return;
    }

    // 2. Préparation et envoi des données au backend
    setError(null);
    setIsLoading(true);

    try {
      // Assurez-vous que cette URL correspond à votre route API pour l'inscription des médecins
      const response = await fetch('http://192.168.43.249:3000/api/register/medecin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom,
          prenom,
          telephone,
          mot_de_passe: motDePasse,
          token: invitationToken, // Le token est crucial pour que le backend lie le compte à l'invitation
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Une erreur est survenue lors de l'inscription.");
      }

      // 3. Gestion du succès
      Alert.alert(
        "Inscription réussie !",
        "Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter.",
        [{ text: "OK" }] // À l'avenir, vous pourriez naviguer vers l'écran de connexion ici
      );

    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("Une erreur inattendue et inconnue est survenue.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Finaliser votre inscription</Text>
        <Text style={styles.subtitle}>Créez votre compte Médecin pour continuer.</Text>
        
        {/* Email (non modifiable) */}
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={[styles.input, styles.inputDisabled]}
          value={emailPreRempli}
          editable={false}
        />

        {/* Nom et Prénom */}
        <Text style={styles.label}>Nom *</Text>
        <TextInput
          style={styles.input}
          placeholder="Votre nom"
          value={nom}
          onChangeText={setNom}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Prénom *</Text>
        <TextInput
          style={styles.input}
          placeholder="Votre prénom"
          value={prenom}
          onChangeText={setPrenom}
          autoCapitalize="words"
        />

        {/* Téléphone */}
        <Text style={styles.label}>Téléphone *</Text>
        <TextInput
          style={styles.input}
          placeholder="Votre numéro de téléphone"
          value={telephone}
          onChangeText={setTelephone}
          keyboardType="phone-pad"
        />

        {/* Mots de passe */}
        <Text style={styles.label}>Mot de passe *</Text>
        <TextInput
          style={styles.input}
          placeholder="Définir un mot de passe"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
        />

        <Text style={styles.label}>Confirmer le mot de passe *</Text>
        <TextInput
          style={styles.input}
          placeholder="Confirmez le mot de passe"
          value={confirmerMotDePasse}
          onChangeText={setConfirmerMotDePasse}
          secureTextEntry
        />
        
        {/* Affichage des erreurs */}
        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* Bouton d'inscription */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleInscription} 
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Créer mon compte</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    padding: 20,
    flexGrow: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 5,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  inputDisabled: {
    backgroundColor: '#e9e9e9',
    color: '#888',
  },
  button: {
    backgroundColor: '#007BFF', // Bleu pour différencier du formulaire tuteur
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 15,
  },
});