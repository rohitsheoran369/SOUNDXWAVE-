import React from "react";
import { 
  ChevronDown, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  Shuffle, 
  Volume2,
  Heart,
  Share2,
  MoreHorizontal
} from "lucide-react";
import { usePlayerStore } from "../store/usePlayerStore";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

export const ExpandedPlayer = () => {
  const { 
    currentSong, 
    isPlaying, 
    togglePlay, 
    progress, 
    duration, 
    volume, 
    setVolume,
    nextSong,
    prevSong,
    seek,
    isShuffle,
    toggleShuffle,
    repeatMode,
    setRepeatMode,
    isExpanded,
    toggleExpanded
  } = usePlayerStore();

  if (!currentSong) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <AnimatePresence>
      {isExpanded && (
        <motion.div 
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-[100] bg-gradient-to-b from-zinc-800 to-black flex flex-col p-6 md:p-12"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button 
              onClick={toggleExpanded}
              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors"
            >
              <ChevronDown size={32} />
            </button>
            <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-400">Playing From Playlist</span>
              <span className="text-sm font-bold">{currentSong.album}</span>
            </div>
            <button className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors">
              <MoreHorizontal size={24} />
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 max-w-5xl mx-auto w-full">
            {/* Album Art */}
            <motion.div 
              layoutId="album-art"
              className="w-full max-w-[320px] md:max-w-[450px] aspect-square rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
              <img 
                src={currentSong.image} 
                alt={currentSong.name} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </motion.div>

          {/* Song Info & Controls */}
            <div className="flex-1 w-full flex flex-col justify-center">
              <div className="flex items-center justify-between mb-6 md:mb-8">
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl md:text-5xl font-black tracking-tighter mb-1 md:mb-2 truncate">{currentSong.name}</h2>
                  <p className="text-base md:text-xl text-zinc-400 font-medium truncate">{currentSong.artist}</p>
                </div>
                <button className="text-zinc-400 hover:text-white transition-colors ml-4">
                  <Heart size={28} md:size={32} />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="mb-6 md:mb-8">
                <div className="relative w-full h-1.5 md:h-2 bg-white/10 rounded-full cursor-pointer group mb-2">
                  <input 
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={progress}
                    onChange={(e) => seek(parseFloat(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div 
                    className="absolute top-0 left-0 h-full bg-white group-hover:bg-orange-500 rounded-full transition-colors"
                    style={{ width: `${(progress / (duration || 1)) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] md:text-xs font-mono text-zinc-500">
                  <span>{formatTime(progress)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between mb-8 md:mb-12">
                <button 
                  onClick={toggleShuffle}
                  className={cn("transition-colors", isShuffle ? "text-orange-500" : "text-zinc-400 hover:text-white")}
                >
                  <Shuffle size={20} md:size={24} />
                </button>
                <div className="flex items-center gap-6 md:gap-12">
                  <button onClick={prevSong} className="text-white hover:text-zinc-300 transition-colors">
                    <SkipBack size={32} md:size={40} fill="currentColor" />
                  </button>
                  <button 
                    onClick={togglePlay}
                    className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-2xl"
                  >
                    {isPlaying ? <Pause size={28} md:size={36} fill="currentColor" /> : <Play size={28} md:size={36} fill="currentColor" className="ml-1" />}
                  </button>
                  <button onClick={nextSong} className="text-white hover:text-zinc-300 transition-colors">
                    <SkipForward size={32} md:size={40} fill="currentColor" />
                  </button>
                </div>
                <button 
                  onClick={() => setRepeatMode(repeatMode === "none" ? "all" : repeatMode === "all" ? "one" : "none")}
                  className={cn("transition-colors", repeatMode !== "none" ? "text-orange-500" : "text-zinc-400 hover:text-white")}
                >
                  <Repeat size={20} md:size={24} />
                </button>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between">
                <button className="text-zinc-400 hover:text-white transition-colors">
                  <Share2 size={20} md:size={24} />
                </button>
                <div className="flex items-center gap-4 w-32 md:w-48 group">
                  <Volume2 size={18} md:size={20} className="text-zinc-400 group-hover:text-white transition-colors" />
                  <div className="relative flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.01" 
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div 
                      className="absolute top-0 left-0 h-full bg-white group-hover:bg-orange-500 transition-colors"
                      style={{ width: `${volume * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
