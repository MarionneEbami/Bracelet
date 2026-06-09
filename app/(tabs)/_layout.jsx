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
        name="analyse"
        options={{
          title: 'Analyse',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="analytics" size={size} color={color} />
          ),
        }}
      />
      
      <Tabs.Screen name="profile" 
      options={ {
        tabBarLabel:'Profile',
         tabBarIcon:({color})=><Ionicons name="person" size={24} color={color} />
       } 
       }/>
      
    </Tabs>
  );
}
