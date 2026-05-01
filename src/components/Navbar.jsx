import { Link, useLocation } from "react-router-dom";
import { Film, Plus } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import GlobalSearch from "./GlobalSearch";
import { useProfile } from "@/hooks/useProfile";

export default function Navbar({ onAddMovie }) {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const { activeProfile } = useProfile();

  useState(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-background/90 backdrop-blur-xl border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Film className="w-5 h-5 text-primary" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            AETHER<span className="text-primary">.</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link
            to="/"
            className={`text-sm font-medium tracking-wide transition-colors ${
              location.pathname === "/" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Discover
          </Link>
          <Link
            to="/library"
            className={`text-sm font-medium tracking-wide transition-colors ${
              location.pathname === "/library" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Archive
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <GlobalSearch />
          <Link to="/profiles" title="Switch Profile">
            {activeProfile ? (
              <div
                className="w-9 h-9 rounded-lg overflow-hidden border-2 border-border hover:border-primary transition-colors flex-shrink-0"
                style={{ background: activeProfile.avatar_url ? undefined : (activeProfile.color || "#805ad5") }}
              >
                {activeProfile.avatar_url ? (
                  <img src={activeProfile.avatar_url} alt={activeProfile.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold">
                    {activeProfile.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-9 h-9 rounded-lg bg-secondary border border-border flex items-center justify-center hover:border-primary transition-colors">
                <span className="text-xs text-muted-foreground font-medium">?</span>
              </div>
            )}
          </Link>
          <button
            onClick={onAddMovie}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Film</span>
          </button>
        </div>
      </div>
    </motion.nav>
  );
}