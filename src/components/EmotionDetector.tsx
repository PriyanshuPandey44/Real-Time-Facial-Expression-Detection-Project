import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import * as blazeface from '@tensorflow-models/blazeface';
import { Camera, CameraOff } from 'lucide-react';
import HealthAnalysis from './HealthAnalysis';
import { analyzeHealthIndicators } from '../utils/healthAnalysis';
import { detectEmotion } from '../utils/emotionDetection';
import type { HealthIndicators, EmotionData } from '../types';

const EmotionDetector = () => {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const previousDataRef = useRef<EmotionData | null>(null);
  const [isWebcamOn, setIsWebcamOn] = useState(true);
  const [detector, setDetector] = useState<any>(null);
  const [emotion, setEmotion] = useState<string>('Analyzing...');
  const [confidence, setConfidence] = useState<number>(0);
  const [healthIndicators, setHealthIndicators] = useState<HealthIndicators>({
    eyeStrain: 0,
    fatigue: 0,
    stressLevel: 0,
    skinTone: 'normal',
  });

  useEffect(() => {
    const loadModel = async () => {
      await tf.ready();
      const model = await blazeface.load();
      setDetector(model);
    };
    loadModel();
  }, []);

  const detectEmotions = useCallback(async () => {
    if (
      detector &&
      webcamRef.current &&
      webcamRef.current.video &&
      webcamRef.current.video.readyState === 4
    ) {
      const video = webcamRef.current.video;
      const predictions = await detector.estimateFaces(video, false);

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');

      if (canvas && ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        if (predictions.length > 0) {
          predictions.forEach((prediction: any) => {
            const start = prediction.topLeft;
            const end = prediction.bottomRight;
            const size = [end[0] - start[0], end[1] - start[1]];
            const landmarks = prediction.landmarks;

            // Enhanced face detection visualization
            ctx.strokeStyle = '#4F46E5';
            ctx.lineWidth = 2;
            ctx.strokeRect(start[0], start[1], size[0], size[1]);

            // Animated landmarks
            landmarks.forEach((landmark: number[], index: number) => {
              ctx.beginPath();
              const pulseSize = 2 + Math.sin(Date.now() * 0.01 + index) * 0.5;
              ctx.arc(landmark[0], landmark[1], pulseSize, 0, 2 * Math.PI);
              ctx.fillStyle = `hsla(${(index * 60) % 360}, 70%, 60%, 0.8)`;
              ctx.fill();
            });

            // Enhanced emotion detection
            const emotionData = detectEmotion({
              landmarks,
              faceSize: size,
              previousData: previousDataRef.current,
            });

            // Update emotion only if there's a significant change
            if (
              !previousDataRef.current ||
              emotionData.confidence > previousDataRef.current.confidence + 0.1 ||
              emotionData.emotion !== previousDataRef.current.emotion
            ) {
              setEmotion(emotionData.emotion);
              setConfidence(emotionData.confidence);
              previousDataRef.current = emotionData;
            }

            // Real-time health analysis
            const eyeDistance = Math.abs(landmarks[1][0] - landmarks[0][0]);
            const faceWidth = size[0];
            const eyeRatio = eyeDistance / faceWidth;

            setHealthIndicators(prev => {
              const newIndicators = analyzeHealthIndicators({
                landmarks,
                faceSize: size,
                eyeRatio,
                emotion: emotionData.emotion,
                emotionConfidence: emotionData.confidence,
              });

              return {
                eyeStrain: lerp(prev.eyeStrain, newIndicators.eyeStrain, 0.15),
                fatigue: lerp(prev.fatigue, newIndicators.fatigue, 0.15),
                stressLevel: lerp(prev.stressLevel, newIndicators.stressLevel, 0.15),
                skinTone: newIndicators.skinTone,
              };
            });

            // Draw emotion confidence indicator
            const confidenceHeight = canvas.height * 0.02;
            const confidenceWidth = canvas.width * 0.2;
            const x = canvas.width - confidenceWidth - 20;
            const y = 20;

            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(x, y, confidenceWidth, confidenceHeight);
            ctx.fillStyle = `hsl(${confidence * 120}, 70%, 50%)`;
            ctx.fillRect(x, y, confidenceWidth * confidence, confidenceHeight);
          });
        } else {
          setEmotion('No face detected');
          setConfidence(0);
          setHealthIndicators({
            eyeStrain: 0,
            fatigue: 0,
            stressLevel: 0,
            skinTone: 'normal',
          });
        }
      }
    }
    requestRef.current = requestAnimationFrame(detectEmotions);
  }, [detector]);

  useEffect(() => {
    if (isWebcamOn) {
      requestRef.current = requestAnimationFrame(detectEmotions);
      return () => {
        if (requestRef.current) {
          cancelAnimationFrame(requestRef.current);
        }
      };
    }
  }, [detectEmotions, isWebcamOn]);

  return (
    <div className="space-y-6">
      <div className="relative w-full max-w-2xl mx-auto">
        <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-900">
          {isWebcamOn ? (
            <>
              <Webcam
                ref={webcamRef}
                className="absolute inset-0 w-full h-full object-cover"
                mirrored
                videoConstraints={{
                  facingMode: 'user',
                  frameRate: 60,
                }}
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
              />
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <CameraOff className="w-16 h-16 text-gray-400" />
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => setIsWebcamOn(!isWebcamOn)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {isWebcamOn ? (
              <>
                <CameraOff className="w-5 h-5" />
                Turn Off Camera
              </>
            ) : (
              <>
                <Camera className="w-5 h-5" />
                Turn On Camera
              </>
            )}
          </button>
          <div className="px-4 py-2 bg-gray-100 rounded-lg flex items-center gap-3">
            <span className="font-medium">Emotion:</span>
            <span className={`text-indigo-600 ${
              confidence > 0.7 ? 'font-semibold' : ''
            }`}>
              {emotion}
            </span>
            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${confidence * 100}%`,
                  backgroundColor: `hsl(${confidence * 120}, 70%, 50%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <HealthAnalysis 
        emotion={emotion} 
        confidence={confidence}
        healthIndicators={healthIndicators} 
      />
    </div>
  );
};

// Linear interpolation helper for smooth transitions
const lerp = (start: number, end: number, t: number) => {
  return start * (1 - t) + end * t;
};

export default EmotionDetector;