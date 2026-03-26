import { motion } from "motion/react";
import { Star, Play, Info } from "lucide-react";
import { Anime } from "../types";
import { cn } from "../lib/utils";

interface AnimeCardProps {
  anime: Anime;
  onClick: (anime: Anime) => void;
  onWatchClick?: (anime: Anime) => void;
}

export function AnimeCard({ anime, onClick, onWatchClick }: AnimeCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      className="group relative aspect-[2/3] overflow-hidden rounded-xl bg-anime-card cursor-pointer anime-card-hover"
      onClick={() => onClick(anime)}
    >
      <img
        src={anime.images.jpg.large_image_url}
        alt={anime.title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      
      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-4 translate-y-4 transition-transform duration-300 group-hover:translate-y-0">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold">
            <Star size={12} fill="currentColor" />
            {anime.score || "N/A"}
          </div>
          <span className="text-[10px] text-white/60 uppercase tracking-wider font-semibold">
            {anime.type}
          </span>
        </div>
        
        <h3 className="text-sm font-bold text-white line-clamp-2 leading-tight mb-2">
          {anime.title}
        </h3>
        
        <div className="flex gap-2">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onWatchClick?.(anime);
            }}
            className="flex-1 flex items-center justify-center gap-1 bg-anime-primary text-white text-[10px] font-bold py-1.5 rounded uppercase tracking-tighter hover:bg-anime-primary/80 transition-colors"
          >
            <Play size={10} fill="currentColor" />
            Watch
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClick(anime);
            }}
            className="p-1.5 bg-white/10 text-white rounded hover:bg-white/20 transition-colors"
          >
            <Info size={12} />
          </button>
        </div>
      </div>

      {/* Score Badge (Always visible) */}
      <div className="absolute top-2 right-2 glass px-2 py-1 rounded text-[10px] font-bold text-white group-hover:opacity-0 transition-opacity">
        {anime.score || "N/A"}
      </div>
    </motion.div>
  );
}
