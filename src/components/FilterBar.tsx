import React, { useMemo } from 'react';
import { SearchBox } from './SearchBox';
import { StageFilterPills } from './StageFilterPills';

interface FilterBarProps {
  searchText: string;
  onSearchChange: (text: string) => void;
  selectedStage: string;
  onStageChange: (stage: string) => void;
  selectedGroup: string;
  onGroupChange: (group: string) => void;
  stages: string[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchText,
  onSearchChange,
  selectedStage,
  onStageChange,
  selectedGroup,
  onGroupChange,
  stages
}) => {
  const groups = useMemo(() => {
    return ['All', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  }, []);

  // Show group togglers only if appropriate
  const showGroupSelector = selectedStage === 'All' || selectedStage === 'Group Stage';

  return (
    <div className="flex flex-col gap-5 bg-[#12121a]/40 border border-[#1e1e2e]/40 p-5 rounded-2xl backdrop-blur-sm">
      
      {/* Top Bar: Search and Stage Selector */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Stage Pills */}
        <div className="flex-1 overflow-x-auto">
          <StageFilterPills
            stages={stages}
            selectedStage={selectedStage}
            onSelectStage={onStageChange}
          />
        </div>
        
        {/* Simple Searchbar */}
        <SearchBox value={searchText} onChange={onSearchChange} />
      </div>

      {/* Slide-out Sub Group Selector (Groups A to L) */}
      {showGroupSelector && (
        <div className="pt-3 border-t border-[#1e1e2e]/40 animate-[fadeInUp_0.3s_ease] flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold font-mono">
              Filter by World Cup Group
            </span>
          </div>
          
          <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {groups.map((group) => {
              const isActive = selectedGroup === group;
              return (
                <button
                  key={group}
                  onClick={() => onGroupChange(group)}
                  className={`
                    px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-all duration-200 cursor-pointer
                    ${isActive
                      ? 'bg-gradient-to-br from-[#6c63ff] to-[#4c33df] border-[#6c63ff] text-white shadow-[0_2px_10px_rgba(108,99,255,0.25)]'
                      : 'bg-[#12121a]/80 border-[#1e1e2e] text-gray-400 hover:text-gray-200 hover:border-gray-600'
                    }
                  `}
                >
                  {group === 'All' ? 'All Groups' : `Group ${group}`}
                </button>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
