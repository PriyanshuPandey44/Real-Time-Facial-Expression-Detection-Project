export interface HealthIndicators {
  eyeStrain: number;
  fatigue: number;
  stressLevel: number;
  skinTone: 'pale' | 'normal' | 'flushed';
}

export interface EmotionData {
  emotion: string;
  confidence: number;
}