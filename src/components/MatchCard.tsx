import React, { useEffect, useState, useMemo } from 'react';
import { MapPin, Trophy, Calendar, Check } from 'lucide-react';
import { Match } from '../types/match';
import { getFlagEmoji } from '../utils/flagEmoji';
import { formatLocalTime, formatMatchShortDate, formatMatchTimeOnly } from '../utils/formatDate';

interface MatchCardProps {
  match: Match;
  index: number;
  isSelected: boolean;
  onToggle: (id: number) => void;
  isNearestFuture?: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  index,
  isSelected,
  onToggle,
  isNearestFuture = false
}) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  
  const homeFlag = getFlagEmoji(match.home);
  const awayFlag = getFlagEmoji(match.away);
  const isTBD = match.home === 'TBD' || match.away === 'TBD';

  // Calculate live countdown timer for upcoming matches
  useEffect(() => {
    if (isTBD) return;

    const matchDate = new Date(match.date).getTime();
    
    const updateCountdown = () => {
      const now = new Date().getTime();
      const diff = matchDate - now;

      if (diff <= 0) {
        setTimeLeft('Started');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      let parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (days > 0 || hours > 0) parts.push(`${hours}h`);
      parts.push(`${minutes}m`);

      setTimeLeft(parts.join(' '));
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000); // update every minute

    return () => clearInterval(interval);
  }, [match.date, isTBD]);

  const animationDelay = useMemo(() => {
    // Keep animations snappy by looping index delays (max 20 cards delayed)
    return `${(index % 16) * 60}ms`;
  }, [index]);

  // Stage Badge Coloring
  const stageStyles = useMemo(() => {
    const stage = match.stage.toLowerCase();
    if (stage.includes('group')) {
      return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
    } else if (stage.includes('32') || stage.includes('16')) {
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    } else if (stage.includes('quarter')) {
      return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
    } else if (stage.includes('semi')) {
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
    } else if (stage.includes('final') && !stage.includes('semi')) {
      return 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-300 border border-yellow-500/40 font-semibold shadow-[0_0_15px_rgba(234,179,8,0.15)]';
    }
    return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
  }, [match.stage]);

  return (
    <div
      onClick={() => onToggle(match.id)}
      style={{ animationDelay }}
      className={`
        relative overflow-hidden cursor-pointer rounded-2xl border transition-all duration-300 select-none flex flex-col justify-between p-5 bg-[#12121a] animate-fadeInUp opacity-0 h-full
        ${isSelected 
          ? 'border-emerald-500 bg-[#141d1a]/90 ring-1 ring-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.15)]' 
          : 'border-[#1e1e2e]/80 hover:border-indigo-500/40 hover:translate-y-[-4px] hover:shadow-[0_0_20px_rgba(108,99,255,0.15)] hover:bg-[#151522]'
        }
        ${isTBD ? 'opacity-85' : ''}
      `}
    >
      {/* Selection Checkbox Pill in Top Right */}
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <div 
          className={`
            w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-300
            ${isSelected 
              ? 'bg-emerald-500 border-emerald-400 scale-100 animate-select-pop' 
              : 'border-gray-600 bg-black/20 hover:border-gray-400'
            }
          `}
        >
          {isSelected && <Check className="w-3.5 h-3.5 text-black stroke-[3]" />}
        </div>
      </div>

      {/* Card Header: Group Stage / Trophy */}
      <div className="flex items-center gap-2 mb-4">
        <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-md font-medium ${stageStyles}`}>
          {match.stage === 'Group Stage' ? `Group ${match.group}` : match.stage}
        </span>
        <span className="text-[10px] text-gray-500 font-mono">
          M#{match.matchNumber}
        </span>
        
        {isNearestFuture && !isTBD && (
          <span className="animate-pulse flex h-2 w-2 rounded-full bg-amber-500" />
        )}
      </div>

      {/* Teams Section */}
      <div className="my-3 flex flex-col justify-center items-center gap-3 text-center grow">
        <div className="flex items-center justify-center gap-3 w-full">
          {/* Home Team */}
          <div className="flex flex-col items-center flex-1 justify-center min-w-0">
            <span className="text-3xl md:text-4xl mb-1 filter drop-shadow select-none">
              {homeFlag}
            </span>
            <span className={`text-base font-bold text-gray-100 tracking-tight leading-tight w-full truncate ${isTBD ? 'text-gray-400 font-normal italic' : ''}`}>
              {match.home}
            </span>
          </div>

          {/* VS Divider */}
          <div className="flex flex-col items-center justify-center px-2">
            <span className="text-[10px] font-mono font-semibold tracking-widest text-[#6c63ff]/80 bg-[#6c63ff]/10 px-2 py-0.5 rounded-full border border-[#6c63ff]/20">
              VS
            </span>
          </div>

          {/* Away Team */}
          <div className="flex flex-col items-center flex-1 justify-center min-w-0">
            <span className="text-3xl md:text-4xl mb-1 filter drop-shadow select-none">
              {awayFlag}
            </span>
            <span className={`text-base font-bold text-gray-100 tracking-tight leading-tight w-full truncate ${isTBD ? 'text-gray-400 font-normal italic' : ''}`}>
              {match.away}
            </span>
          </div>
        </div>
      </div>

      {/* Metadata Footer */}
      <div className="mt-4 pt-4 border-t border-[#1e1e2e]/60 flex flex-col gap-2.5">
        {/* Dynamic Countdown Ribbon */}
        {timeLeft && timeLeft !== 'Started' && !isTBD && (
          <div className="flex items-center justify-between bg-amber-500/5 rounded-lg py-1.5 px-2.5 border border-amber-500/10 mt-1">
            <span className="text-[10px] text-amber-400/80 uppercase tracking-wider font-semibold flex items-center gap-1.5 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Starts in
            </span>
            <span className="text-xs text-amber-300 font-mono font-bold">
              {timeLeft}
            </span>
          </div>
        )}

        {/* Kickoff Date & Time */}
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-indigo-400/80" />
            <span>{formatMatchShortDate(match.date)}</span>
          </div>
          <div className="font-mono text-gray-300 bg-[#0a0a0f] px-2 py-0.5 rounded border border-[#1e1e2e]">
            {formatMatchTimeOnly(match.date)}
          </div>
        </div>

        {/* Venue Map/City Tooltip container */}
        <div className="group/venue relative flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors pt-0.5">
          <MapPin className="w-3.5 h-3.5 text-rose-400/80" />
          <span className="truncate">{match.stadium}</span>
          
          {/* Custom Tooltip */}
          {match.city !== 'TBD' && (
            <div className="absolute bottom-6 left-0 scale-0 group-hover/venue:scale-100 transition-all duration-200 origin-bottom-left z-[50] bg-[#12121e] border border-gray-700/80 text-xs text-gray-100 px-3 py-1.5 rounded-xl shadow-xl w-48 flex flex-col gap-0.5 pointer-events-none">
              <span className="font-semibold text-gray-200 flex items-center gap-1">
                <span>{match.city}</span>
                <span>{match.country === 'Mexico' ? '🇲🇽' : match.country === 'Canada' ? '🇨🇦' : '🇺🇸'}</span>
              </span>
              <span className="text-[10px] text-gray-400 font-sans">{match.stadium}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
