// Fichier : components/FormulaireTuteur.tsx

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
  SafeAreaView
} from 'react-native';

// Définit les props que le composant attend de son parent (AcceptInvitationScreen)
interface FormulaireTuteurProps {
  emailPreRempli: string;
  invitationToken: string;
}

export const FormulaireTuteur: React.FC<FormulaireTuteurProps> = ({ emailPreRempli, invitationToken }) => {
  // États pour chaque champ du formulaire
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmerMotDePasse, setConfirmerMotDePasse] = useState('');

  // États pour la gestion de la soumission
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fonction appelée lors de l'appui sur le bouton "S'inscrire"
  const handleInscription = async () => {
    // --- 1. Validation côté client ---
    if (!nom || !prenom || !motDePasse || !confirmerMotDePasse) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (motDePasse !== confirmerMotDePasse) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    // --- 2. Soumission au backend ---
    setError(null);
    setIsLoading(true);

    try {
      // Assurez-vous que l'URL de votre API est correcte
      const response = await fetch('http://192.168.43.249:3000/api/register/tuteur', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom,
          prenom,
          telephone,
          mot_de_passe: motDePasse,
          token: invitationToken, // Le backend utilisera ce token pour trouver et mettre à jour l'invitation
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        // Lance une erreur si la réponse du serveur n'est pas positive
        throw new Error(data.message || "Une erreur est survenue lors de l'inscription.");
      }

      // --- 3. Succès ---
      Alert.alert(
        "Inscription réussie !",
        "Votre compte a été créé. Vous pouvez maintenant vous connecter.",
        [{ text: "OK" }] // Ici, vous pourriez naviguer vers l'écran de connexion
      );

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Finaliser votre inscription</Text>
        <Text style={styles.subtitle}>Créez votre compte Tuteur pour continuer.</Text>
        
        {/* Champ Email (non modifiable) */}
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={[styles.input, styles.inputDisabled]}
          value={emailPreRempli}
          editable={false}
          selectTextOnFocus={false}
        />

        {/* Champs Nom et Prénom */}
        <Text style={styles.label}>Nom *</Text>
        <TextInput
          style={styles.input}
          placeholder="Entrez votre nom"
          value={nom}
          onChangeText={setNom}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Prénom *</Text>
        <TextInput
          style={styles.input}
          placeholder="Entrez votre prénom"
          value={prenom}
          onChangeText={setPrenom}
          autoCapitalize="words"
        />

        {/* Champ Téléphone (optionnel) */}
        <Text style={styles.label}>Téléphone</Text>
        <TextInput
          style={styles.input}
          placeholder="(Optionnel)"
          value={telephone}
          onChangeText={setTelephone}
          keyboardType="phone-pad"
        />

        {/* Champs Mot de passe */}
        <Text style={styles.label}>Mot de passe *</Text>
        <TextInput
          style={styles.input}
          placeholder="Créez un mot de passe"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry // Masque les caractères
        />

        <Text style={styles.label}>Confirmer le mot de passe *</Text>
        <TextInput
          style={styles.input}
          placeholder="Retapez votre mot de passe"
          value={confirmerMotDePasse}
          onChangeText={setConfirmerMotDePasse}
          secureTextEntry
        />
        
        {/* Affichage de l'erreur */}
        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* Bouton de soumission */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleInscription} 
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>S'inscrire</Text>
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
    backgroundColor: '#4CAF50', // Vert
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