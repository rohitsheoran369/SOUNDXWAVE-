import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { Search as SearchIcon, X, Loader2 } from "lucide-react";
import { Song } from "../types";
import { SongCard } from "../components/SongCard";
import { motion } from "motion/react";
import { cn } from "../lib/utils";

export const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Song[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);

  const lastSongElementRef = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  useEffect(() => {
    if (initialQuery && initialQuery !== query) {
      setQuery(initialQuery);
      setResults([]);
      setPage(1);
      setHasMore(true);
    }
  }, [initialQuery]);

  const performSearch = async (searchQuery: string, searchPage: number, isNewSearch: boolean) => {
    if (!searchQuery.trim()) return;
    
    if (isNewSearch) setLoading(true);
    else setLoadingMore(true);

    try {
      const response = await axios.get(`/api/search`, {
        params: { q: searchQuery, page: searchPage, limit: 50 }
      });
      
      const newSongs = response.data;
      if (isNewSearch) {
        setResults(newSongs);
      } else {
        setResults(prev => [...prev, ...newSongs]);
      }
      
      setHasMore(newSongs.length === 50);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim()) {
        setSearchParams({ q: query }, { replace: true });
        setResults([]);
        setPage(1);
        setHasMore(true);
        performSearch(query, 1, true);
      } else {
        setResults([]);
        setSearchParams({}, { replace: true });
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query, setSearchParams]);

  useEffect(() => {
    if (page > 1 && query.trim()) {
      performSearch(query, page, false);
    }
  }, [page]);

  return (
    <div className="p-4 md:p-8">
      <div className="relative max-w-md mb-8 md:mb-12">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} md:size={20} />
        <input 
          type="text"
          placeholder="What do you want to listen to?"
          className="w-full bg-zinc-800/50 border border-white/10 rounded-full py-2.5 md:py-3 px-11 md:px-12 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button 
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : results.length > 0 ? (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h2 className="text-xl md:text-2xl font-bold mb-6 tracking-tight">Search Results</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-6">
            {results.map((song, index) => {
              if (results.length === index + 1) {
                return (
                  <div ref={lastSongElementRef} key={song.id}>
                    <SongCard song={song} queue={results} />
                  </div>
                );
              } else {
                return <SongCard key={song.id} song={song} queue={results} />;
              }
            })}
          </div>
          {loadingMore && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
            </div>
          )}
        </motion.section>
      ) : query ? (
        <div className="text-center py-20">
          <p className="text-zinc-400">No results found for "{query}"</p>
        </div>
      ) : (
        <div className="space-y-12">
          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-6 tracking-tight">Browse Genres</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
              {[
                { name: "Pop", color: "bg-pink-600" },
                { name: "Rock", color: "bg-red-700" },
                { name: "Hip Hop", color: "bg-emerald-600" },
                { name: "Indie", color: "bg-amber-600" },
                { name: "Jazz", color: "bg-sky-600" },
                { name: "Classical", color: "bg-indigo-600" },
                { name: "Electronic", color: "bg-purple-600" },
                { name: "R&B", color: "bg-rose-600" },
                { name: "K-Pop", color: "bg-fuchsia-500" },
                { name: "Bollywood", color: "bg-orange-600" },
                { name: "Punjabi", color: "bg-yellow-600" },
                { name: "Lo-Fi", color: "bg-zinc-600" },
              ].map((genre) => (
                <div 
                  key={genre.name}
                  className={cn(
                    "aspect-square rounded-xl p-4 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform group shadow-lg",
                    genre.color
                  )}
                  onClick={() => setQuery(genre.name)}
                >
                  <span className="text-xl font-bold leading-tight break-words block relative z-10">{genre.name}</span>
                  <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/20 rounded-lg rotate-[25deg] group-hover:rotate-[35deg] transition-transform" />
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl md:text-2xl font-bold mb-6 tracking-tight">Moods & Activities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
              {[
                { name: "Chill", color: "bg-teal-700" },
                { name: "Workout", color: "bg-orange-700" },
                { name: "Focus", color: "bg-blue-800" },
                { name: "Party", color: "bg-pink-700" },
                { name: "Sleep", color: "bg-indigo-900" },
                { name: "Romance", color: "bg-red-600" },
              ].map((mood) => (
                <div 
                  key={mood.name}
                  className={cn(
                    "aspect-video rounded-xl p-4 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform group shadow-lg",
                    mood.color
                  )}
                  onClick={() => setQuery(mood.name)}
                >
                  <span className="text-xl font-bold leading-tight break-words block relative z-10">{mood.name}</span>
                  <div className="absolute -right-2 -bottom-2 w-16 h-16 bg-white/10 rounded-full group-hover:scale-110 transition-transform" />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
