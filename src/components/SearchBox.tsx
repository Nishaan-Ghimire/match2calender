import React, { useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBoxProps {
  value: string;
  onChange: (val: string) => void;
}

export const SearchBox: React.FC<SearchBoxProps> = ({ value, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="relative flex items-center justify-start w-full md:w-auto">
      <div 
        className="
          flex items-center gap-2 px-3.5 h-11 rounded-2xl border bg-[#12121a] transition-all duration-300 w-full
          border-[#1e1e2e] focus-within:border-[#6c63ff] focus-within:ring-2 focus-within:ring-[#6c63ff]/20
          md:w-60 md:focus-within:w-72
        "
      >
        <Search className="w-4 h-4 text-gray-500 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search team, stadium, or city..."
          className="bg-transparent text-sm text-[#f0f0f5] outline-none border-none placeholder-gray-500 w-full"
        />
        {value && (
          <button
            onClick={handleClear}
            className="p-1 rounded-full text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-colors"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
