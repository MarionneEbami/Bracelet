import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
export default function TabLayout() {
  return (
    <Tabs screenOptions={{headerShown:false}}>
      <Tabs.Screen name="home" 
       options={ {
        tabBarLabel:'Home',
         tabBarIcon:({color})=><Ionicons name="home" 
         size={24} color={color} />
       } 
       }
       />
       <Tabs.Screen
        name="monitoring"
        options={{
          title: 'Monitoring',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="monitor-heart" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="predictions"
        options={{
          title: 'Prédictions',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="psychology" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alertes',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="notifications" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen name="profile" 
      options={ {
        tabBarLabel:'Profile',
         tabBarIcon:({color})=><Ionicons name="people-circle" size={24} color={color} />
       } 
       }/>
      <Tabs.Screen name="explore" 
      options={ {
        tabBarLabel:'Explore',
         tabBarIcon:({color})=><Ionicons name="search" size={24} color={color} />
       } 
       }/>
    </Tabs>
  );
}
