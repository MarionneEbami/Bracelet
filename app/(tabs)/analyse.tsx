import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Text, Chip, ProgressBar, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function PredictionsScreen() {
  const theme = useTheme();

  const predictionData = {
    riskLevel: 'Faible',
    confidence: 0.87,
    nextAnalysis: '15 minutes',
    factors: [
      { name: 'Rythme cardiaque', impact: 'positive', score: 85 },
      { name: 'Variabilité HRV', impact: 'positive', score: 78 },
      { name: 'Température', impact: 'neutral', score: 65 },
      { name: 'Conductance cutanée', impact: 'attention', score: 45 },
      { name: 'Activité motrice', impact: 'positive', score: 72 },
    ],
  };

  const recommendations = [
    {
      id: 1,
      title: 'Maintenir le calme',
      description: 'L\'environnement actuel favorise la stabilité neurologique',
      icon: 'sentiment-satisfied' as const,
      priority: 'low',
    },
    {
      id: 2,
      title: 'Surveiller l\'hydratation',
      description: 'La conductance cutanée suggère une légère déshydratation',
      icon: 'local-drink' as const,
      priority: 'medium',
    },
    {
      id: 3,
      title: 'Activité physique modérée',
      description: 'Une promenade courte pourrait améliorer la régulation',
      icon: 'directions-walk' as const,
      priority: 'low',
    },
  ];

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'positive': return theme.colors.secondary;
      case 'attention': return '#FF9800';
      case 'critical': return theme.colors.error;
      default: return theme.colors.onSurfaceVariant;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return theme.colors.error;
      case 'medium': return '#FF9800';
      default: return theme.colors.secondary;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'élevé': return theme.colors.error;
      case 'modéré': return '#FF9800';
      default: return theme.colors.secondary;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.surface }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <MaterialIcons name="psychology" size={32} color="#FFFFFF" />
            <Text variant="headlineSmall" style={styles.headerTitle}>
              Analyse IA Prédictive
            </Text>
            <Text variant="bodyMedium" style={styles.headerSubtitle}>
              Détection précoce et recommandations
            </Text>
          </View>
        </LinearGradient>

        {/* Risk Assessment */}
        <View style={styles.content}>
          <Card style={[styles.riskCard, { backgroundColor: getRiskColor(predictionData.riskLevel) }]}>
            <Card.Content>
              <View style={styles.riskContent}>
                <View style={styles.riskLeft}>
                  <Text variant="titleLarge" style={styles.riskTitle}>
                    Risque de Crise
                  </Text>
                  <Text variant="headlineMedium" style={styles.riskLevel}>
                    {predictionData.riskLevel}
                  </Text>
                </View>
                <View style={styles.riskRight}>
                  <MaterialIcons name="psychology" size={48} color="#FFFFFF" />
                  <Text variant="bodyMedium" style={styles.confidence}>
                    Confiance: {Math.round(predictionData.confidence * 100)}%
                  </Text>
                </View>
              </View>
              <View style={styles.nextAnalysis}>
                <MaterialIcons name="schedule" size={16} color="#FFFFFF" />
                <Text variant="bodySmall" style={styles.nextAnalysisText}>
                  Prochaine analyse dans {predictionData.nextAnalysis}
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Analysis Factors */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Facteurs d\'Analyse
          </Text>
          
          {predictionData.factors.map((factor, index) => (
            <Card key={index} style={[styles.factorCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content>
                <View style={styles.factorHeader}>
                  <Text variant="titleMedium" style={styles.factorName}>
                    {factor.name}
                  </Text>
                  <Chip 
                    mode="outlined" 
                    style={[styles.impactChip, { borderColor: getImpactColor(factor.impact) }]}
                    textStyle={{ color: getImpactColor(factor.impact) }}
                  >
                    {factor.impact}
                  </Chip>
                </View>
                <View style={styles.factorScore}>
                  <Text variant="bodySmall" style={[styles.scoreLabel, { color: theme.colors.onSurfaceVariant }]}>
                    Score: {factor.score}/100
                  </Text>
                  <ProgressBar 
                    progress={factor.score / 100} 
                    color={getImpactColor(factor.impact)}
                    style={styles.progressBar}
                  />
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* Recommendations */}
        <View style={styles.content}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Recommandations IA
          </Text>
          
          {recommendations.map((rec) => (
            <Card key={rec.id} style={[styles.recommendationCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content>
                <View style={styles.recommendationHeader}>
                  <MaterialIcons name={rec.icon} size={24} color={getPriorityColor(rec.priority)} />
                  <View style={styles.recommendationText}>
                    <Text variant="titleMedium" style={styles.recommendationTitle}>
                      {rec.title}
                    </Text>
                    <Text variant="bodyMedium" style={[styles.recommendationDescription, { color: theme.colors.onSurfaceVariant }]}>
                      {rec.description}
                    </Text>
                  </View>
                  <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(rec.priority) }]} />
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {/* AI Learning Status */}
        <View style={styles.content}>
          <Card style={[styles.learningCard, { backgroundColor: theme.colors.tertiary }]}>
            <Card.Content>
              <View style={styles.learningContent}>
                <MaterialIcons name="school" size={32} color="#FFFFFF" />
                <View style={styles.learningText}>
                  <Text variant="titleMedium" style={styles.learningTitle}>
                    Apprentissage IA Personnalisé
                  </Text>
                  <Text variant="bodyMedium" style={styles.learningDescription}>
                    Le modèle s\'adapte continuellement à votre profil unique pour améliorer la précision des prédictions.
                  </Text>
                </View>
              </View>
              <View style={styles.learningProgress}>
                <Text variant="bodySmall" style={styles.learningProgressText}>
                  Progression de l\'apprentissage: 73%
                </Text>
                <ProgressBar 
                  progress={0.73} 
                  color="#FFFFFF"
                  style={styles.learningProgressBar}
                />
              </View>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 8,
  },
  headerSubtitle: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: '600',
  },
  riskCard: {
    elevation: 4,
  },
  riskContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  riskLeft: {
    flex: 1,
  },
  riskTitle: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  riskLevel: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 4,
  },
  riskRight: {
    alignItems: 'center',
  },
  confidence: {
    color: '#FFFFFF',
    marginTop: 4,
    fontSize: 12,
  },
  nextAnalysis: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nextAnalysisText: {
    color: '#FFFFFF',
    opacity: 0.9,
  },
  factorCard: {
    marginBottom: 8,
    elevation: 2,
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  factorName: {
    fontWeight: '600',
  },
  impactChip: {
    height: 28,
  },
  factorScore: {
    gap: 6,
  },
  scoreLabel: {
    fontSize: 12,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  recommendationCard: {
    marginBottom: 8,
    elevation: 2,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recommendationText: {
    flex: 1,
  },
  recommendationTitle: {
    fontWeight: '600',
  },
  recommendationDescription: {
    marginTop: 4,
    fontSize: 13,
  },
  priorityIndicator: {
    width: 4,
    height: 32,
    borderRadius: 2,
  },
  learningCard: {
    elevation: 4,
  },
  learningContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  learningText: {
    flex: 1,
  },
  learningTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  learningDescription: {
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
    fontSize: 13,
  },
  learningProgress: {
    gap: 8,
  },
  learningProgressText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  learningProgressBar: {
    height: 4,
    borderRadius: 2,
  },
});