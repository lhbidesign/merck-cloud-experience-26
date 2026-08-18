'use client';

import MerckLogo from '@/components/MerckLogo';
import StepCard from '@/components/StepCard';

interface StartScreenProps {
  onLearnClick: () => void;
  onShareClick: () => void;
}

export default function StartScreen({ onLearnClick, onShareClick }: StartScreenProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center bg-merck-teal">
      <MerckLogo />

      <h1 className="mt-16 text-white text-5xl font-bold">Let&apos;s Talk Trials</h1>

      <div className="mt-24 flex gap-9">
        <StepCard
          variant="teal"
          step="Step 1: Learn"
          title={"Explore\n Myths & Facts"}
          description={"Help better understand\n clinical trials by fighting myths\n with facts."}
          onClick={onLearnClick}
        />

        <StepCard
          variant="white"
          step="Step 2: Share"
          title={"Choose\n your Word"}
          description={"Select one word that describes\n how you feel and add it to our live\n community word cloud."}
          onClick={onShareClick}
        />
      </div>
    </div>
  );
}