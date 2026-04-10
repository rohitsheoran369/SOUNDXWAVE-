import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Playlist as PlaylistType, Song } from "../types";
import { Play, Pause, Clock, Trash2, X, Heart } from "lucide-react";
import { usePlayerStore } from "../store/usePlayerStore";
import { useModalStore } from "../store/useModalStore";
import { usePlaylistStore } from "../store/usePlaylistStore";
import { cn } from "../lib/utils";

export const Playlist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playlists, fetchPlaylists } = usePlaylistStore();
  const [loading, setLoading] = useState(true);
  const { currentSong, isPlaying, setCurrentSong, togglePlay, setQueue, playWithQueue } = usePlayerStore();
  const { showConfirm } = useModalStore();

  const playlist = playlists.find((p) => p.id === id);

  useEffect(() => {
    const load = async () => {
      await fetchPlaylists();
      setLoading(false);
    };
    load();
  }, [id, fetchPlaylists]);

  useEffect(() => {
    if (playlist) setQueue(playlist.songs);
  }, [playlist, setQueue]);

  if (loading && !playlist) return <div className="p-8">Loading...</div>;
  if (!playlist) return <div className="p-8">Playlist not found</div>;

  const handlePlayAll = () => {
    if (playlist.songs.length > 0) {
      if (currentSong?.id === playlist.songs[0].id) {
        togglePlay();
      } else {
        setCurrentSong(playlist.songs[0]);
      }
    }
  };

  const removeSong = async (songId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await axios.delete(`/api/playlists/${id}/songs/${songId}`);
      fetchPlaylists();
    } catch (error) {
      console.error("Failed to remove song:", error);
    }
  };

  const deletePlaylist = async () => {
    showConfirm(
      "Delete Playlist",
      "Are you sure you want to delete this playlist? This action cannot be undone.",
      async () => {
        try {
          await axios.delete(`/api/playlists/${id}`);
          navigate("/library");
        } catch (error) {
          console.error("Failed to delete playlist:", error);
        }
      }
    );
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="p-4 md:p-8 flex flex-col md:flex-row items-center md:items-end gap-6 bg-gradient-to-b from-zinc-800 to-transparent">
        <div className="w-40 h-40 md:w-52 md:h-52 bg-zinc-800 shadow-2xl flex items-center justify-center rounded-lg overflow-hidden flex-shrink-0">
          {playlist.songs.length > 0 ? (
            <img src={playlist.songs[0].image} alt={playlist.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-700 to-blue-300 flex items-center justify-center">
              <Heart size={64} className="text-white" fill="currentColor" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 text-center md:text-left">
          <span className="text-xs font-bold uppercase tracking-widest">Playlist</span>
          <h1 className="text-4xl md:text-7xl font-black tracking-tighter">{playlist.name}</h1>
          <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-zinc-300 mt-2 md:mt-4">
            <span className="font-bold text-white">SoundWave User</span>
            <span>•</span>
            <span>{playlist.songs.length} songs</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-8 flex items-center gap-8">
        <button 
          onClick={handlePlayAll}
          className="w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-xl"
        >
          {isPlaying && playlist.songs.some(s => s.id === currentSong?.id) ? (
            <Pause size={28} fill="currentColor" />
          ) : (
            <Play size={28} className="ml-1" fill="currentColor" />
          )}
        </button>
        {playlist.id !== "liked-songs" && (
          <button 
            onClick={deletePlaylist}
            className="text-zinc-400 hover:text-white transition-colors"
            title="Delete Playlist"
          >
            <Trash2 size={24} />
          </button>
        )}
      </div>

      {/* Songs Table */}
      <div className="px-8 pb-20">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-zinc-400 text-xs uppercase tracking-widest border-b border-white/10">
              <th className="py-3 font-medium w-12">#</th>
              <th className="py-3 font-medium">Title</th>
              <th className="hidden md:table-cell py-3 font-medium">Album</th>
              <th className="py-3 font-medium text-right pr-4"><Clock size={16} /></th>
            </tr>
          </thead>
          <tbody>
            {playlist.songs.map((song, i) => (
              <tr 
                key={song.id}
                className="group hover:bg-white/5 transition-colors cursor-pointer"
                onClick={() => playWithQueue(song, playlist.songs)}
              >
                <td className="py-3 text-zinc-400 text-sm">
                  {currentSong?.id === song.id && isPlaying ? (
                    <div className="w-4 h-4 flex items-end gap-0.5">
                      <div className="w-1 bg-orange-500 animate-[bounce_1s_infinite]" />
                      <div className="w-1 bg-orange-500 animate-[bounce_0.7s_infinite]" />
                      <div className="w-1 bg-orange-500 animate-[bounce_1.2s_infinite]" />
                    </div>
                  ) : (
                    <span className={cn(currentSong?.id === song.id && "text-orange-500")}>{i + 1}</span>
                  )}
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <img src={song.image} alt={song.name} className="w-10 h-10 rounded object-cover" referrerPolicy="no-referrer" />
                    <div className="flex flex-col min-w-0">
                      <span className={cn("font-medium text-sm truncate", currentSong?.id === song.id ? "text-orange-500" : "text-white")}>
                        {song.name}
                      </span>
                      <span className="text-xs text-zinc-400 truncate">{song.artist}</span>
                    </div>
                  </div>
                </td>
                <td className="hidden md:table-cell py-3 text-zinc-400 text-sm truncate max-w-[150px]">{song.album}</td>
                <td className="py-3 text-zinc-400 text-sm text-right pr-4">
                  <div className="flex items-center justify-end gap-4">
                    <span>{formatDuration(song.duration)}</span>
                    <button 
                      onClick={(e) => removeSong(song.id, e)}
                      className="opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-white transition-opacity"
                      title="Remove from playlist"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
