import { useEffect } from "react";
import axios from "axios";
import { Song } from "../types";
import { Plus } from "lucide-react";
import { usePlaylistStore } from "../store/usePlaylistStore";

interface PlaylistMenuProps {
  song: Song;
  onClose: () => void;
}

export const PlaylistMenu = ({ song, onClose }: PlaylistMenuProps) => {
  const { playlists, init, addToPlaylist: addToPlaylistStore } = usePlaylistStore();

  useEffect(() => {
    const unsubscribe = init();
    return () => unsubscribe();
  }, [init]);

  const addToPlaylist = async (playlistId: string) => {
    try {
      await addToPlaylistStore(playlistId, song);
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-48 bg-zinc-800 border border-white/10 rounded-lg shadow-2xl z-50 p-2">
      <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold px-2 py-1 mb-1">
        Add to Playlist
      </div>
      <div className="flex flex-col gap-1 max-h-40 overflow-y-auto scrollbar-hide">
        {playlists.map((p) => (
          <button 
            key={p.id}
            onClick={(e) => {
              e.stopPropagation();
              addToPlaylist(p.id);
            }}
            className="flex items-center gap-2 px-2 py-1.5 text-xs text-zinc-300 hover:text-white hover:bg-white/5 rounded transition-colors text-left"
          >
            <Plus size={14} />
            {p.name}
          </button>
        ))}
        {playlists.length === 0 && (
          <div className="text-[10px] text-zinc-500 px-2 py-2">No playlists found</div>
        )}
      </div>
    </div>
  );
};
