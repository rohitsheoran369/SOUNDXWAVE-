import { create } from "zustand";
import { Playlist, Song } from "../types";
import { db, auth } from "../lib/firebase";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  deleteDoc,
  arrayUnion,
  arrayRemove,
  setDoc
} from "firebase/firestore";

interface PlaylistState {
  playlists: Playlist[];
  loading: boolean;
  init: () => () => void;
  createPlaylist: (name: string) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addToPlaylist: (playlistId: string, song: Song) => Promise<void>;
  removeFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  toggleLike: (song: Song) => Promise<void>;
  isLiked: (songId: string) => boolean;
}

export const usePlaylistStore = create<PlaylistState>((set, get) => ({
  playlists: [],
  loading: false,

  init: () => {
    const user = auth.currentUser;
    if (!user) {
      set({ playlists: [] });
      return () => {};
    }

    const q = query(
      collection(db, "playlists"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const playlists = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as Playlist[];
      
      set({ playlists });
    });

    return unsubscribe;
  },

  createPlaylist: async (name: string) => {
    const user = auth.currentUser;
    if (!user) return;

    await addDoc(collection(db, "playlists"), {
      name,
      userId: user.uid,
      isPublic: false,
      songs: [],
      createdAt: new Date().toISOString()
    });
  },

  deletePlaylist: async (id: string) => {
    if (id === "liked-songs") return;
    await deleteDoc(doc(db, "playlists", id));
  },

  addToPlaylist: async (playlistId: string, song: Song) => {
    const playlistRef = doc(db, "playlists", playlistId);
    await updateDoc(playlistRef, {
      songs: arrayUnion(song)
    });
  },

  removeFromPlaylist: async (playlistId: string, songId: string) => {
    const playlistRef = doc(db, "playlists", playlistId);
    const playlist = get().playlists.find(p => p.id === playlistId);
    if (!playlist) return;
    
    const songToRemove = playlist.songs.find(s => s.id === songId);
    if (songToRemove) {
      await updateDoc(playlistRef, {
        songs: arrayRemove(songToRemove)
      });
    }
  },

  toggleLike: async (song: Song) => {
    const user = auth.currentUser;
    if (!user) return;

    const likedPlaylist = get().playlists.find(p => p.id === "liked-songs");
    
    if (!likedPlaylist) {
      // Create it
      await setDoc(doc(db, "playlists", "liked-songs"), {
        name: "Liked Songs",
        userId: user.uid,
        isPublic: false,
        songs: [song],
        createdAt: new Date().toISOString()
      });
      return;
    }

    const isAlreadyLiked = likedPlaylist.songs.some(s => s.id === song.id);
    const playlistRef = doc(db, "playlists", "liked-songs");

    if (isAlreadyLiked) {
      const songToRemove = likedPlaylist.songs.find(s => s.id === song.id);
      await updateDoc(playlistRef, {
        songs: arrayRemove(songToRemove)
      });
    } else {
      await updateDoc(playlistRef, {
        songs: arrayUnion(song)
      });
    }
  },

  isLiked: (songId: string) => {
    const likedPlaylist = get().playlists.find(p => p.id === "liked-songs");
    return likedPlaylist ? likedPlaylist.songs.some(s => s.id === songId) : false;
  },
}));
