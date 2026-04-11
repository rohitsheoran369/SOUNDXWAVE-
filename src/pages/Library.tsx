import React, { useEffect, useState } from "react";
import axios from "axios";
import { Playlist } from "../types";
import { Link } from "react-router-dom";
import { Music, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useModalStore } from "../store/useModalStore";
import { usePlaylistStore } from "../store/usePlaylistStore";

export const Library = () => {
  const { playlists, loading, init, deletePlaylist: deletePlaylistStore, createPlaylist: createPlaylistStore } = usePlaylistStore();
  const { showConfirm, showPrompt } = useModalStore();

  useEffect(() => {
    const unsubscribe = init();
    return () => unsubscribe();
  }, [init]);

  const deletePlaylist = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    showConfirm(
      "Delete Playlist",
      "Are you sure you want to delete this playlist?",
      async () => {
        try {
          await deletePlaylistStore(id);
        } catch (error) {
          console.error("Failed to delete playlist:", error);
        }
      }
    );
  };

  const createPlaylist = () => {
    showPrompt(
      "New Playlist",
      "Give your playlist a name.",
      async (name) => {
        if (name.trim()) {
          try {
            await createPlaylistStore(name);
          } catch (error) {
            console.error("Failed to create playlist:", error);
          }
        }
      }
    );
  };

  if (loading && playlists.length === 0) return <div className="p-8">Loading library...</div>;

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Your Library</h1>
        <button 
          onClick={createPlaylist}
          className="flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-white text-black rounded-full text-xs md:text-sm font-bold hover:scale-105 transition-transform"
        >
          <Plus size={18} md:size={20} />
          <span className="hidden sm:inline">New Playlist</span>
          <span className="sm:hidden">New</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-6">
        {playlists.map((playlist) => (
          <Link 
            key={playlist.id} 
            to={`/playlist/${playlist.id}`}
            className="group relative bg-zinc-900/40 p-4 rounded-xl hover:bg-zinc-800/60 transition-all border border-white/5"
          >
            <div className="aspect-square bg-zinc-800 rounded-lg mb-4 flex items-center justify-center shadow-xl overflow-hidden relative">
              {playlist.songs.length > 0 ? (
                <img src={playlist.songs[0].image} alt={playlist.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <Music size={48} className="text-zinc-600" />
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-black shadow-xl">
                  <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-black border-b-[8px] border-b-transparent ml-1" />
                </div>
              </div>
            </div>
            <h3 className="font-bold text-sm truncate">{playlist.name}</h3>
            <p className="text-xs text-zinc-400 mt-1">{playlist.songs.length} songs</p>
            
            <button 
              onClick={(e) => deletePlaylist(playlist.id, e)}
              className="absolute top-6 right-6 p-2 bg-black/60 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </Link>
        ))}

        {playlists.length === 0 && (
          <div className="col-span-full py-20 text-center">
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <Library size={32} className="text-zinc-600" />
            </div>
            <p className="text-zinc-400">You haven't created any playlists yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
