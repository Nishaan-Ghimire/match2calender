import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Download, Trash2, CalendarRange, ChevronUp, ChevronDown, Check, Sparkles } from 'lucide-react';
import { Match } from '../types/match';
import { downloadCalendarICS, generateGoogleCalendarLink } from '../utils/calendarExport';

interface FloatingActionBarProps {
  selectedMatches: Match[];
  onClearAll: () => void;
  onExportSuccess: (message: string, type: 'success' | 'info') => void;
  triggerConfetti: () => void;
}

export const FloatingActionBar: React.FC<FloatingActionBarProps> = ({
  selectedMatches,
  onClearAll,
  onExportSuccess,
  triggerConfetti,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const count = selectedMatches.length;

  // Handle outside clicks to close dropdown
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  if (count === 0) return null;

  const handleDownloadICS = () => {
    setIsDropdownOpen(false);
    onExportSuccess(`Starting calendar download...`, 'info');
    
    // Slight delay of download for smooth UX
    setTimeout(() => {
      const success = downloadCalendarICS(selectedMatches);
      if (success) {
        triggerConfetti();
        onExportSuccess(`Successfully premium exported ${count} match${count > 1 ? 'es' : ''}!`, 'success');
      } else {
        onExportSuccess("Calendar export could not be completed.", "error" as any);
      }
    }, 500);
  };

  const handleAddToGoogle = () => {
    setIsDropdownOpen(false);
    if (count === 1) {
      const link = generateGoogleCalendarLink(selectedMatches[0]);
      window.open(link, '_blank');
      triggerConfetti();
      onExportSuccess("Opened match in Google Calendar!", 'success');
    } else {
      // Opening multiple individual links is blocked by popups, so recommend .ics
      onExportSuccess("Downloading standard .ics package (best for importing multiple matches)!", 'info');
      setTimeout(() => {
        const success = downloadCalendarICS(selectedMatches);
        if (success) {
          triggerConfetti();
          onExportSuccess(`Exported ${count} matches via bulk import .ics!`, 'success');
        }
      }, 800);
    }
  };

  const handleAppleCalendar = () => {
    setIsDropdownOpen(false);
    onExportSuccess("Apple Calendar auto-imports downloaded .ics packages. Initializing download...", 'info');
    setTimeout(() => {
      const success = downloadCalendarICS(selectedMatches);
      if (success) {
        triggerConfetti();
        onExportSuccess(`Exported ${count} match${count > 1 ? 'es' : ''} to Apple Calendar format!`, 'success');
      }
    }, 500);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-[calc(100%-2rem)] max-w-2xl animate-float-up px-1.5 pointer-events-none">
      <div className="pointer-events-auto flex items-center justify-between gap-4 py-3.5 px-4 rounded-2xl backdrop-blur-xl bg-[#12121a]/95 border border-[#2a2a4e] shadow-[0_10px_50px_rgba(0,0,0,0.6)]">
        
        {/* Left side: Count indicator and Clear Action */}
        <div className="flex items-center gap-3">
          <button
            onClick={onClearAll}
            className="p-2 rounded-xl text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all active:scale-95 flex items-center justify-center gap-1.5 text-xs font-medium"
            title="Deselect all matches"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear All</span>
          </button>
          
          <div className="h-6 w-px bg-[#1e1e2e]" />

          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <div className="text-sm font-semibold text-gray-100 font-mono tracking-tight flex items-center gap-1.5">
              <span className="text-emerald-400">{count}</span>
              <span className="text-gray-300 transform font-sans font-medium">Selected</span>
            </div>
          </div>
        </div>

        {/* Right side: Action / Export Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="relative flex items-center h-10 gap-2 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-black bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 rounded-xl hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all cursor-pointer before:absolute before:inset-0 before:bg-white/10 before:opacity-0 hover:before:opacity-100 before:transition-opacity grow-0 overflow-hidden active:scale-98 font-sans"
          >
            {/* Shimmer sweep animation overlay */}
            <div className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:animate-[shimmer_1s_infinite] pointer-events-none" />
            
            <CalendarRange className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden xs:inline">Add to Calendar</span>
            <span className="xs:hidden">Export</span>
            {isDropdownOpen ? (
              <ChevronUp className="w-3.5 h-3.5 ml-0.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
            )}
          </button>

          {/* Premium Dropdown Option Panel */}
          {isDropdownOpen && (
            <div className="absolute right-0 bottom-full mb-3 w-64 rounded-xl border border-[#2a2a4e] bg-[#12121a] p-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-[200]">
              <div className="px-3 py-2 text-[10px] uppercase font-bold text-gray-500 tracking-wider text-center border-b border-[#1e1e2e]/50 mb-1">
                Calendar Exporters
              </div>
              
              <button
                onClick={handleDownloadICS}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-xs text-gray-200 hover:text-white hover:bg-indigo-500/10 rounded-lg transition-colors text-left"
              >
                <Download className="w-4 h-4 text-indigo-400" />
                <div className="flex-1">
                  <p className="font-semibold">Download .ics File</p>
                  <p className="text-[10px] text-gray-400">Works for Outlook, iOS & generic</p>
                </div>
              </button>

              <button
                onClick={handleAddToGoogle}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-xs text-gray-200 hover:text-white hover:bg-yellow-500/10 rounded-lg transition-colors text-left"
              >
                <Calendar className="w-4 h-4 text-[#ea4335]" />
                <div className="flex-1">
                  <p className="font-semibold">Google Calendar</p>
                  <p className="text-[10px] text-gray-400">
                    {count === 1 ? 'Direct single add' : 'Bulk import .ics package'}
                  </p>
                </div>
              </button>

              <button
                onClick={handleAppleCalendar}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-xs text-gray-200 hover:text-white hover:bg-[#ff2d55]/10 rounded-lg transition-colors text-left"
              >
                <Sparkles className="w-4 h-4 text-[#ff2d55]" />
                <div className="flex-1">
                  <p className="font-semibold">Apple / macOS Calendar</p>
                  <p className="text-[10px] text-gray-400">Auto-imports downloaded .ics</p>
                </div>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
