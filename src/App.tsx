import React from 'react';
import EmotionDetector from './components/EmotionDetector';
import { Brain } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Brain className="w-12 h-12 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              Emotion Recognition
            </h1>
          </div>run 
          <p className="text-gray-600 max-w-2xl mx-auto">
            Real-time emotion detection using your webcam and TensorFlow.js. 
            The application analyzes facial expressions to determine your current emotional state.
          </p>
        </header>

        <main>
          <EmotionDetector />
          
          <div className="mt-8 max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              How it works
            </h2>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600">1</span>
                  <span>The application uses your device's camera to capture video in real-time</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600">2</span>
                  <span>TensorFlow.js processes each frame to detect facial landmarks</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600">3</span>
                  <span>The AI model analyzes these landmarks to determine your emotional state</span>
                </li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;