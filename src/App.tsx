import { useState, useEffect, useCallback } from "react";
import { Search, TrendingUp, Sparkles, Menu, X, Filter, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Anime, JikanResponse } from "./types";
import { AnimeCard } from "./components/AnimeCard";
import { GenreSidebar } from "./components/GenreSidebar";
import { AnimeSensei } from "./components/AnimeSensei";
import { AnimeDetails } from "./components/AnimeDetails";
import { cn } from "./lib/utils";

export default function App() {
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null);
  const [initialShowPlayer, setInitialShowPlayer] = useState(false);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'home' | 'trending' | 'seasonal' | 'top'>('home');

  const fetchAnime = useCallback(async () => {
    setLoading(true);
    try {
      let url = "";
      
      if (searchQuery) {
        url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(searchQuery)}&page=${page}&limit=24`;
      } else if (selectedGenre) {
        url = `https://api.jikan.moe/v4/anime?genres=${selectedGenre}&page=${page}&limit=24`;
      } else if (viewMode === 'trending') {
        url = `https://api.jikan.moe/v4/top/anime?filter=airing&page=${page}&limit=24`;
      } else if (viewMode === 'seasonal') {
        url = `https://api.jikan.moe/v4/seasons/now?page=${page}&limit=24`;
      } else if (viewMode === 'top') {
        url = `https://api.jikan.moe/v4/top/anime?page=${page}&limit=24`;
      } else {
        // home
        url = `https://api.jikan.moe/v4/top/anime?page=${page}&limit=24`;
      }

      const response = await fetch(url);
      const data: JikanResponse<Anime[]> = await response.json();
      
      setAnimeList(data.data || []);
      setHasNextPage(data.pagination?.has_next_page || false);
    } catch (error) {
      console.error("Failed to fetch anime:", error);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, selectedGenre, viewMode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAnime();
    }, 500); // Debounce search
    return () => clearTimeout(timer);
  }, [fetchAnime]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPage(1);
  };

  const handleGenreSelect = (genreId: number | null) => {
    setSelectedGenre(genreId);
    setSearchQuery("");
    setViewMode('home');
    setPage(1);
    setIsSidebarOpen(false);
  };

  const handleViewModeChange = (mode: 'home' | 'trending' | 'seasonal' | 'top') => {
    setViewMode(mode);
    setSearchQuery("");
    setSelectedGenre(null);
    setPage(1);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 glass border-b border-white/5 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-8 h-8 bg-anime-primary rounded-lg flex items-center justify-center shadow-lg shadow-anime-primary/20 group-hover:rotate-12 transition-transform">
              <Sparkles className="text-white" size={18} />
            </div>
            <h1 className="text-xl font-display font-bold tracking-tight text-white">
              Anime<span className="text-anime-primary">Explorer</span>
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => handleViewModeChange('home')}
              className={cn(
                "text-sm font-bold transition-colors",
                viewMode === 'home' && !searchQuery && !selectedGenre ? "text-anime-primary" : "text-anime-muted hover:text-white"
              )}
            >
              Home
            </button>
            <button 
              onClick={() => handleViewModeChange('trending')}
              className={cn(
                "text-sm font-bold transition-colors",
                viewMode === 'trending' ? "text-anime-primary" : "text-anime-muted hover:text-white"
              )}
            >
              Trending
            </button>
            <button 
              onClick={() => handleViewModeChange('seasonal')}
              className={cn(
                "text-sm font-bold transition-colors",
                viewMode === 'seasonal' ? "text-anime-primary" : "text-anime-muted hover:text-white"
              )}
            >
              Seasonal
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-1 max-w-md mx-8">
          <div className="relative w-full group">
            {loading ? (
              <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 text-anime-primary animate-spin" size={16} />
            ) : (
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-anime-muted group-focus-within:text-anime-primary transition-colors" size={16} />
            )}
            <input
              type="text"
              placeholder="Search anime..."
              value={searchQuery}
              onChange={handleSearch}
              className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-10 text-sm focus:outline-none focus:border-anime-primary focus:bg-white/10 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => { setSearchQuery(""); setPage(1); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-anime-muted hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => handleViewModeChange('top')}
            className={cn(
              "hidden sm:flex items-center gap-2 glass px-4 py-2 rounded-full text-xs font-bold transition-all",
              viewMode === 'top' ? "bg-anime-primary text-white" : "hover:bg-white/10"
            )}
          >
            <TrendingUp size={14} className={cn(viewMode === 'top' ? "text-white" : "text-anime-primary")} />
            Top Ranked
          </button>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 glass rounded-lg hover:bg-white/10 transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <div className="flex flex-1">
        {/* Sidebar */}
        <GenreSidebar selectedGenre={selectedGenre} onSelectGenre={handleGenreSelect} />

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="fixed inset-0 z-50 lg:hidden bg-anime-bg p-6 pt-20 overflow-y-auto"
            >
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="absolute top-4 right-4 p-2 glass rounded-lg"
              >
                <X size={20} />
              </button>
              <GenreSidebar selectedGenre={selectedGenre} onSelectGenre={handleGenreSelect} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-10">
          {/* Hero Section (Only on first page and no search) */}
          {page === 1 && !searchQuery && !selectedGenre && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative h-[400px] rounded-3xl overflow-hidden mb-12 group"
            >
              <img
                src="https://picsum.photos/seed/anime/1920/1080?blur=2"
                alt="Hero"
                className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-anime-bg via-anime-bg/40 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center p-12 max-w-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-anime-primary text-white text-[10px] font-bold rounded-full uppercase tracking-widest">Featured</span>
                  <span className="text-white/60 text-xs font-bold">Spring 2026 Season</span>
                </div>
                <h2 className="text-5xl font-display font-bold text-white mb-6 leading-tight">
                  Discover Your Next <br />
                  <span className="text-anime-primary italic">Favorite Journey</span>
                </h2>
                <p className="text-anime-muted text-lg mb-8 font-light max-w-md">
                  Explore thousands of titles, from legendary classics to the latest seasonal releases.
                </p>
                <div className="flex gap-4">
                  <button className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-anime-primary hover:text-white transition-all active:scale-95">
                    Explore Now
                  </button>
                  <button className="px-8 py-3 glass text-white font-bold rounded-xl hover:bg-white/10 transition-all active:scale-95">
                    Watch Trailer
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Section Title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-white flex items-center gap-3">
                {searchQuery 
                  ? `Search results for "${searchQuery}"` 
                  : selectedGenre 
                    ? "Category Results" 
                    : viewMode === 'trending' 
                      ? "Trending Now" 
                      : viewMode === 'seasonal' 
                        ? "This Season" 
                        : viewMode === 'top' 
                          ? "Top Ranked" 
                          : "Recommended for You"}
                {loading && <Loader2 size={20} className="animate-spin text-anime-primary" />}
              </h2>
              <p className="text-anime-muted text-sm mt-1">
                {animeList.length} titles found
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button className="p-2 glass rounded-lg hover:bg-white/10 transition-colors">
                <Filter size={18} />
              </button>
            </div>
          </div>

          {/* Anime Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-6">
            <AnimatePresence mode="popLayout">
              {animeList.map((anime) => (
                <AnimeCard
                  key={anime.mal_id}
                  anime={anime}
                  onClick={(a) => {
                    setSelectedAnime(a);
                    setInitialShowPlayer(false);
                  }}
                  onWatchClick={(a) => {
                    setSelectedAnime(a);
                    setInitialShowPlayer(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Pagination */}
          <div className="mt-16 flex items-center justify-center gap-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="flex items-center gap-2 glass px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all active:scale-95"
            >
              <ChevronLeft size={18} />
              Previous
            </button>
            <div className="glass px-6 py-3 rounded-xl text-sm font-bold text-anime-primary">
              Page {page}
            </div>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={!hasNextPage || loading}
              className="flex items-center gap-2 glass px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white/10 transition-all active:scale-95"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="p-12 border-t border-white/5 bg-black/40 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-anime-primary rounded-lg flex items-center justify-center">
                <Sparkles className="text-white" size={18} />
              </div>
              <h1 className="text-xl font-display font-bold tracking-tight text-white">
                Anime<span className="text-anime-primary">Explorer</span>
              </h1>
            </div>
            <p className="text-anime-muted text-sm leading-relaxed max-w-sm">
              Your ultimate destination for discovering and exploring the vast world of anime. 
              Powered by Jikan API and Gemini AI for personalized recommendations.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Quick Links</h4>
            <ul className="space-y-4 text-sm text-anime-muted">
              <li><a href="#" className="hover:text-anime-primary transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-anime-primary transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-anime-primary transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-anime-primary transition-colors">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-widest">Community</h4>
            <ul className="space-y-4 text-sm text-anime-muted">
              <li><a href="#" className="hover:text-anime-primary transition-colors">Discord</a></li>
              <li><a href="#" className="hover:text-anime-primary transition-colors">Twitter</a></li>
              <li><a href="#" className="hover:text-anime-primary transition-colors">Reddit</a></li>
              <li><a href="#" className="hover:text-anime-primary transition-colors">Instagram</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-anime-muted">
            &copy; 2026 Anime Explorer. All rights reserved.
          </p>
          <div className="flex gap-6">
            <span className="text-[10px] font-mono text-white/20">Data provided by MyAnimeList</span>
          </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <AnimeDetails 
        anime={selectedAnime} 
        onClose={() => setSelectedAnime(null)} 
        initialShowPlayer={initialShowPlayer}
      />
      <AnimeSensei />
    </div>
  );
}
