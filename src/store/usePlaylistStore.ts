import { create } from "zustand";
import axios from "axios";
import { Playlist, Song } from "../types";

interface PlaylistState {
  playlists: Playlist[];
  loading: boolean;
  fetchPlaylists: () => Promise<void>;
  toggleLike: (song: Song) => Promise<void>;
  isLiked: (songId: string) => boolean;
}

export const usePlaylistStore = create<PlaylistState>((set, get) => ({
  playlists: [],
  loading: false,
  fetchPlaylists: async () => {
    set({ loading: true });
    try {
      const response = await axios.get("/api/playlists");
      set({ playlists: response.data });
    } catch (error) {
      console.error("Failed to fetch playlists:", error);
    } finally {
      set({ loading: false });
    }
  },
  toggleLike: async (song: Song) => {
    const likedPlaylist = get().playlists.find(p => p.id === "liked-songs");
    if (!likedPlaylist) return;

    const isAlreadyLiked = likedPlaylist.songs.some(s => s.id === song.id);
    
    try {
      if (isAlreadyLiked) {
        await axios.delete(`/api/playlists/liked-songs/songs/${song.id}`);
      } else {
        await axios.post(`/api/playlists/liked-songs/add`, { song });
      }
      await get().fetchPlaylists();
    } catch (error) {
      console.error("Failed to toggle like:", error);
    }
  },
  isLiked: (songId: string) => {
    const likedPlaylist = get().playlists.find(p => p.id === "liked-songs");
    return likedPlaylist ? likedPlaylist.songs.some(s => s.id === songId) : false;
  },
}));
