import { create } from "zustand";
import { Song } from "../types";

interface PlayerState {
  currentSong: Song | null;
  queue: Song[];
  isPlaying: boolean;
  volume: number;
  progress: number;
  duration: number;
  isShuffle: boolean;
  isExpanded: boolean;
  repeatMode: "none" | "one" | "all";
  playedIds: Set<string>;
  
  setCurrentSong: (song: Song) => void;
  setQueue: (songs: Song[]) => void;
  addToQueue: (song: Song) => void;
  togglePlay: () => void;
  toggleExpanded: () => void;
  setPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setProgress: (progress: number) => void;
  setDuration: (duration: number) => void;
  seek: (time: number) => void;
  playWithQueue: (song: Song, queue: Song[]) => void;
  nextSong: () => Promise<void>;
  prevSong: () => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: "none" | "one" | "all") => void;
  clearPlayedIds: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  queue: [],
  isPlaying: false,
  volume: 0.7,
  isExpanded: false,
  progress: 0,
  duration: 0,
  isShuffle: false,
  repeatMode: "none",
  playedIds: new Set(),

  setCurrentSong: (song) => {
    const { playedIds } = get();
    const newPlayedIds = new Set(playedIds);
    newPlayedIds.add(song.id);
    set({ currentSong: song, isPlaying: true, progress: 0, playedIds: newPlayedIds });
  },
  setQueue: (songs) => set({ queue: songs }),
  playWithQueue: (song, queue) => {
    const { playedIds } = get();
    const newPlayedIds = new Set(playedIds);
    newPlayedIds.add(song.id);
    set({ 
      currentSong: song, 
      queue, 
      isPlaying: true, 
      progress: 0, 
      playedIds: newPlayedIds 
    });
  },
  addToQueue: (song) => set((state) => ({ queue: [...state.queue, song] })),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  toggleExpanded: () => set((state) => ({ isExpanded: !state.isExpanded })),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setVolume: (volume) => set({ volume }),
  setProgress: (progress) => set({ progress }),
  setDuration: (duration) => set({ duration }),
  seek: (time) => set({ progress: time }),
  
  nextSong: async () => {
    const { queue, currentSong, isShuffle, repeatMode, playedIds } = get();
    if (!currentSong) return;

    let nextIndex: number = -1;
    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);

    if (isShuffle) {
      // Find a song that hasn't been played yet if possible
      const unplayed = queue.filter(s => !playedIds.has(s.id));
      if (unplayed.length > 0) {
        const randomSong = unplayed[Math.floor(Math.random() * unplayed.length)];
        nextIndex = queue.findIndex(s => s.id === randomSong.id);
      } else {
        nextIndex = Math.floor(Math.random() * queue.length);
      }
    } else {
      nextIndex = currentIndex + 1;
    }

    // If we reached the end or no next song found
    if (nextIndex >= queue.length || nextIndex === -1) {
      if (repeatMode === "all") {
        nextIndex = 0;
      } else {
        // INFINITE AUTOPLAY: Fetch more related songs
        try {
          const query = currentSong.artist.split(',')[0] || currentSong.name;
          const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
          const newSongs: Song[] = await response.json();
          
          // Filter out already played songs
          const filtered = newSongs.filter(s => !playedIds.has(s.id) && s.id !== currentSong.id);
          
          if (filtered.length > 0) {
            const nextSong = filtered[0];
            const newQueue = [...queue, ...filtered];
            const newPlayedIds = new Set(playedIds);
            newPlayedIds.add(nextSong.id);
            
            set({ 
              queue: newQueue, 
              currentSong: nextSong, 
              progress: 0, 
              isPlaying: true,
              playedIds: newPlayedIds
            });
            return;
          } else {
            // If no new unique songs, just stop or repeat if requested
            if (repeatMode === "none") {
              return set({ isPlaying: false });
            } else {
              nextIndex = 0;
            }
          }
        } catch (error) {
          console.error("Failed to fetch more songs for infinite autoplay:", error);
          return set({ isPlaying: false });
        }
      }
    }

    const nextSong = queue[nextIndex];
    const newPlayedIds = new Set(playedIds);
    newPlayedIds.add(nextSong.id);
    
    set({ currentSong: nextSong, progress: 0, isPlaying: true, playedIds: newPlayedIds });
  },

  prevSong: () => {
    const { queue, currentSong } = get();
    if (!currentSong || queue.length === 0) return;

    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = queue.length - 1;

    set({ currentSong: queue[prevIndex], progress: 0, isPlaying: true });
  },

  toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),
  setRepeatMode: (mode) => set({ repeatMode: mode }),
  clearPlayedIds: () => set({ playedIds: new Set() }),
}));
