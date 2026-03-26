import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Star, Calendar, Clock, Tv, Film, BookOpen, ExternalLink, Play } from "lucide-react";
import { Anime } from "../types";
import { cn } from "../lib/utils";

interface AnimeDetailsProps {
  anime: Anime | null;
  onClose: () => void;
  initialShowPlayer?: boolean;
}

interface StreamingLink {
  name: string;
  url: string;
}

export function AnimeDetails({ anime, onClose, initialShowPlayer = false }: AnimeDetailsProps) {
  const [streamingLinks, setStreamingLinks] = useState<StreamingLink[]>([]);
  const [showPlayer, setShowPlayer] = useState(initialShowPlayer);

  useEffect(() => {
    if (anime) {
      const fetchStreaming = async () => {
        try {
          const response = await fetch(`https://api.jikan.moe/v4/anime/${anime.mal_id}/streaming`);
          const data = await response.json();
          setStreamingLinks(data.data || []);
        } catch (error) {
          console.error("Failed to fetch streaming links:", error);
        }
      };
      fetchStreaming();
      setShowPlayer(initialShowPlayer);
    }
  }, [anime, initialShowPlayer]);

  if (!anime) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          className="relative w-full max-w-4xl max-h-[90vh] glass rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 glass rounded-full hover:bg-white/20 transition-colors"
          >
            <X size={20} />
          </button>

          {/* Left: Poster & Quick Info */}
          <div className="w-full md:w-80 flex-shrink-0 relative group">
            <img
              src={anime.images.jpg.large_image_url}
              alt={anime.title}
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
            
            <div className="absolute bottom-6 inset-x-6 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="glass px-3 py-1 rounded-full text-xs font-bold text-yellow-400 flex items-center gap-1">
                  <Star size={14} fill="currentColor" />
                  {anime.score || "N/A"}
                </div>
                <div className="glass px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider">
                  {anime.type}
                </div>
              </div>
              <button 
                onClick={() => setShowPlayer(true)}
                className="w-full py-3 bg-anime-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-anime-primary/80 transition-all active:scale-95"
              >
                <Play size={18} fill="currentColor" />
                Watch Trailer
              </button>
            </div>
          </div>

          {/* Right: Detailed Info */}
          <div className="flex-1 p-8 overflow-y-auto scrollbar-hide">
            {showPlayer && anime.trailer.embed_url ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="aspect-video w-full mb-8 rounded-2xl overflow-hidden bg-black relative"
              >
                <iframe
                  src={anime.trailer.embed_url}
                  title={`${anime.title} trailer`}
                  className="w-full h-full"
                  allowFullScreen
                />
                <button 
                  onClick={() => setShowPlayer(false)}
                  className="absolute top-4 right-4 p-2 glass rounded-full hover:bg-white/20 transition-colors"
                >
                  <X size={16} />
                </button>
              </motion.div>
            ) : null}

            <div className="mb-6">
              <h2 className="text-3xl font-display font-bold text-white mb-1 leading-tight">
                {anime.title}
              </h2>
              {anime.title_english && anime.title_english !== anime.title && (
                <p className="text-sm text-anime-muted italic">{anime.title_english}</p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="glass p-3 rounded-2xl flex flex-col items-center gap-1 text-center">
                <Calendar size={16} className="text-anime-primary" />
                <span className="text-[10px] text-anime-muted uppercase font-bold">Year</span>
                <span className="text-xs font-bold">{anime.year || anime.season || "N/A"}</span>
              </div>
              <div className="glass p-3 rounded-2xl flex flex-col items-center gap-1 text-center">
                <Clock size={16} className="text-anime-primary" />
                <span className="text-[10px] text-anime-muted uppercase font-bold">Duration</span>
                <span className="text-xs font-bold">{anime.duration}</span>
              </div>
              <div className="glass p-3 rounded-2xl flex flex-col items-center gap-1 text-center">
                <Tv size={16} className="text-anime-primary" />
                <span className="text-[10px] text-anime-muted uppercase font-bold">Episodes</span>
                <span className="text-xs font-bold">{anime.episodes || "?"}</span>
              </div>
              <div className="glass p-3 rounded-2xl flex flex-col items-center gap-1 text-center">
                <Film size={16} className="text-anime-primary" />
                <span className="text-[10px] text-anime-muted uppercase font-bold">Status</span>
                <span className="text-xs font-bold">{anime.status}</span>
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xs font-bold text-anime-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                <BookOpen size={14} />
                Synopsis
              </h3>
              <p className="text-sm text-white/80 leading-relaxed font-light">
                {anime.synopsis || "No synopsis available."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {anime.genres.map((genre) => (
                <span
                  key={genre.mal_id}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-white/70 uppercase tracking-wider hover:bg-anime-primary/20 hover:border-anime-primary/30 transition-colors cursor-default"
                >
                  {genre.name}
                </span>
              ))}
              {anime.themes.map((theme) => (
                <span
                  key={theme.mal_id}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-[10px] font-bold text-anime-primary/70 uppercase tracking-wider hover:bg-anime-primary/20 hover:border-anime-primary/30 transition-colors cursor-default"
                >
                  {theme.name}
                </span>
              ))}
            </div>

            {streamingLinks.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xs font-bold text-anime-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Play size={14} />
                  Official Streaming
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {streamingLinks.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between px-4 py-3 glass rounded-xl hover:bg-anime-primary/10 hover:border-anime-primary/30 transition-all group"
                    >
                      <span className="text-xs font-bold truncate">{link.name}</span>
                      <ExternalLink size={12} className="text-anime-muted group-hover:text-anime-primary" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-6 border-t border-white/5 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] text-anime-muted uppercase font-bold">Rating</span>
                <span className="text-xs font-bold text-white/60">{anime.rating}</span>
              </div>
              <a
                href={anime.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs font-bold text-anime-primary hover:underline"
              >
                View on MyAnimeList
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
