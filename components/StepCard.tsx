'use client';

interface StepCardProps {
  step: string;
  title: string;
  description: string;
  onClick: () => void;
  variant?: 'teal' | 'white';
  className?: string;
}

export default function StepCard({
  step,
  title,
  description,
  onClick,
  variant = 'teal',
  className = '',
}: StepCardProps) {
  const isTeal = variant === 'teal';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-98 h-106 p-8 flex flex-col items-start justify-end relative rounded-3xl text-left select-none transition-all duration-200 active:scale-95 ${isTeal
        ? 'bg-merck-dark-teal text-white'
        : 'bg-white text-merck-blue'
        } ${className}`}
    >
      {/* Top-Right Arrow Action Icon */}
      <svg
        className="absolute top-8 right-8 w-22 h-22 transition-transform duration-200 group-active:translate-x-0.5 group-active:-translate-y-0.5"
        viewBox="0 0 89 89"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="88.0383" height="88.0383" rx="44.0191" fill={isTeal ? 'white' : 'var(--merck-super-light-teal)'} />
        <rect
          x="0.687799"
          y="0.687799"
          width="86.6627"
          height="86.6627"
          rx="43.3313"
          stroke="white"
          strokeOpacity="0.43"
          strokeWidth="1.3756"
        />
        <path
          d="M57.7831 49.5215C58.1479 49.5215 58.4978 49.3766 58.7558 49.1186C59.0138 48.8607 59.1587 48.5108 59.1587 48.1459V30.2632C59.1587 29.8983 59.0138 29.5485 58.7558 29.2905C58.4978 29.0325 58.1479 28.8876 57.7831 28.8876H39.9003C39.5355 28.8876 39.1856 29.0325 38.9276 29.2905C38.6697 29.5485 38.5247 29.8983 38.5247 30.2632C38.5247 30.628 38.6697 30.9779 38.9276 31.2359C39.1856 31.4938 39.5355 31.6388 39.9003 31.6388H54.4679L29.2945 56.7985C29.1655 56.9263 29.0632 57.0785 28.9934 57.2461C28.9235 57.4137 28.8876 57.5935 28.8876 57.7751C28.8876 57.9567 28.9235 58.1365 28.9934 58.3042C29.0632 58.4718 29.1655 58.6239 29.2945 58.7518C29.4224 58.8807 29.5745 58.9831 29.7421 59.0529C29.9098 59.1228 30.0896 59.1587 30.2711 59.1587C30.4527 59.1587 30.6325 59.1228 30.8002 59.0529C30.9678 58.9831 31.1199 58.8807 31.2478 58.7518L56.4075 33.5784V48.1459C56.4075 48.5108 56.5524 48.8607 56.8104 49.1186C57.0684 49.3766 57.4183 49.5215 57.7831 49.5215Z"
          fill="black"
        />
      </svg>

      {/* Content Container */}
      <span className="text-2xl text-left font-medium">{step}</span>
      <span className="mt-1 text-3xl text-left whitespace-pre-line">{title}</span>
      <span className="mt-6 text-lg text-left whitespace-pre-line">{description}</span>
    </button>
  );
}