import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Song } from "../types";
import { SongCard } from "../components/SongCard";
import { usePlayerStore } from "../store/usePlayerStore";
import { motion } from "motion/react";
import { Play } from "lucide-react";

export const Home = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<{ 
    trending: Song[], 
    albums: any[], 
    charts: any[],
    youtubePlaylists?: any[]
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const { setQueue } = usePlayerStore();

  useEffect(() => {
    const fetchHome = async () => {
      try {
        const response = await axios.get("/api/home");
        setData(response.data);
        setQueue(response.data.trending);
      } catch (error) {
        console.error("Failed to fetch home data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHome();
  }, [setQueue]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-160px)]">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data || data.trending.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-160px)] gap-4">
        <p className="text-zinc-400">No music found. Try searching for your favorite artist!</p>
        <Link to="/search" className="px-6 py-2 bg-orange-500 text-black font-bold rounded-full hover:scale-105 transition-transform">
          Go to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 pb-32">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12"
      >
        <h1 className="text-3xl font-bold mb-8 tracking-tight">Good evening</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
          {data.trending.slice(0, 6).map((song) => (
            <div 
              key={song.id}
              className="group flex items-center gap-4 bg-zinc-900/40 hover:bg-zinc-800/60 rounded-md overflow-hidden transition-all duration-300 cursor-pointer border border-white/5 h-20"
              onClick={() => usePlayerStore.getState().playWithQueue(song, data.trending)}
            >
              <div className="w-20 h-20 flex-shrink-0">
                <img 
                  src={song.image} 
                  alt={song.name} 
                  className="w-full h-full object-cover shadow-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-bold text-sm md:text-base truncate block pr-2">{song.name}</span>
              </div>
              <div className="mr-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-black shadow-xl">
                  <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-black border-b-[6px] border-b-transparent ml-1" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Trending Now</h2>
          <button className="text-[10px] md:text-xs font-bold text-zinc-400 hover:underline uppercase tracking-widest">Show all</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3 md:gap-6">
          {data.trending.map((song) => (
            <SongCard key={song.id} song={song} queue={data.trending} />
          ))}
        </div>
      </section>

      {data.youtubePlaylists && data.youtubePlaylists.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight">Curated YouTube Playlists</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {data.youtubePlaylists.map((playlist: any) => (
              <div 
                key={playlist.id} 
                className="group bg-zinc-900/40 p-4 rounded-xl hover:bg-zinc-800/60 transition-all border border-white/5 cursor-pointer"
                onClick={() => navigate(`/search?q=${encodeURIComponent(playlist.name)}`)}
              >
                <div className="aspect-square mb-4 overflow-hidden rounded-lg shadow-xl relative">
                  <img src={playlist.image} alt={playlist.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                </div>
                <h3 className="font-bold text-sm truncate">{playlist.name}</h3>
                <p className="text-xs text-zinc-400 truncate mt-1">{playlist.channelTitle}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Made For You</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[
            { name: "Daily Mix 1", desc: "Arijit Singh, Pritam, and more", color: "from-blue-600 to-blue-900", query: "arijit singh" },
            { name: "Discover Weekly", desc: "New music picked just for you", color: "from-emerald-600 to-emerald-900", query: "new releases" },
            { name: "Release Radar", desc: "Catch all the latest music", color: "from-purple-600 to-purple-900", query: "latest" },
          ].map((mix) => (
            <div 
              key={mix.name}
              className={`relative h-48 rounded-xl p-6 overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform group shadow-2xl bg-gradient-to-br ${mix.color}`}
              onClick={() => navigate(`/search?q=${encodeURIComponent(mix.query)}`)}
            >
              <div className="relative z-10 flex flex-col h-full">
                <h3 className="text-2xl font-black tracking-tighter mb-2">{mix.name}</h3>
                <p className="text-sm text-white/70 font-medium">{mix.desc}</p>
                <div className="mt-auto">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all duration-300">
                    <Play size={24} fill="currentColor" />
                  </div>
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Moods & Genres</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
          {[
            { name: "Chill Hits", color: "bg-teal-600", query: "chill" },
            { name: "Workout Energy", color: "bg-orange-600", query: "workout" },
            { name: "Focus Flow", color: "bg-blue-600", query: "focus" },
            { name: "Party Time", color: "bg-pink-600", query: "party" },
            { name: "Deep Sleep", color: "bg-indigo-800", query: "sleep" },
            { name: "Romantic Evening", color: "bg-red-600", query: "romance" },
          ].map((mood) => (
            <div 
              key={mood.name}
              className={`aspect-square rounded-xl p-4 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform group shadow-lg ${mood.color}`}
              onClick={() => navigate(`/search?q=${encodeURIComponent(mood.query)}`)}
            >
              <span className="text-lg font-bold leading-tight block relative z-10">{mood.name}</span>
              <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full group-hover:scale-110 transition-transform" />
            </div>
          ))}
        </div>
      </section>

      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">Top Charts</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
          {data.charts.map((chart) => (
            <div 
              key={chart.id} 
              className="group bg-zinc-900/40 p-4 rounded-xl hover:bg-zinc-800/60 transition-all border border-white/5 cursor-pointer"
              onClick={() => navigate(`/search?q=${encodeURIComponent(chart.name)}`)}
            >
              <img src={chart.image} alt={chart.name} className="aspect-square object-cover rounded-lg mb-4 shadow-xl" referrerPolicy="no-referrer" />
              <h3 className="font-bold text-sm truncate">{chart.name}</h3>
            </div>
          ))}
        </div>
      </section>

      <footer className="mt-20 pt-8 border-t border-white/5 text-center">
        <p className="text-sm text-zinc-500 font-medium">
          SoundWave Music Player
        </p>
        <p className="text-xs text-zinc-600 mt-1">
          Designed and Developed by <span className="text-orange-500 font-bold">rohit sheoran</span>
        </p>
      </footer>
    </div>
  );
};
