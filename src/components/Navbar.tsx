import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Search, Waves } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="h-16 flex items-center justify-between px-4 md:px-8 bg-black/20 backdrop-blur-md sticky top-0 z-40">
      <div className="flex items-center gap-2 md:gap-4">
        <div className="md:hidden flex items-center gap-2 mr-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <Waves size={18} className="text-black" />
          </div>
          <div className="flex flex-col -gap-1">
            <span className="text-[10px] font-black uppercase tracking-tighter leading-none">SoundWave</span>
            <span className="text-[8px] text-zinc-500 font-medium leading-none">by rohit sheoran</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate(-1)}
            className="w-8 h-8 bg-black/40 rounded-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={() => navigate(1)}
            className="hidden sm:flex w-8 h-8 bg-black/40 rounded-full items-center justify-center text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {location.pathname !== "/search" && (
          <form onSubmit={handleSearch} className="relative block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} md:size={18} />
            <input 
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-zinc-800/50 border border-white/10 rounded-full py-1.5 pl-9 md:pl-10 pr-4 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 w-32 sm:w-48 md:w-64 transition-all"
            />
          </form>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* User elements removed as requested */}
      </div>
    </div>
  );
};
