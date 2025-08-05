import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Colors } from '../constants/Colors';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideUpAnim = useRef(new Animated.Value(50)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const heartbeatAnim = useRef(new Animated.Value(1)).current;
  const logoFadeAnim = useRef(new Animated.Value(0)).current;
  const logoScaleAnim = useRef(new Animated.Value(0.5)).current;

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Séquence d'animation d'entrée
    const animationSequence = Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(slideUpAnim, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ]),
      // Animation du logo après l'entrée principale
      Animated.parallel([
        Animated.timing(logoFadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(logoScaleAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    ]);

    // Animations continues
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
      ]),
    );

    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, { toValue: 1, duration: 8000, useNativeDriver: true }),
    );

    const heartbeatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(heartbeatAnim, { toValue: 1.1, duration: 600, useNativeDriver: true }),
        Animated.timing(heartbeatAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    );

    animationSequence.start();
    pulseAnimation.start();
    rotateAnimation.start();
    heartbeatAnimation.start();

    const timer = setTimeout(() => setIsLoaded(true), 2500);
    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, slideUpAnim, pulseAnim, rotateAnim, heartbeatAnim, logoFadeAnim, logoScaleAnim]);

  const handleConnect = useCallback(() => {
    console.log('🔵 Bouton Connecter le Bracelet cliqué → navigation vers inscription');
    try {
      router.push('./inscription');
    } catch (e) {
      console.warn('router.push a échoué, tentative replace:', e);
      router.replace('./inscription');
    }
  }, [router]);

  const rotateInterpolation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient colors={['#2E8B57', '#32CD32', '#228B22']} style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Illustration principale avec logo */}
        <Animated.View
          style={[
            styles.imageContainer,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          <View style={styles.mainCircle}>
            {/* Éléments décoratifs existants */}
            <View style={styles.decorativeCircle1} />
            <View style={styles.decorativeCircle2} />
            <View style={styles.decorativeCircle3} />

            {/* Logo principal avec animations */}
            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: logoFadeAnim,
                  transform: [
                    { scale: Animated.multiply(logoScaleAnim, pulseAnim) }
                  ],
                },
              ]}
            >
              {/* Logo par défaut - remplacez par votre propre logo */}
              <View style={styles.defaultLogo}>
                <MaterialIcons name="watch" size={48} color={Colors.primary} />
                <View style={styles.logoTextContainer}>
                  <Text style={styles.logoText}>NeuroWatch</Text>
                </View>
              </View>
              
              {/* Pour utiliser une image personnalisée, décommentez et remplacez l'URL */}
              {/* 
              <Image
                source={{ uri: 'https://votre-domaine.com/votre-logo.png' }}
                style={styles.logoImage}
                contentFit="contain"
                transition={300}
              />
              */}
              
              {/* Pour utiliser une image locale du projet, utilisez cette syntaxe */}
              {/*
              <Image
                source={require('../assets/images/logo.png')}
                style={styles.logoImage}
                contentFit="contain"
                transition={300}
              />
              */}
            </Animated.View>

            {/* Éléments IA rotatifs */}
            <Animated.View
              style={[styles.aiElementsContainer, { transform: [{ rotate: rotateInterpolation }] }]}
            >
              <View style={[styles.aiElement, styles.aiElement1]}>
                <MaterialIcons name="psychology" size={16} color="#4ECDC4" />
              </View>
              <View style={[styles.aiElement, styles.aiElement2]}>
                <MaterialIcons name="sensors" size={14} color="#45B7D1" />
              </View>
              <View style={[styles.aiElement, styles.aiElement3]}>
                <Ionicons name="pulse" size={12} color="#FFA07A" />
              </View>
              <View style={[styles.aiElement, styles.aiElement4]}>
                <MaterialIcons name="health-and-safety" size={14} color="#98D8C8" />
              </View>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Contenu textuel */}
        <Animated.View
          style={[
            styles.content,
            { opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] },
          ]}
        >
          <View style={styles.titleContainer}>
            <Text style={styles.appTitle}>NeuroWatch</Text>
            <Text style={styles.appSubtitle}>Bracelet Intelligent IA</Text>
            <Text style={styles.description}>
              Protection et surveillance bienveillante pour votre enfant
            </Text>
          </View>

          <View style={styles.featuresContainer}>
            <Animated.View style={[styles.feature, { transform: [{ scale: fadeAnim }] }]}>
              <View style={styles.featureIcon}>
                <MaterialIcons name="psychology" size={24} color="#4ECDC4" />
              </View>
              <Text style={styles.featureText}>IA Prédictive</Text>
            </Animated.View>

            <Animated.View style={[styles.feature, { transform: [{ scale: fadeAnim }] }]}>
              <View style={styles.featureIcon}>
                <MaterialIcons name="favorite" size={24} color="#FF6B6B" />
              </View>
              <Text style={styles.featureText}>Surveillance 24/7</Text>
            </Animated.View>

            <Animated.View style={[styles.feature, { transform: [{ scale: fadeAnim }] }]}>
              <View style={styles.featureIcon}>
                <Ionicons name="notifications" size={24} color="#FFA07A" />
              </View>
              <Text style={styles.featureText}>Alertes Précoces</Text>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Bouton de connexion */}
        <Animated.View
          style={[
            styles.buttonContainer,
            { opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] },
          ]}
        >
          {isLoaded && (
            <TouchableOpacity
              style={styles.connectButton}
              onPress={handleConnect}
              activeOpacity={0.8}
              hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
            >
              <LinearGradient colors={['#4ECDC4', '#44A08D']} style={styles.buttonGradient}>
                <MaterialIcons name="bluetooth-connected" size={24} color="#FFFFFF" />
                <Text style={styles.buttonText}>Connecter le Bracelet</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}

          <Text style={styles.helpText}>
            Assurez-vous que le bracelet est à proximité de votre téléphone
          </Text>
        </Animated.View>

        {/* Éléments décoratifs flottants */}
        <View style={styles.backgroundElements} pointerEvents="none">
          <Animated.View
            style={[
              styles.floatingElement,
              styles.element1,
              { transform: [{ rotate: rotateInterpolation }, { scale: pulseAnim }] },
            ]}
          />
          <Animated.View
            style={[
              styles.floatingElement,
              styles.element2,
              { transform: [{ rotate: rotateInterpolation }, { scale: fadeAnim }] },
            ]}
          />
          <Animated.View
            style={[
              styles.floatingElement,
              styles.element3,
              { transform: [{ rotate: rotateInterpolation }, { scale: heartbeatAnim }] },
            ]}
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  imageContainer: { alignItems: 'center', marginTop: 20 },
  mainCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
    position: 'relative',
    overflow: 'hidden',
  },
  logoContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },
  defaultLogo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    position: 'relative',
  },
  logoTextContainer: {
    position: 'absolute',
    bottom: 8,
    backgroundColor: 'rgba(78, 205, 196, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  logoText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  logoImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    top: 20,
    left: 20,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    bottom: 30,
    right: 30,
  },
  decorativeCircle3: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 160, 122, 0.1)',
    top: 50,
    right: 20,
  },
  aiElementsContainer: { 
    position: 'absolute', 
    width: 260, 
    height: 260, 
    borderRadius: 130, 
    zIndex: 2 
  },
  aiElement: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  aiElement1: { top: 0, left: '50%', marginLeft: -16 },
  aiElement2: { right: 0, top: '50%', marginTop: -16 },
  aiElement3: { bottom: 0, left: '50%', marginLeft: -16 },
  aiElement4: { left: 0, top: '50%', marginTop: -16 },
  content: { alignItems: 'center', flex: 1, justifyContent: 'center', marginTop: 30 },
  titleContainer: { alignItems: 'center', marginBottom: 40 },
  appTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  appSubtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.8,
  },
  description: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 30,
    fontStyle: 'italic',
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: 10,
  },
  feature: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 16,
    minWidth: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  featureText: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: '#FFFFFF', 
    textAlign: 'center' 
  },
  buttonContainer: { 
    alignItems: 'center', 
    width: '100%', 
    marginBottom: 20, 
    zIndex: 10 
  },
  connectButton: {
    width: '100%',
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 30,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 12,
    letterSpacing: 0.5,
  },
  helpText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  backgroundElements: { 
    position: 'absolute', 
    width: '100%', 
    height: '100%', 
    zIndex: 0 
  },
  floatingElement: {
    position: 'absolute',
    borderRadius: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  element1: { width: 100, height: 100, top: height * 0.1, right: -50 },
  element2: { width: 60, height: 60, bottom: height * 0.3, left: -30 },
  element3: { width: 80, height: 80, top: height * 0.6, right: width * 0.1 },
});