export interface Song {
  id: string;
  name: string;
  artist: string;
  album: string;
  image: string;
  downloadUrl: string;
  duration: number;
}

export interface Playlist {
  id: string;
  name: string;
  isPublic: boolean;
  songs: Song[];
  createdAt: string;
}
