import React, { useState, useEffect } from "react";
import { Heart, MessageCircle, Send, Play, Pause, MoreVertical } from "lucide-react";
import { Song } from "../types";
import { usePlayerStore } from "../store/usePlayerStore";
import { cn } from "../lib/utils";
import { db, auth, signInWithGoogle } from "../lib/firebase";
import { doc, onSnapshot, setDoc, updateDoc, arrayUnion, increment } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

interface FeedPostProps {
  song: Song & { likes: number; isLiked: boolean; comments: any[] };
}

export const FeedPost: React.FC<FeedPostProps> = ({ song }) => {
  const { currentSong, isPlaying, playWithQueue, togglePlay } = usePlayerStore();
  const { user } = useAuth();
  const [interaction, setInteraction] = useState<any>(null);
  const [commentText, setCommentText] = useState("");
  const [showComments, setShowComments] = useState(false);

  const isCurrent = currentSong?.id === song.id;
  const isPlayingThis = isCurrent && isPlaying;

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, "interactions", song.id), (doc) => {
      if (doc.exists()) {
        setInteraction(doc.data());
      } else {
        setInteraction({ likes: 0, likedBy: [], comments: [] });
      }
    });
    return unsubscribe;
  }, [song.id]);

  const liked = user ? interaction?.likedBy?.includes(user.uid) : false;
  const likesCount = interaction?.likes || 0;
  const comments = interaction?.comments || [];

  const handleLike = async () => {
    if (!user) {
      signInWithGoogle();
      return;
    }

    const interactionRef = doc(db, "interactions", song.id);
    if (!interaction) {
      await setDoc(interactionRef, {
        likes: 1,
        likedBy: [user.uid],
        comments: []
      });
    } else {
      if (liked) {
        await updateDoc(interactionRef, {
          likes: increment(-1),
          likedBy: interaction.likedBy.filter((id: string) => id !== user.uid)
        });
      } else {
        await updateDoc(interactionRef, {
          likes: increment(1),
          likedBy: arrayUnion(user.uid)
        });
      }
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!user) {
      signInWithGoogle();
      return;
    }

    const interactionRef = doc(db, "interactions", song.id);
    const newComment = {
      id: Date.now().toString(),
      userId: user.uid,
      userName: user.displayName || "Anonymous",
      text: commentText,
      timestamp: new Date().toISOString()
    };

    if (!interaction) {
      await setDoc(interactionRef, {
        likes: 0,
        likedBy: [],
        comments: [newComment]
      });
    } else {
      await updateDoc(interactionRef, {
        comments: arrayUnion(newComment)
      });
    }
    setCommentText("");
  };

  const handlePlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playWithQueue(song, [song]);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="max-w-xl mx-auto mb-8 bg-zinc-900/50 border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
    >
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center font-bold text-black">
            {song.artist[0]}
          </div>
          <div>
            <h3 className="font-bold text-sm">{song.artist}</h3>
            <p className="text-[10px] text-zinc-500">Sponsored • Recommended for you</p>
          </div>
        </div>
        <button className="text-zinc-400 hover:text-white">
          <MoreVertical size={20} />
        </button>
      </div>

      {/* Image / Content */}
      <div className="relative aspect-square group cursor-pointer" onClick={handlePlay}>
        <img 
          src={song.image} 
          alt={song.name} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
          <div className={cn(
            "w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-black shadow-2xl transform transition-all duration-300",
            isPlayingThis ? "scale-100 opacity-100" : "scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100"
          )}>
            {isPlayingThis ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleLike}
              className={cn("transition-transform active:scale-125", liked ? "text-red-500" : "text-white hover:text-zinc-400")}
            >
              <Heart size={28} fill={liked ? "currentColor" : "none"} />
            </button>
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-white hover:text-zinc-400 transition-colors"
            >
              <MessageCircle size={28} />
            </button>
            <button className="text-white hover:text-zinc-400 transition-colors">
              <Send size={28} />
            </button>
          </div>
          <div className="text-xs font-bold text-orange-500 uppercase tracking-widest">
            {song.album}
          </div>
        </div>

        <div className="space-y-1">
          <p className="font-bold text-sm">{likesCount.toLocaleString()} likes</p>
          <p className="text-sm">
            <span className="font-bold mr-2">{song.artist}</span>
            <span className="text-zinc-300">Listening to {song.name} on SoundWave! 🎵</span>
          </p>
          {comments.length > 0 && (
            <button 
              onClick={() => setShowComments(!showComments)}
              className="text-zinc-500 text-sm hover:underline"
            >
              View all {comments.length} comments
            </button>
          )}
        </div>

        {/* Comments Section */}
        <AnimatePresence>
          {showComments && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 pt-4 border-t border-white/5 space-y-3 overflow-hidden"
            >
              {comments.map((comment: any) => (
                <div key={comment.id} className="text-sm">
                  <span className="font-bold mr-2">{comment.userName}</span>
                  <span className="text-zinc-300">{comment.text}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Comment */}
        <form onSubmit={handleComment} className="mt-4 flex items-center gap-3">
          <input 
            type="text"
            placeholder="Add a comment..."
            className="flex-1 bg-transparent text-sm focus:outline-none border-b border-white/5 focus:border-orange-500/50 pb-1 transition-colors"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button 
            type="submit"
            disabled={!commentText.trim()}
            className="text-orange-500 font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Post
          </button>
        </form>
      </div>
    </motion.div>
  );
};
