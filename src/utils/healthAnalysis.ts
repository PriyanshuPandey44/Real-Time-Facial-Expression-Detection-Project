import type { HealthIndicators } from '../types';

interface AnalysisParams {
  landmarks: number[][];
  faceSize: number[];
  eyeRatio: number;
  emotion: string;
  emotionConfidence: number;
}

export const analyzeHealthIndicators = ({
  landmarks,
  faceSize,
  eyeRatio,
  emotion,
  emotionConfidence,
}: AnalysisParams): HealthIndicators => {
  // Calculate eye strain based on eye ratio and emotion
  const baseEyeStrain = Math.min(10, Math.max(0, Math.round((1 - eyeRatio) * 10)));
  const emotionFactor = emotion === 'Surprised' ? 1.2 : 1;
  const eyeStrain = Math.min(10, baseEyeStrain * emotionFactor);

  // Enhanced fatigue detection
  const eyeHeight = landmarks[0][1] / faceSize[1];
  const blinkFactor = emotion === 'Neutral' ? 1.2 : 1;
  const fatigue = Math.min(10, Math.max(0, Math.round(eyeHeight * 10 * blinkFactor)));

  // Sophisticated stress level calculation
  let stressLevel = 5;
  
  switch (emotion) {
    case 'Happy':
      stressLevel -= 3 * emotionConfidence;
      break;
    case 'Angry':
      stressLevel += 4 * emotionConfidence;
      break;
    case 'Surprised':
      stressLevel += 2 * emotionConfidence;
      break;
    case 'Sad':
      stressLevel += 3 * emotionConfidence;
      break;
  }

  stressLevel = Math.min(10, Math.max(0, stressLevel));

  // Advanced skin tone analysis
  let skinTone: 'pale' | 'normal' | 'flushed' = 'normal';
  
  if (fatigue > 7 || (emotion === 'Sad' && emotionConfidence > 0.7)) {
    skinTone = 'pale';
  } else if (
    stressLevel > 7 || 
    (emotion === 'Angry' && emotionConfidence > 0.7) ||
    (emotion === 'Surprised' && emotionConfidence > 0.8)
  ) {
    skinTone = 'flushed';
  }

  return {
    eyeStrain,
    fatigue,
    stressLevel,
    skinTone,
  };
};

export const getHealthRecommendations = (
  indicators: HealthIndicators,
  emotion: string
): string[] => {
  const recommendations: string[] = [];

  // Eye strain recommendations
  if (indicators.eyeStrain >= 7) {
    recommendations.push(
      'Take frequent breaks using the 20-20-20 rule: Every 20 minutes, look at something 20 feet away for 20 seconds'
    );
    recommendations.push(
      'Consider using blue light filtering glasses or screen filters'
    );
  }

  // Fatigue recommendations
  if (indicators.fatigue >= 6) {
    recommendations.push(
      'Get adequate sleep (7-9 hours) and maintain a consistent sleep schedule'
    );
    recommendations.push(
      'Take short power naps (15-20 minutes) during the day if needed'
    );
  }

  // Stress level recommendations
  if (indicators.stressLevel >= 6) {
    recommendations.push(
      'Practice deep breathing exercises or meditation for stress relief'
    );
    recommendations.push(
      'Consider taking regular breaks for light physical activity'
    );
  }

  // Emotion-based recommendations
  switch (emotion) {
    case 'Angry':
      recommendations.push('Practice anger management techniques');
      recommendations.push('Try progressive muscle relaxation');
      break;
    case 'Sad':
      recommendations.push('Engage in activities you enjoy');
      recommendations.push('Connect with friends or family');
      break;
    case 'Surprised':
      recommendations.push('Take a moment to center yourself');
      recommendations.push('Practice grounding techniques');
      break;
  }

  // Skin-related recommendations
  switch (indicators.skinTone) {
    case 'pale':
      recommendations.push(
        'Check iron levels and consider increasing vitamin D intake'
      );
      break;
    case 'flushed':
      recommendations.push(
        'Monitor blood pressure and practice relaxation techniques'
      );
      break;
  }

  return recommendations.slice(0, 5); // Limit to top 5 most relevant recommendations
};