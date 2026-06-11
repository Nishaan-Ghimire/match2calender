import React from 'react';
import { CalendarOff, SlidersHorizontal } from 'lucide-react';
import { Match } from '../types/match';
import { MatchCard } from './MatchCard';

interface MatchListProps {
  matches: Match[];
  selectedIds: number[];
  onToggleMatch: (id: number) => void;
  isLoading: boolean;
  onResetFilters?: () => void;
  nearestUpcomingId?: number;
}

export const MatchList: React.FC<MatchListProps> = ({
  matches,
  selectedIds,
  onToggleMatch,
  isLoading,
  onResetFilters,
  nearestUpcomingId
}) => {
  if (isLoading) {
    // Pulse loading skeletons
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="border border-[#1e1e2e]/80 rounded-2xl p-5 bg-[#12121a] h-60 animate-pulse flex flex-col justify-between"
          >
            <div className="flex items-center gap-2">
              <div className="h-5 w-20 bg-gray-800 rounded-md" />
              <div className="h-5 w-12 bg-gray-905 bg-opacity-40 rounded-md" />
            </div>
            
            <div className="flex justify-center items-center gap-4 my-4">
              <div className="flex flex-col items-center">
                <div className="h-10 w-10 bg-gray-800 rounded-full mb-2" />
                <div className="h-4 w-16 bg-gray-800 rounded-md" />
              </div>
              <div className="h-4 w-6 bg-gray-800 rounded-md" />
              <div className="flex flex-col items-center">
                <div className="h-10 w-10 bg-gray-800 rounded-full mb-2" />
                <div className="h-4 w-16 bg-gray-800 rounded-md" />
              </div>
            </div>

            <div className="h-px bg-gray-800/40 w-full" />
            
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 bg-gray-800 rounded-md" />
              <div className="h-4 w-12 bg-gray-800 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-12 border border-[#1e1e2e]/50 rounded-2xl bg-[#12121a]/30 backdrop-blur-sm max-w-lg mx-auto my-12 animate-fadeInUp">
        <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400 mb-4">
          <CalendarOff className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-gray-100 tracking-tight">No fixtures matched your search</h3>
        <p className="text-sm text-gray-400 mt-2 max-w-sm">
          Try expanding or clearing your filters to explore all 104 matches of the FIFA World Cup 2026.
        </p>
        
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 transition-colors text-white rounded-xl active:scale-95 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Reset All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {matches.map((match, i) => {
        const isSelected = selectedIds.includes(match.id);
        const isNearestUpcoming = match.id === nearestUpcomingId;
        return (
          <MatchCard
            key={match.id}
            match={match}
            index={i}
            isSelected={isSelected}
            onToggle={onToggleMatch}
            isNearestFuture={isNearestUpcoming}
          />
        );
      })}
    </div>
  );
};
