'use client';

import { useState } from 'react';
import StartScreen from '@/views/StartScreen';
import WordScreen from '@/views/WordScreen';
import ThanksScreen from '@/views/ThankYouScreen';
import MythsFactsScreen from '@/views/MythsFactsScreen';

type ScreenStep = 'start' | 'myths' | 'word' | 'thanks';

export default function KioskPage() {
  const [currentStep, setCurrentStep] = useState<ScreenStep>('start');

  return (
    <main className="w-full h-dvh overflow-hidden select-none">

      {currentStep === 'start' && (
        <StartScreen
          onLearnClick={() => setCurrentStep('myths')}
          onShareClick={() => setCurrentStep('word')}
        />
      )}

      {currentStep === 'myths' && (
        <MythsFactsScreen
          onHome={() => setCurrentStep('start')}
          onNext={() => setCurrentStep('word')}
        />
      )}

      {currentStep === 'word' && (
        <WordScreen
          onHome={() => setCurrentStep('start')}
          onBack={() => setCurrentStep('start')}
          onSubmitSuccess={() => setCurrentStep('thanks')}
        />
      )}

      {currentStep === 'thanks' && (
        <ThanksScreen
          onRestart={() => setCurrentStep('start')}
        />
      )}

    </main>
  );
}