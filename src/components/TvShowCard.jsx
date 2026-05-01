import { motion } from "framer-motion";
import { Tv, Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useWatchlist } from "@/hooks/useWatchlist.jsx";

export default function TvShowCard({ show, index = 0 }) {
  const [imageError, setImageError] = useState(false);
  const { isInWatchlist, toggle } = useWatchlist();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="w-[200px] md:w-[240px] flex-shrink-0 group"
    >
      <Link to={`/show/${show.id}`} className="block">
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-secondary">
          {show.poster_url && !imageError ? (
            <img
              src={show.poster_url}
              alt={show.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-secondary to-background gap-2">
              <Tv className="w-10 h-10 text-muted-foreground/30" />
              <span className="text-2xl font-black text-muted-foreground/20 tracking-tighter">
                {show.title?.charAt(0) || "?"}
              </span>
            </div>
          )}

          {/* TV badge */}
          <div className="absolute top-3 left-3">
            <span className="px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase bg-primary/20 text-primary rounded border border-primary/30">
              SERIES
            </span>
          </div>

          {/* Bookmark button */}
          <button
            onClick={(e) => { e.preventDefault(); toggle({ ...show, item_type: "tvshow" }); }}
            className={`absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center transition-all ${isInWatchlist(show.id) ? "bg-primary text-primary-foreground" : "bg-black/50 text-white hover:bg-primary/80"}`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isInWatchlist(show.id) ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="mt-3 px-1">
          <h3 className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
            {show.title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {show.year && <span className="text-xs text-muted-foreground">{show.year}</span>}
            {show.genre && (
              <>
                <span className="text-xs text-muted-foreground/40">·</span>
                <span className="text-xs text-muted-foreground">{show.genre}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}