import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import axios from "axios";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const SAAVN_API_BASE = "https://saavn.vercel.app/api";
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(cors());
  app.use(express.json());

  // --- Helper: Normalize Song Data ---
  const normalizeSong = (song: any) => {
    if (!song) return null;
    
    // Handle different API structures (some use .link, some use .url)
    const getBestAsset = (assets: any[]) => {
      if (!assets || !Array.isArray(assets) || assets.length === 0) return "";
      const best = assets[assets.length - 1];
      return best.link || best.url || "";
    };

    return {
      id: song.id || Math.random().toString(36).substr(2, 9),
      name: song.name || "Unknown Title",
      artist: song.primaryArtists || (Array.isArray(song.artists?.primary) ? song.artists.primary.map((a: any) => a.name).join(", ") : "Unknown Artist"),
      album: song.album?.name || "Single",
      image: getBestAsset(song.image),
      downloadUrl: getBestAsset(song.downloadUrl),
      duration: parseInt(song.duration) || 0,
    };
  };

  // --- Helper: YouTube Playlists ---
  const fetchYouTubePlaylists = async (query: string = "music playlists") => {
    if (!YOUTUBE_API_KEY) {
      console.warn("YOUTUBE_API_KEY is not set. Skipping YouTube fetch.");
      return [];
    }

    try {
      const response = await axios.get(`${YOUTUBE_API_BASE}/search`, {
        params: {
          part: "snippet",
          maxResults: 50,
          q: query,
          type: "playlist",
          key: YOUTUBE_API_KEY,
        },
      });

      return response.data.items.map((item: any) => ({
        id: item.id.playlistId,
        name: item.snippet.title,
        description: item.snippet.description,
        image: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
        channelTitle: item.snippet.channelTitle,
        type: "youtube-playlist"
      }));
    } catch (error: any) {
      console.error("YouTube API error:", error.response?.data || error.message);
      return [];
    }
  };

  // --- API Routes ---

  // YouTube Playlists
  app.get("/api/youtube/playlists", async (req, res) => {
    const { q } = req.query;
    const playlists = await fetchYouTubePlaylists(q as string || "popular music playlists 2024");
    res.json(playlists);
  });

  // Search songs
  app.get("/api/search", async (req, res) => {
    try {
      const { q, page = 1, limit = 50 } = req.query;
      if (!q) return res.status(400).json({ error: "Query is required" });

      console.log(`Searching for: ${q} (page: ${page}, limit: ${limit})`);
      const response = await axios.get(`${SAAVN_API_BASE}/search/songs`, {
        params: {
          query: q,
          page,
          limit
        }
      });
      
      const rawSongs = response.data?.data?.results || response.data?.data || [];
      const songs = Array.isArray(rawSongs) ? rawSongs.map(normalizeSong).filter(Boolean) : [];

      res.json(songs);
    } catch (error: any) {
      console.error("Search error:", error.message);
      res.status(500).json({ error: "Failed to fetch songs", details: error.message });
    }
  });

  // Get song by ID
  app.get("/api/song/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const response = await axios.get(`${SAAVN_API_BASE}/songs?ids=${id}`);
      const songData = response.data?.data?.[0] || response.data?.[0];
      
      if (!songData) return res.status(404).json({ error: "Song not found" });
      res.json(normalizeSong(songData));
    } catch (error: any) {
      console.error("Song fetch error:", error.message);
      res.status(500).json({ error: "Failed to fetch song" });
    }
  });

  // Home Content (Trending, Charts, etc.)
  app.get("/api/home", async (req, res) => {
    try {
      console.log("Fetching home content...");
      
      // Try fetching trending songs and albums in parallel as a more reliable source
      const [songsRes, albumsRes] = await Promise.allSettled([
        axios.get(`${SAAVN_API_BASE}/search/songs`, { params: { query: "trending", limit: 50 } }),
        axios.get(`${SAAVN_API_BASE}/search/albums`, { params: { query: "trending", limit: 20 } })
      ]);

      const trendingSongs = songsRes.status === 'fulfilled' 
        ? (songsRes.value.data?.data?.results || songsRes.value.data?.data || [])
        : [];
      
      const trendingAlbums = albumsRes.status === 'fulfilled'
        ? (albumsRes.value.data?.data?.results || albumsRes.value.data?.data || [])
        : [];

      const trending = Array.isArray(trendingSongs) ? trendingSongs.map(normalizeSong).filter(Boolean) : [];
      const albums = Array.isArray(trendingAlbums) ? trendingAlbums.map((album: any) => ({
        id: album.id,
        name: album.name,
        artist: album.artist || (Array.isArray(album.artists?.primary) ? album.artists.primary.map((a: any) => a.name).join(", ") : "Various Artists"),
        image: Array.isArray(album.image) ? album.image[album.image.length - 1]?.url || album.image[album.image.length - 1]?.link : "",
        type: "album"
      })) : [];

      // Mock some charts since the API is inconsistent with them
      const charts = [
        { id: "1", name: "Top Hindi", image: "https://picsum.photos/seed/hindi/300/300", type: "chart" },
        { id: "2", name: "Top English", image: "https://picsum.photos/seed/english/300/300", type: "chart" },
        { id: "3", name: "Punjabi Hits", image: "https://picsum.photos/seed/punjabi/300/300", type: "chart" }
      ];

      // Fetch YouTube playlists for "good taste"
      const youtubePlaylists = await fetchYouTubePlaylists("best music playlists curated 2024");

      res.json({ trending, albums, charts, youtubePlaylists });
    } catch (error: any) {
      console.error("Home content error:", error.message);
      res.status(500).json({ error: "Failed to fetch home content" });
    }
  });

  // Playlist Management (JSON based)
  const PLAYLISTS_FILE = path.join(process.cwd(), "playlists.json");

  const getPlaylists = () => {
    let playlists = [];
    if (fs.existsSync(PLAYLISTS_FILE)) {
      try {
        playlists = JSON.parse(fs.readFileSync(PLAYLISTS_FILE, "utf-8"));
      } catch {
        playlists = [];
      }
    }
    
    // Ensure Liked Songs playlist exists
    if (!playlists.find((p: any) => p.id === "liked-songs")) {
      playlists.unshift({
        id: "liked-songs",
        name: "Liked Songs",
        isPublic: false,
        songs: [],
        createdAt: new Date().toISOString(),
        isSystem: true
      });
      savePlaylists(playlists);
    }
    
    return playlists;
  };

  const savePlaylists = (playlists: any) => {
    fs.writeFileSync(PLAYLISTS_FILE, JSON.stringify(playlists, null, 2));
  };

  app.get("/api/playlists", (req, res) => {
    res.json(getPlaylists());
  });

  app.post("/api/playlists", (req, res) => {
    const { name, isPublic } = req.body;
    const playlists = getPlaylists();
    const newPlaylist = {
      id: Date.now().toString(),
      name,
      isPublic: !!isPublic,
      songs: [],
      createdAt: new Date().toISOString(),
    };
    playlists.push(newPlaylist);
    savePlaylists(playlists);
    res.status(201).json(newPlaylist);
  });

  app.post("/api/playlists/:id/add", (req, res) => {
    const { id } = req.params;
    const { song } = req.body;
    const playlists = getPlaylists();
    const playlist = playlists.find((p: any) => p.id === id);
    if (playlist) {
      if (!playlist.songs.find((s: any) => s.id === song.id)) {
        playlist.songs.push(song);
        savePlaylists(playlists);
      }
      res.json(playlist);
    } else {
      res.status(404).json({ error: "Playlist not found" });
    }
  });

  app.delete("/api/playlists/:id/songs/:songId", (req, res) => {
    const { id, songId } = req.params;
    const playlists = getPlaylists();
    const playlist = playlists.find((p: any) => p.id === id);
    if (playlist) {
      playlist.songs = playlist.songs.filter((s: any) => s.id !== songId);
      savePlaylists(playlists);
      res.json(playlist);
    } else {
      res.status(404).json({ error: "Playlist not found" });
    }
  });

  app.delete("/api/playlists/:id", (req, res) => {
    const { id } = req.params;
    let playlists = getPlaylists();
    playlists = playlists.filter((p: any) => p.id !== id);
    savePlaylists(playlists);
    res.json({ success: true });
  });

  // --- Feed & Interactions (JSON based) ---
  const FEED_FILE = path.join(process.cwd(), "feed_interactions.json");

  const getFeedInteractions = () => {
    if (fs.existsSync(FEED_FILE)) {
      try {
        return JSON.parse(fs.readFileSync(FEED_FILE, "utf-8"));
      } catch {
        return {};
      }
    }
    return {};
  };

  const saveFeedInteractions = (data: any) => {
    fs.writeFileSync(FEED_FILE, JSON.stringify(data, null, 2));
  };

  // Feed Route (Instagram-like Algorithm)
  app.get("/api/feed", async (req, res) => {
    try {
      const { page = 1 } = req.query;
      const interactions = getFeedInteractions();
      
      // Algorithm: Fetch trending + some random discovery
      const queries = ["trending", "top hits", "new releases", "viral", "party"];
      const randomQuery = queries[Math.floor(Math.random() * queries.length)];
      
      const response = await axios.get(`${SAAVN_API_BASE}/search/songs`, {
        params: { query: randomQuery, page, limit: 10 }
      });
      
      const rawSongs = response.data?.data?.results || response.data?.data || [];
      const songs = Array.isArray(rawSongs) ? rawSongs.map(normalizeSong).filter(Boolean) : [];
      
      // Attach interactions
      const feedPosts = songs.map((song: any) => ({
        ...song,
        likes: interactions[song.id]?.likes || 0,
        isLiked: interactions[song.id]?.likedByYou || false,
        comments: interactions[song.id]?.comments || []
      }));

      res.json(feedPosts);
    } catch (error: any) {
      console.error("Feed error:", error.message);
      res.status(500).json({ error: "Failed to fetch feed" });
    }
  });

  // Like a song in feed
  app.post("/api/feed/:songId/like", (req, res) => {
    const { songId } = req.params;
    const interactions = getFeedInteractions();
    
    if (!interactions[songId]) {
      interactions[songId] = { likes: 0, likedByYou: false, comments: [] };
    }
    
    interactions[songId].likedByYou = !interactions[songId].likedByYou;
    interactions[songId].likes += interactions[songId].likedByYou ? 1 : -1;
    
    saveFeedInteractions(interactions);
    res.json(interactions[songId]);
  });

  // Comment on a song in feed
  app.post("/api/feed/:songId/comment", (req, res) => {
    const { songId } = req.params;
    const { text, userName } = req.body;
    
    if (!text) return res.status(400).json({ error: "Comment text is required" });
    
    const interactions = getFeedInteractions();
    if (!interactions[songId]) {
      interactions[songId] = { likes: 0, likedByYou: false, comments: [] };
    }
    
    const newComment = {
      id: Date.now().toString(),
      userName: userName || "Guest",
      text,
      timestamp: new Date().toISOString()
    };
    
    interactions[songId].comments.push(newComment);
    saveFeedInteractions(interactions);
    res.json(newComment);
  });

  // --- Vite / Static Serving ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
