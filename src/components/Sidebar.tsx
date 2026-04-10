import { Home, Search, Library, PlusSquare, Heart, Waves, LayoutGrid } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../lib/utils";
import { useEffect } from "react";
import { usePlaylistStore } from "../store/usePlaylistStore";
import { useModalStore } from "../store/useModalStore";
import axios from "axios";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: LayoutGrid, label: "Feed", path: "/feed" },
  { icon: Search, label: "Search", path: "/search" },
  { icon: Library, label: "Your Library", path: "/library" },
];

export const Sidebar = () => {
  const location = useLocation();
  const { playlists, fetchPlaylists } = usePlaylistStore();
  const { showPrompt } = useModalStore();

  useEffect(() => {
    fetchPlaylists();
  }, [fetchPlaylists]);

  const createPlaylist = () => {
    showPrompt(
      "New Playlist",
      "Give your playlist a name.",
      async (name) => {
        if (name.trim()) {
          try {
            await axios.post("/api/playlists", { name });
            fetchPlaylists();
          } catch (error) {
            console.error("Failed to create playlist:", error);
          }
        }
      }
    );
  };

  return (
    <div className="w-64 bg-black h-full flex flex-col p-6 gap-8 border-r border-white/10">
      <div className="flex items-center gap-3 px-2">
        <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
          <Waves size={24} className="text-black" />
        </div>
        <span className="text-xl font-black tracking-tighter uppercase">SoundWave</span>
      </div>

      <nav className="flex flex-col gap-4">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-4 text-sm font-medium transition-colors hover:text-white",
              location.pathname === item.path ? "text-white" : "text-zinc-400"
            )}
          >
            <item.icon size={24} />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-4 mt-4">
        <button 
          onClick={createPlaylist}
          className="flex items-center gap-4 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <div className="p-1 bg-zinc-400 rounded-sm text-black">
            <PlusSquare size={16} />
          </div>
          Create Playlist
        </button>
        <Link 
          to="/playlist/liked-songs"
          className={cn(
            "flex items-center gap-4 text-sm font-medium transition-colors hover:text-white",
            location.pathname === "/playlist/liked-songs" ? "text-white" : "text-zinc-400"
          )}
        >
          <div className="p-1 bg-gradient-to-br from-indigo-700 to-blue-300 rounded-sm text-white">
            <Heart size={16} fill="currentColor" />
          </div>
          Liked Songs
        </Link>
      </div>

      <div className="mt-auto pt-4 border-t border-white/5">
        <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-4">
          Playlists
        </div>
        <div className="flex flex-col gap-2 overflow-y-auto max-h-48 scrollbar-hide">
          {playlists.map((playlist) => (
            <Link 
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className="text-sm text-zinc-400 hover:text-white cursor-pointer truncate"
            >
              {playlist.name}
            </Link>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-white/5">
          <p className="text-[10px] text-zinc-500 font-medium">
            Created by <span className="text-zinc-300 font-bold">rohit sheoran</span>
          </p>
        </div>
      </div>
    </div>
  );
};
