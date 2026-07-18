import type { EmotionData } from '../types';

interface DetectionParams {
  landmarks: number[][];
  faceSize: number[];
  previousData: EmotionData | null;
}

export const detectEmotion = ({
  landmarks,
  faceSize,
  previousData,
}: DetectionParams): EmotionData => {
  const [width, height] = faceSize;
  const ratio = width / height;
  
  // Calculate facial features
  const eyeDistance = Math.abs(landmarks[1][0] - landmarks[0][0]) / width;
  const mouthWidth = Math.abs(landmarks[3][0] - landmarks[4][0]) / width;
  const eyeHeight = (landmarks[0][1] + landmarks[1][1]) / 2 / height;

  // Enhanced emotion detection logic
  let emotion = 'Neutral';
  let confidence = 0.5;

  // Happy detection
  if (mouthWidth > 0.45 && ratio > 0.85) {
    emotion = 'Happy';
    confidence = Math.min(1, mouthWidth * 1.5);
  }
  // Surprised detection
  else if (eyeDistance > 0.3 && ratio < 0.75) {
    emotion = 'Surprised';
    confidence = Math.min(1, eyeDistance * 2);
  }
  // Sad detection
  else if (eyeHeight > 0.45 && mouthWidth < 0.4) {
    emotion = 'Sad';
    confidence = Math.min(1, (1 - mouthWidth) * 1.2);
  }
  // Angry detection
  else if (eyeDistance < 0.25 && ratio > 0.9) {
    emotion = 'Angry';
    confidence = Math.min(1, (1 - eyeDistance) * 1.5);
  }
  // Neutral state
  else {
    confidence = 0.7;
  }

  // Smooth confidence transitions
  if (previousData && previousData.emotion === emotion) {
    confidence = lerp(previousData.confidence, confidence, 0.3);
  }

  return { emotion, confidence };
};

const lerp = (start: number, end: number, t: number) => {
  return start * (1 - t) + end * t;
};