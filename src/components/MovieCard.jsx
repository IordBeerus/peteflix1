import { motion } from "framer-motion";
import { Play, ExternalLink, Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useWatchlist } from "@/hooks/useWatchlist.jsx";

export default function MovieCard({ movie, index = 0, size = "normal" }) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { isInWatchlist, toggle } = useWatchlist();

  const sizeClasses = {
    normal: "w-[200px] md:w-[240px] flex-shrink-0",
    large: "w-[300px] md:w-[380px] flex-shrink-0",
    grid: "w-full"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={`${sizeClasses[size]} group`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-secondary">
          {movie.poster_url && !imageError ? (
            <img
              src={movie.poster_url}
              alt={movie.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-secondary to-background">
              <span className="text-4xl font-black text-muted-foreground/20 tracking-tighter">
                {movie.title?.charAt(0) || "?"}
              </span>
            </div>
          )}

          {/* Hover overlay */}
          <div className={`absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent transition-opacity duration-300 ${isHovered ? "opacity-100" : "opacity-0"}`}>
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                  <Play className="w-4 h-4 text-primary-foreground fill-current ml-0.5" />
                </div>
                <a
                  href={movie.drive_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="w-10 h-10 rounded-full bg-secondary/80 backdrop-blur-sm flex items-center justify-center border border-border hover:bg-secondary transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Bookmark button */}
          <button
            onClick={(e) => { e.preventDefault(); toggle({ ...movie, item_type: "movie" }); }}
            className={`absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center transition-all ${isInWatchlist(movie.id) ? "bg-primary text-primary-foreground" : "bg-black/50 text-white hover:bg-primary/80"}`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isInWatchlist(movie.id) ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="mt-3 px-1">
          <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {movie.year && (
              <span className="text-xs text-muted-foreground">{movie.year}</span>
            )}
            {movie.genre && (
              <>
                <span className="text-xs text-muted-foreground/40">·</span>
                <span className="text-xs text-muted-foreground">{movie.genre}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}