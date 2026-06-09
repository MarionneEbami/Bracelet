import { Stack } from 'expo-router';

export default function TutorLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="dashboard" 
        options={{ 
          headerShown: true,
          title: 'Espace Tuteur'
        }} 
      />
    </Stack>
  );
}