import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  Globe, 
  Sparkles, 
  Share2, 
  Info, 
  SlidersHorizontal, 
  CheckSquare, 
  CalendarCheck2, 
  HelpCircle,
  HelpCircle as QuestionIcon
} from 'lucide-react';
import confetti from 'canvas-confetti';

import matchesData from './data/matches.json';
import { Match } from './types/match';
import { FilterBar } from './components/FilterBar';
import { MatchList } from './components/MatchList';
import { FloatingActionBar } from './components/FloatingActionBar';
import { useToast, ToastMessage } from './hooks/useToast';
import { ToastContainer } from './components/Toast';

const ALL_MATCHES = matchesData as Match[];

export default function App() {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchText, setSearchText] = useState<string>('');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showShareTooltip, setShowShareTooltip] = useState<boolean>(false);

  const { toasts, showToast, removeToast } = useToast();

  // Load and apply initial selections from URL hash (Share Link feature)
  useEffect(() => {
    // Simulate short loader skeleton before hydration
    const timer = setTimeout(() => {
      setIsLoading(false);
      try {
        const hash = window.location.hash;
        if (hash && hash.length > 1) {
          const ids = hash.substring(1)
            .split(',')
            .map(idStr => parseInt(idStr, 10))
            .filter(id => !isNaN(id) && ALL_MATCHES.some(m => m.id === id));
          
          if (ids.length > 0) {
            setSelectedIds(ids);
            showToast(`Loaded ${ids.length} soccer fixtures from shared link!`, 'success');
          }
        }
      } catch (err) {
        console.error("Failed to parse URL hash matches:", err);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [showToast]);

  // Synchronize selections back to URL Hash for real-time copying and sharing
  useEffect(() => {
    if (isLoading) return;
    try {
      const hashStr = selectedIds.length > 0 ? `#${selectedIds.sort((a,b)=>a-b).join(',')}` : '';
      const currentUrlWithoutHash = window.location.pathname + window.location.search;
      window.history.replaceState(null, '', hashStr ? `${currentUrlWithoutHash}${hashStr}` : currentUrlWithoutHash || '/');
    } catch (err) {
      console.error("Failed to write Selection URL State:", err);
    }
  }, [selectedIds, isLoading]);

  // Available unique stages computed dynamically
  const uniqueStages = useMemo(() => {
    const list = new Set(ALL_MATCHES.map(m => m.stage));
    return ['All', ...Array.from(list)];
  }, []);

  // Compute nearest upcoming match relative to current time (Simulation for June 11, 2026)
  const nearestUpcomingId = useMemo(() => {
    const now = new Date().getTime();
    // Sort all in-future matches relative to currentTime, pick first
    const futureMatches = ALL_MATCHES
      .filter(m => m.home !== 'TBD' && m.away !== 'TBD' && new Date(m.date).getTime() > now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    return futureMatches.length > 0 ? futureMatches[0].id : undefined;
  }, []);

  // Real-time filtering computation
  const filteredMatches = useMemo(() => {
    return ALL_MATCHES.filter((match) => {
      // 1. Stage filter
      if (selectedStage !== 'All' && match.stage !== selectedStage) {
        return false;
      }

      // 2. Group filter (only applicable to Group Stage or when 'All' stage selected)
      if (selectedGroup !== 'All') {
        const stageMatch = selectedStage === 'All' || selectedStage === 'Group Stage';
        if (!stageMatch || match.group !== selectedGroup) {
          return false;
        }
      }

      // 3. Search text match
      if (searchText.trim()) {
        const query = searchText.toLowerCase();
        const homeMatch = match.home.toLowerCase().includes(query);
        const awayMatch = match.away.toLowerCase().includes(query);
        const stadiumMatch = match.stadium.toLowerCase().includes(query);
        const cityMatch = match.city.toLowerCase().includes(query);
        const matchNoMatch = `match ${match.matchNumber}`.includes(query) || `m#${match.matchNumber}`.includes(query);
        
        if (!homeMatch && !awayMatch && !stadiumMatch && !cityMatch && !matchNoMatch) {
          return false;
        }
      }

      return true;
    });
  }, [searchText, selectedStage, selectedGroup]);

  // Handle individual selection toggling
  const handleToggleMatch = (id: number) => {
    setSelectedIds((prev) => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // Select all in current filtered matches
  const handleSelectFiltered = () => {
    const filteredIds = filteredMatches.map(m => m.id);
    setSelectedIds((prev) => {
      // Unify new filtered IDs and keep previous unrelated selections
      const combined = Array.from(new Set([...prev, ...filteredIds]));
      showToast(`Selected all ${filteredIds.length} matching matches!`, 'success');
      return combined;
    });
  };

  // Quick Action: Select all Group Stage fixtures
  const handleSelectAllGroupStage = () => {
    const groupMatches = ALL_MATCHES.filter(m => m.stage === 'Group Stage');
    const groupIds = groupMatches.map(m => m.id);
    setSelectedIds((prev) => {
      const combined = Array.from(new Set([...prev, ...groupIds]));
      showToast(`Selected all ${groupIds.length} Group Stage matches!`, 'success');
      return combined;
    });
  };

  const handleClearAllSelections = () => {
    setSelectedIds([]);
    showToast("Cleared all calendar selections.", "info");
  };

  const handleResetFilters = () => {
    setSearchText('');
    setSelectedStage('All');
    setSelectedGroup('All');
    showToast("Reset search and stage filters.", "info");
  };

  // Copy share URL to clipboard
  const handleShareLink = () => {
    try {
      const shareUrl = window.location.href;
      navigator.clipboard.writeText(shareUrl);
      showToast("Shareable configuration link copied to clipboard!", "success");
      setShowShareTooltip(true);
      setTimeout(() => setShowShareTooltip(false), 3000);
    } catch (err) {
      showToast("Could not copy link automatically.", "error" as any);
    }
  };

  // Confetti Blast Effect
  const triggerConfetti = () => {
    try {
      const duration = 1.5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1100 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // confetty from left and right
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);
    } catch (e) {
      console.warn("Unable to trigger canvas confetti:", e);
    }
  };

  // Selected match objects array for the Floating Action Bar
  const selectedMatches = useMemo(() => {
    return ALL_MATCHES.filter(m => selectedIds.includes(m.id));
  }, [selectedIds]);

  return (
    <div className="relative min-h-screen pb-32 selection:bg-indigo-505 selection:bg-opacity-50 selection:text-white">
      {/* Toast Notifier */}
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Decorative gradient sphere backgrounds */}
      <div className="absolute top-0 left-1/4 -z-50 w-96 h-96 bg-purple-600/10 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] right-1/4 -z-50 w-[500px] h-[500px] bg-indigo-500/5 rounded-full filter blur-[150px] pointer-events-none" />

      {/* Sticky Top Header Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-[#1e1e2e]/50 py-3.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Brand / Emoji Trophy */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 shadow-[0_4px_25px_rgba(108,99,255,0.3)] border border-indigo-400/20">
              <Trophy className="w-5 h-5 text-yellow-300" />
              <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-mono font-black text-black">
                26
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-white leading-tight flex items-center gap-1.5">
                MATCH2CALENDAR<span className="text-xs font-medium text-[#6c63ff] font-mono hidden xs:inline">v2.0</span>
              </span>
              <span className="text-[10px] text-gray-400 font-medium tracking-wider uppercase font-mono hidden sm:inline">
                FIFA WORLD CUP 2026™ — Never miss a Kickoff
              </span>
            </div>
          </div>

          {/* Share Action */}
          <div className="flex items-center gap-3">
            {selectedIds.length > 0 && (
              <div className="relative">
                <button
                  onClick={handleShareLink}
                  className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 transition-all hover:scale-105"
                  title="Copy share link containing your match selections to clipboard"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share Selection</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-1 bg-[#12121a] border border-[#1e1e2e] rounded-xl px-3 py-1.5 text-[11px] font-mono text-gray-400 font-semibold shadow-inner">
              <Globe className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span className="text-gray-300 hidden sm:inline">Local Timezone Enabled</span>
              <span className="text-gray-300 sm:hidden">Local TZ</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 flex flex-col gap-8">
        
        {/* Pitch Hero/Welcome Message Bar */}
        <section className="text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-6 py-4 px-6 md:px-8 bg-gradient-to-r from-[#121222] via-[#12121e] to-[#0a0a0f] border border-[#1e1e2e] rounded-3xl relative overflow-hidden">
          {/* Subtle decoration inside the panel */}
          <div className="absolute top-0 right-0 w-32 h-full bg-indigo-500/5 rotate-12 translate-x-12 scale-150 pointer-events-none" />
          
          <div className="flex flex-col gap-2 relative z-10 max-w-2xl">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Create your dynamic <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-amber-400 to-yellow-400">FIFA World Cup</span> calendar
            </h1>
            <p className="text-sm text-gray-300 leading-relaxed max-w-xl">
              Browse any of the 104 matches, customize filters by stage, country, or host venue, and select the ones you want. Export directly to Google, Apple, or Outlook with <strong className="font-semibold text-emerald-400">zero login</strong> and zero friction.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2 pt-2 border-t border-gray-800 text-xs text-gray-400">
              <span className="flex items-center gap-1.5"><CalendarCheck2 className="w-4 h-4 text-[#6c63ff]" /> 104 Matches</span>
              <span className="text-gray-600">•</span>
              <span>📅 June 11 – July 19, 2026</span>
              <span className="text-gray-600">•</span>
              <span>📍 16 Host Venues across NA</span>
            </div>
          </div>

          {/* Hero Quick Select Tool Block */}
          <div className="flex flex-row md:flex-col items-stretch gap-2.5 flex-shrink-0 relative z-10 self-center w-full md:w-auto">
            <button
              onClick={handleSelectAllGroupStage}
              className="flex-1 md:flex-initial py-3 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-200 bg-[#12121a] hover:bg-[#1e1e2e] border border-[#2a2a4e] transition-all flex items-center justify-center gap-2 hover:border-[#6c63ff]/60 hover:text-white active:scale-95 cursor-pointer"
            >
              <CheckSquare className="w-4 h-4 text-[#6c63ff]" />
              Select All Group Stage
            </button>
            
            {searchText && filteredMatches.length > 0 && (
              <button
                onClick={handleSelectFiltered}
                className="flex-1 md:flex-initial py-3 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-emerald-400 hover:bg-emerald-350 transition-all flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(16,185,129,0.2)] active:scale-95 cursor-pointer font-sans"
              >
                <Sparkles className="w-4 h-4 stroke-[2.5]" />
                Select All ({filteredMatches.length}) Results
              </button>
            )}
          </div>
        </section>

        {/* Real-time Statistics Ribbon */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#12121a]/60 border border-[#1e1e2e]/60 p-4 rounded-2xl">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-bold">Matches Selected</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-extrabold text-white font-mono">{selectedIds.length}</p>
              <p className="text-xs text-indigo-400 font-sans font-medium">/{ALL_MATCHES.length} total</p>
            </div>
          </div>

          <div className="bg-[#12121a]/60 border border-[#1e1e2e]/60 p-4 rounded-2xl">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-bold">Filtered Results</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-extrabold text-white font-mono">{filteredMatches.length}</p>
              <p className="text-xs text-gray-400">showing</p>
            </div>
          </div>

          <div className="bg-[#12121a]/60 border border-[#1e1e2e]/60 p-4 rounded-2xl">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-bold">Group Matches</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-extrabold text-indigo-400 font-mono">60</p>
              <p className="text-xs text-gray-400">stages 1st tier</p>
            </div>
          </div>

          <div className="bg-[#12121a]/60 border border-[#1e1e2e]/60 p-4 rounded-2xl">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-bold">Knockout Brackets</p>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="text-2xl font-extrabold text-amber-500 font-mono">32</p>
              <p className="text-xs text-gray-400">plus 16+8+4+2 series</p>
            </div>
          </div>
        </section>

        {/* Filter Selection Panel */}
        <section className="flex flex-col gap-2">
          <FilterBar
            searchText={searchText}
            onSearchChange={setSearchText}
            selectedStage={selectedStage}
            onStageChange={(st) => {
              setSelectedStage(st);
              setSelectedGroup('All'); // reset group sub-filter when switching stages
            }}
            selectedGroup={selectedGroup}
            onGroupChange={setSelectedGroup}
            stages={uniqueStages}
          />
        </section>

        {/* Matches Grid List */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-100 tracking-tight flex items-center gap-2">
              <span>Match Fixtures List</span>
              <span className="text-xs text-gray-400 font-mono font-normal">({filteredMatches.length} matches found)</span>
            </h2>

            {/* Quick Helper Banner */}
            <div className="text-[11px] text-gray-500 flex items-center gap-1.5 font-sans bg-[#12121a]/50 border border-gray-800/80 rounded-lg px-2.5 py-1">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              <span>Full card is clickable to toggle selection</span>
            </div>
          </div>

          <MatchList
            matches={filteredMatches}
            selectedIds={selectedIds}
            onToggleMatch={handleToggleMatch}
            isLoading={isLoading}
            onResetFilters={handleResetFilters}
            nearestUpcomingId={nearestUpcomingId}
          />
        </section>

      </main>

      {/* Floating Bottom action bar for Calendar Export */}
      <FloatingActionBar
        selectedMatches={selectedMatches}
        onClearAll={handleClearAllSelections}
        onExportSuccess={showToast}
        triggerConfetti={triggerConfetti}
      />

      {/* Page Footer */}
      <footer className="mt-24 border-t border-[#1e1e2e]/60 py-10 px-4 text-center text-xs text-gray-600 bg-[#06060a]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-mono text-[10px] uppercase tracking-wider">
            Match2Calendar FIFA World Cup 2026 Schedule Explorer & Exporter
          </p>
          <p className="text-[11px] text-gray-500">
            This tool generates user-local offline RFC-5545 calendar files. No data is stored, cookies are never generated, and zero login is requested.
          </p>
        </div>
      </footer>
    </div>
  );
}
