import React from "react";
import { Play, Pause, MoreHorizontal, Heart } from "lucide-react";
import { Song } from "../types";
import { usePlayerStore } from "../store/usePlayerStore";
import { usePlaylistStore } from "../store/usePlaylistStore";
import { cn } from "../lib/utils";
import { PlaylistMenu } from "./PlaylistMenu";

interface SongCardProps {
  song: Song;
  isActive?: boolean;
  queue?: Song[];
}

export const SongCard: React.FC<SongCardProps> = ({ song, isActive, queue }) => {
  const { currentSong, isPlaying, setCurrentSong, togglePlay, playWithQueue } = usePlayerStore();
  const { toggleLike, isLiked } = usePlaylistStore();
  const [showMenu, setShowMenu] = React.useState(false);
  
  const isCurrent = currentSong?.id === song.id;
  const isPlayingThis = isCurrent && isPlaying;
  const liked = isLiked(song.id);

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
    } else if (queue) {
      playWithQueue(song, queue);
    } else {
      setCurrentSong(song);
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike(song);
  };

  return (
    <div 
      className={cn(
        "group relative bg-zinc-900/40 p-3 md:p-4 rounded-xl hover:bg-zinc-800/60 transition-all duration-300 cursor-pointer border border-white/5",
        isActive && "bg-zinc-800/80 border-white/10"
      )}
      onClick={handlePlay}
    >
      <div className="relative aspect-square mb-4 overflow-hidden rounded-lg shadow-2xl">
        <img 
          src={song.image} 
          alt={song.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className={cn(
          "absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px]",
          isPlayingThis && "opacity-100"
        )}>
          <button 
            className="w-10 h-10 md:w-12 md:h-12 bg-orange-500 rounded-full flex items-center justify-center text-black shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 hover:scale-110 active:scale-95"
          >
            {isPlayingThis ? <Pause size={20} md:size={24} fill="currentColor" /> : <Play size={20} md:size={24} className="ml-1" fill="currentColor" />}
          </button>
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <h3 className={cn(
          "font-bold text-sm truncate",
          isCurrent ? "text-orange-500" : "text-white"
        )}>
          {song.name}
        </h3>
        <p className="text-xs text-zinc-400 truncate">{song.artist}</p>
      </div>

      <div className="absolute top-5 right-5 md:top-6 md:right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <button 
          onClick={handleLike}
          className={cn(
            "p-2 bg-black/60 backdrop-blur-md rounded-full transition-colors",
            liked ? "text-orange-500" : "text-white hover:text-orange-500"
          )}
        >
          <Heart size={14} fill={liked ? "currentColor" : "none"} />
        </button>
        <div className="relative">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-2 bg-black/60 backdrop-blur-md rounded-full text-white hover:text-orange-500 transition-colors"
          >
            <MoreHorizontal size={14} />
          </button>
          {showMenu && <PlaylistMenu song={song} onClose={() => setShowMenu(false)} />}
        </div>
      </div>
    </div>
  );
};
