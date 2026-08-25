'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import BottomBar from '@/components/BottomBar';
import Image from 'next/image';

interface MythFactItem {
  id: number;
  myth: string;
  fact: string;
}

const MYTHS_AND_FACTS: MythFactItem[] = [
  {
    id: 1,
    myth: 'Trial volunteers are "guinea pigs"',
    fact: 'Clinical trials follow strict safety guidelines and are monitored by experts who are not part of the trial. Additionally, participating in a clinical trial is completely voluntary and participants can leave it at any time for any reason.',
  },
  {
    id: 2,
    myth: 'All people are represented equally in clinical trials',
    fact: 'In 2020, only 8% of U.S. clinical trial participants were Black and only 11% were Hispanic or Latino, despite both groups making up more of the U.S. population. Increasing representation in clinical trials helps researchers gain a more complete picture of how investigational medicines work across populations.',
  },
  {
    id: 3,
    myth: 'Clinical trials can be extremely expensive for patients',
    fact: 'Before enrolling in a clinical trial, participants receive information about potential costs. In some cases, clinical trial sponsors help cover the costs of participating, such as office visits, tests and clinical trial medicines. Some trials may even help with travel expenses.',
  },
  {
    id: 4,
    myth: 'Clinical trials are only for those with severe health conditions',
    fact: 'Clinical trials can involve people with varying conditions and degrees of illness, including those with mild to severe symptoms or who are at high risk for a disease.',
  },
];

interface MythsFactsScreenProps {
  onHome: () => void;
  onNext: () => void;
}

export default function MythsFactsScreen({ onHome, onNext }: MythsFactsScreenProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <div className="h-full flex flex-col justify-between overflow-hidden select-none">
      <Header onHomeClick={onHome} />

      <div className="py-16 flex-1 flex flex-col items-center overflow-y-auto">
        <h1 className="text-5xl font-bold text-merck-teal text-center">
          Myths &amp; Facts about Clinical Trials
        </h1>

        <div className="w-full max-w-3xl mt-16 flex flex-col gap-3">
          {MYTHS_AND_FACTS.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className="w-full py-5 px-7 flex items-center justify-between gap-4 bg-merck-pastel-mint rounded-2xl text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-xl font-bold text-merck-blue">
                    Myth {index + 1}: {item.myth}
                  </span>

                  <div className={`w-8 h-8 shrink-0 flex items-center justify-center text-merck-teal transition-transform duration-350 ${isOpen ? 'rotate-0' : 'rotate-180'}`}>
                    <svg
                      className="w-6 h-6"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 4L21 19H3L12 4Z" />
                    </svg>
                  </div>
                </button>

                <div
                  className={`grid transition-all duration-300 ease-in-out ${isOpen
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                    }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 py-8 text-lg text-merck-blue">
                      <strong>Fact:</strong> {item.fact}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="w-full max-w-3xl mt-6 flex items-start gap-4 font-bold">
          <Image src="/qr-code.jpg" width={100} height={100} fetchPriority="high" alt="QR code for www.LetsTalkClinicalTrials.com" />
          <div>
            <p>Let&apos;s talk together</p>
            <p>Scan to learn more about clinical trials</p>
            <p>www.LetsTalkClinicalTrials.com</p>
          </div>
        </div>
      </div>

      <BottomBar>
        <button
          type="button"
          onClick={onNext}
          className="px-12 py-6 flex items-center gap-4 bg-transparent border-2 border-transparent-button-border text-white rounded-2xl text-2xl active:scale-95 transition-all"
        >
          Next: Choose Your Word

          <svg
            className="w-12 rotate-180"
            viewBox="0 0 93 45"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M0.878678 19.9706C-0.292892 21.1422 -0.292893 23.0417 0.878677 24.2132L19.9706 43.3051C21.1421 44.4767 23.0416 44.4767 24.2132 43.3051C25.3848 42.1335 25.3848 40.234 24.2132 39.0625L7.24264 22.0919L24.2132 5.12135C25.3848 3.94978 25.3848 2.05028 24.2132 0.87871C23.0416 -0.292864 21.1421 -0.292864 19.9706 0.878709L0.878678 19.9706ZM93 22.0919L93 19.0919L3 19.0919L3 22.0919L3 25.0919L93 25.0919L93 22.0919Z" fill="currentColor" />
          </svg>
        </button>
      </BottomBar>
    </div>
  );
}