import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Repeat, 
  Shuffle, 
  Volume2, 
  ListMusic,
  Maximize2
} from "lucide-react";
import { usePlayerStore } from "../store/usePlayerStore";
import { cn } from "../lib/utils";

export const PlayerControls = () => {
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
    toggleExpanded
  } = usePlayerStore();

  if (!currentSong) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="h-20 md:h-24 bg-black border-t border-white/10 px-4 flex items-center justify-between z-50">
      {/* Song Info */}
      <div 
        onClick={() => window.innerWidth < 768 && toggleExpanded()}
        className="flex items-center gap-3 md:gap-4 min-w-[140px] md:min-w-[180px] w-[40%] md:w-[30%] cursor-pointer md:cursor-default"
      >
        <img 
          src={currentSong.image} 
          alt={currentSong.name} 
          className="w-12 h-12 md:w-14 md:h-14 rounded-md object-cover shadow-lg flex-shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="flex flex-col overflow-hidden">
          <span className="text-xs md:text-sm font-semibold text-white truncate hover:underline cursor-pointer">{currentSong.name}</span>
          <span className="text-[10px] md:text-xs text-zinc-400 truncate hover:text-white cursor-pointer">{currentSong.artist}</span>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); toggleExpanded(); }}
          className="md:hidden text-zinc-400 hover:text-white ml-auto"
        >
          <Maximize2 size={16} />
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-1 md:gap-2 flex-1 max-w-[50%] md:max-w-[45%]">
        <div className="flex items-center gap-4 md:gap-6">
          <button 
            onClick={toggleShuffle}
            className={cn("hidden sm:block transition-colors hover:scale-110", isShuffle ? "text-orange-500" : "text-zinc-400 hover:text-white")}
          >
            <Shuffle size={18} />
          </button>
          <button onClick={prevSong} className="text-zinc-400 hover:text-white transition-colors hover:scale-110">
            <SkipBack size={20} md:size={24} fill="currentColor" />
          </button>
          <button 
            onClick={togglePlay}
            className="w-9 h-9 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center text-black hover:scale-110 transition-all shadow-lg"
          >
            {isPlaying ? <Pause size={20} md:size={22} fill="currentColor" /> : <Play size={20} md:size={22} className="ml-1" fill="currentColor" />}
          </button>
          <button onClick={nextSong} className="text-zinc-400 hover:text-white transition-colors hover:scale-110">
            <SkipForward size={20} md:size={24} fill="currentColor" />
          </button>
          <button 
            onClick={() => setRepeatMode(repeatMode === "none" ? "all" : repeatMode === "all" ? "one" : "none")}
            className={cn("hidden sm:block transition-colors hover:scale-110", repeatMode !== "none" ? "text-orange-500" : "text-zinc-400 hover:text-white")}
          >
            <Repeat size={18} />
            {repeatMode === "one" && <span className="absolute text-[8px] font-bold mt-[-14px] ml-[6px]">1</span>}
          </button>
        </div>

        <div className="flex items-center gap-2 md:gap-3 w-full max-w-lg group">
          <span className="hidden sm:block text-[10px] text-zinc-400 min-w-[35px] text-right font-mono">{formatTime(progress)}</span>
          <div className="relative flex-1 h-1 md:h-1.5 bg-zinc-700 rounded-full cursor-pointer overflow-hidden">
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
          <span className="hidden sm:block text-[10px] text-zinc-400 min-w-[35px] font-mono">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume & Extra */}
      <div className="hidden md:flex items-center justify-end gap-4 min-w-[180px] w-[30%]">
        <button className="text-zinc-400 hover:text-white transition-colors hover:scale-110">
          <ListMusic size={20} />
        </button>
        <div className="flex items-center gap-2 w-32 group">
          <Volume2 size={20} className="text-zinc-400 group-hover:text-white transition-colors" />
          <div className="relative flex-1 h-1 bg-zinc-700 rounded-full overflow-hidden">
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
        <button 
          onClick={toggleExpanded}
          className="text-zinc-400 hover:text-white transition-colors hover:scale-110"
        >
          <Maximize2 size={18} />
        </button>
      </div>
    </div>
  );
};
