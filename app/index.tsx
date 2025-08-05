// Powered by OnSpace.AI
import { useEffect } from 'react';
import { router } from 'expo-router';

export default function Index() {
  useEffect(() => {
    // Use proper route navigation without leading slash
    router.replace('./splash');
  }, []);

  return null;
}