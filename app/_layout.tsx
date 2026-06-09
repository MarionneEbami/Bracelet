import { Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { AuthProvider } from '../contexts/authContext';
import { useRouter } from 'expo-router';
import { Linking } from 'react-native';

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    const handleDeepLink = (event: { url: string }) => {
      const { url } = event;
      console.log('Deep link reçu:', url);
      
      if (url.includes('accept-invitation')) {
        try {
          const urlObj = new URL(url);
          const token = urlObj.searchParams.get('token');
          
          if (token) {
            console.log('Token trouvé:', token);
            router.push(`/accept-invitation?token=${token}`);
          }
        } catch (error) {
          console.error('Erreur de traitement du deep link:', error);
        }
      }
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);

    Linking.getInitialURL().then(url => {
      if (url) {
        console.log('App ouverte via deep link:', url);
        handleDeepLink({ url });
      }
    }).catch(error => {
      console.error('Erreur lors de la récupération du URL initial:', error);
    });

    return () => {
      subscription.remove();
    };
  }, [router]);

  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="splash"/>
        <Stack.Screen name="inscription"/>
        <Stack.Screen name="(tabs)"/>
        <Stack.Screen name="(medecin)"/>
        <Stack.Screen name="(tuteur)"/>
        <Stack.Screen name="(auth)"/>
        <Stack.Screen name="accept-invitation"/>
        
      </Stack>
    </AuthProvider>
  );
}