import React from 'react';

interface StageFilterPillsProps {
  stages: string[];
  selectedStage: string;
  onSelectStage: (stage: string) => void;
}

export const StageFilterPills: React.FC<StageFilterPillsProps> = ({
  stages,
  selectedStage,
  onSelectStage,
}) => {
  return (
    <div className="w-full overflow-x-auto pb-1 -mb-1 no-scrollbar flex items-center">
      <div className="flex gap-1.5 p-1 rounded-2xl bg-[#12121a] border border-[#1e1e2e]/60 w-max">
        {stages.map((stage) => {
          const isActive = selectedStage === stage;
          
          return (
            <button
              key={stage}
              onClick={() => onSelectStage(stage)}
              className={`
                relative px-4 py-2 text-xs font-medium rounded-xl transition-all duration-300 whitespace-nowrap cursor-pointer
                ${isActive 
                  ? 'text-white' 
                  : 'text-gray-400 hover:text-gray-200'
                }
              `}
            >
              {stage}
              
              {isActive && (
                <div 
                  className="absolute inset-x-3 bottom-1.5 h-0.5 bg-[#6c63ff] rounded-full animate-[selectPop_0.2s_ease-out]"
                  style={{ transformOrigin: 'center' }}
                />
              )}
              {/* Optional background highlight for active style */}
              {isActive && (
                <span 
                  className="absolute inset-0 bg-white/5 rounded-xl -z-10"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
