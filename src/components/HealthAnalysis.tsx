import React, { useEffect, useRef } from 'react';
import { AlertCircle, Heart, Brain, Sun } from 'lucide-react';
import type { HealthIndicators } from '../types';
import { getHealthRecommendations } from '../utils/healthAnalysis';

interface HealthAnalysisProps {
  emotion: string;
  healthIndicators: HealthIndicators;
}

const HealthAnalysis: React.FC<HealthAnalysisProps> = ({ emotion, healthIndicators }) => {
  const recommendations = getHealthRecommendations(healthIndicators, emotion);
  const prevEmotion = useRef(emotion);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prevEmotion.current !== emotion && containerRef.current) {
      containerRef.current.classList.add('scale-105');
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.classList.remove('scale-105');
        }
      }, 200);
      prevEmotion.current = emotion;
    }
  }, [emotion]);

  const getIndicatorColor = (value: number) => {
    if (value >= 7) return 'text-red-500';
    if (value >= 4) return 'text-yellow-500';
    return 'text-green-500';
  };

  return (
    <div 
      ref={containerRef}
      className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm overflow-hidden transition-transform duration-200 ease-in-out"
    >
      <div className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-500" />
          Health Analysis
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-gray-50 rounded-lg transition-all duration-300">
            <h3 className="font-medium text-gray-700 mb-2">Stress Indicators</h3>
            <div className="space-y-2">
              {Object.entries({
                'Eye Strain': healthIndicators.eyeStrain,
                'Fatigue Level': healthIndicators.fatigue,
                'Stress Level': healthIndicators.stressLevel,
              }).map(([label, value]) => (
                <div key={label} className="flex justify-between items-center">
                  <span>{label}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${getIndicatorColor(value).replace('text-', 'bg-')}`}
                        style={{ width: `${(value / 10) * 100}%` }}
                      />
                    </div>
                    <span className={getIndicatorColor(value)}>
                      {Math.round(value)}/10
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-700 mb-2">Physical Indicators</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span>Skin Tone</span>
                <span className="text-gray-700 capitalize">{healthIndicators.skinTone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Emotional State</span>
                <span className={`text-indigo-600 transition-all duration-300 ${
                  emotion === prevEmotion.current ? '' : 'animate-pulse'
                }`}>
                  {emotion}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-indigo-600" />
            Health Recommendations
          </h3>
          <ul className="space-y-2">
            {recommendations.map((rec, index) => (
              <li 
                key={index} 
                className="flex items-start gap-2 text-gray-600 transition-all duration-300"
                style={{
                  opacity: 1,
                  transform: `translateX(0)`,
                  transition: `all 300ms ${index * 50}ms`,
                }}
              >
                <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 text-sm">
                  {index + 1}
                </span>
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HealthAnalysis;