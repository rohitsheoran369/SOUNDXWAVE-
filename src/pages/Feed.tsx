import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { FeedPost } from "../components/FeedPost";
import { Loader2, Music2 } from "lucide-react";
import { motion } from "motion/react";

export const Feed = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);

  const lastPostElementRef = useCallback((node: HTMLDivElement) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  const fetchFeed = async (pageNum: number, isInitial: boolean = false) => {
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
      const response = await axios.get(`/api/feed?page=${pageNum}`);
      const newPosts = response.data;
      
      if (isInitial) {
        setPosts(newPosts);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      
      setHasMore(newPosts.length > 0);
    } catch (error) {
      console.error("Feed fetch error:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchFeed(1, true);
  }, []);

  useEffect(() => {
    if (page > 1) {
      fetchFeed(page);
    }
  }, [page]);

  if (loading && posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-160px)] gap-4">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-400 font-medium animate-pulse">Curating your personalized feed...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 pb-32 max-w-2xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-12 border-b border-white/5 pb-6"
      >
        <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
          <Music2 size={28} className="text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tighter uppercase">Music Feed</h1>
          <p className="text-xs text-zinc-500 font-medium">Discover what's trending and join the conversation</p>
        </div>
      </motion.div>

      <div className="space-y-8">
        {posts.map((post, index) => {
          if (posts.length === index + 1) {
            return (
              <div ref={lastPostElementRef} key={`${post.id}-${index}`}>
                <FeedPost song={post} />
              </div>
            );
          }
          return <FeedPost key={`${post.id}-${index}`} song={post} />;
        })}
      </div>

      {loadingMore && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
          <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Loading more vibes...</p>
        </div>
      )}

      {!hasMore && posts.length > 0 && (
        <div className="text-center py-12">
          <p className="text-zinc-500 text-sm font-medium">You've reached the end of the feed. Check back later!</p>
        </div>
      )}
    </div>
  );
};
