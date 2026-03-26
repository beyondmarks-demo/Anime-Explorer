import { useEffect, useState } from "react";
import { Genre } from "../types";
import { cn } from "../lib/utils";
import { Hash, Layers } from "lucide-react";

interface GenreSidebarProps {
  selectedGenre: number | null;
  onSelectGenre: (genreId: number | null) => void;
}

export function GenreSidebar({ selectedGenre, onSelectGenre }: GenreSidebarProps) {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch("https://api.jikan.moe/v4/genres/anime");
        const data = await response.json();
        // Combine genres and themes if needed, but Jikan usually separates them
        // Let's just take the main genres for now
        setGenres(data.data || []);
      } catch (error) {
        console.error("Failed to fetch genres:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGenres();
  }, []);

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:flex flex-col gap-6 p-6 border-r border-white/5 bg-black/20 overflow-y-auto h-[calc(100vh-64px)] sticky top-16">
      <div>
        <h2 className="text-xs font-bold text-anime-muted uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
          <Layers size={14} />
          Categories
        </h2>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => onSelectGenre(null)}
            className={cn(
              "text-left px-3 py-2 rounded-lg text-sm transition-all duration-200",
              selectedGenre === null
                ? "bg-anime-primary text-white font-bold shadow-lg shadow-anime-primary/20"
                : "text-anime-muted hover:bg-white/5 hover:text-white"
            )}
          >
            All Anime
          </button>
          {loading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-8 w-full bg-white/5 animate-pulse rounded-lg" />
            ))
          ) : (
            genres.map((genre) => (
              <button
                key={genre.mal_id}
                onClick={() => onSelectGenre(genre.mal_id)}
                className={cn(
                  "text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 flex items-center justify-between group",
                  selectedGenre === genre.mal_id
                    ? "bg-anime-primary text-white font-bold shadow-lg shadow-anime-primary/20"
                    : "text-anime-muted hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="truncate">{genre.name}</span>
                <span className={cn(
                  "text-[10px] opacity-50 group-hover:opacity-100",
                  selectedGenre === genre.mal_id && "opacity-100"
                )}>
                  {genre.count}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5">
        <div className="glass p-4 rounded-xl">
          <p className="text-[10px] text-anime-muted uppercase tracking-widest mb-2 font-bold">Powered by</p>
          <p className="text-xs font-mono text-white/80">Jikan API v4</p>
        </div>
      </div>
    </aside>
  );
}
