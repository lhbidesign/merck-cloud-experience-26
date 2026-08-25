'use client';

import BottomBar from '@/components/BottomBar';
import Header from '@/components/Header';
import { WORD_OPTIONS } from '@/lib/words';
import { useState } from 'react';

export type WordOption = (typeof WORD_OPTIONS)[number];

interface WordScreenProps {
  onHome: () => void;
  onBack: () => void;
  onSubmitSuccess: () => void;
}

export default function WordScreen({
  onHome,
  onBack,
  onSubmitSuccess,
}: WordScreenProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!selectedWord || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ word: selectedWord }),
        signal: AbortSignal.timeout(8000)
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Submission failed');
      }

      onSubmitSuccess();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Please try again.';
      console.error('Submission error:', message);
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-full flex flex-col justify-between bg-white select-none">
      <Header onHomeClick={onHome} />

      <div className="flex-1 flex flex-col items-center justify-center overflow-y-auto">
        <h1 className="text-5xl font-bold text-merck-teal text-center">
          Choose Your Word
        </h1>

        <p className="max-w-164 mt-6 text-2xl text-merck-blue text-center">
          Now that you’ve learned more about clinical trials, which of the
          following would be most important to you when considering
          participation? Please select one.
        </p>

        <div className="mt-6 w-120 flex flex-col gap-3">
          {WORD_OPTIONS.map((word) => {
            const isSelected = selectedWord === word;

            return (
              <button
                key={word}
                type="button"
                onClick={() => setSelectedWord(word)}
                className={`w-full py-4 px-6 flex items-center gap-4 rounded-2xl border text-2xl text-merck-blue text-left font-medium transition-all ${isSelected
                  ? 'bg-merck-cyan border-merck-teal'
                  : 'bg-white border-word-button-border'
                  }`}
              >
                <div
                  className={`w-7 h-7 flex items-center justify-center border-2 rounded-full transition-colors ${isSelected
                    ? 'border-merck-teal bg-merck-teal'
                    : 'border-word-button-border bg-white'
                    }`}
                >
                  {isSelected && (
                    <div className="w-3 h-3 bg-white rounded-full" />
                  )}
                </div>

                <span>{word}</span>
              </button>
            );
          })}
        </div>

        {errorMessage && (
          <p className="mt-3 text-red-600 text-sm font-medium">
            {errorMessage}
          </p>
        )}

        <button
          type="button"
          disabled={!selectedWord || isSubmitting}
          onClick={handleSubmit}
          className="w-120 mt-16 py-5 bg-merck-teal rounded-2xl text-2xl text-white active:scale-95 disabled:opacity-50 transition-all"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>

      <BottomBar>
        <button
          type="button"
          onClick={onBack}
          className="px-12 py-6 flex items-center gap-4 bg-transparent border-2 border-transparent-button-border text-white rounded-2xl text-2xl active:scale-95 transition-all"
        >
          <svg
            className="w-12"
            viewBox="0 0 93 45"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M0.878678 19.9706C-0.292892 21.1422 -0.292893 23.0417 0.878677 24.2132L19.9706 43.3051C21.1421 44.4767 23.0416 44.4767 24.2132 43.3051C25.3848 42.1335 25.3848 40.234 24.2132 39.0625L7.24264 22.0919L24.2132 5.12135C25.3848 3.94978 25.3848 2.05028 24.2132 0.87871C23.0416 -0.292864 21.1421 -0.292864 19.9706 0.878709L0.878678 19.9706ZM93 22.0919L93 19.0919L3 19.0919L3 22.0919L3 25.0919L93 25.0919L93 22.0919Z" fill="currentColor" />
          </svg>

          Back
        </button>
      </BottomBar>
    </div>
  );
}