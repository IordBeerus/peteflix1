import { Outlet } from "react-router-dom";
import { useState } from "react";
import Navbar from "./Navbar";
import AddMovieModal from "./AddMovieModal";

export default function Layout() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleMovieAdded = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar onAddMovie={() => setShowAddModal(true)} />
      <main key={refreshKey}>
        <Outlet context={{ onAddMovie: () => setShowAddModal(true), refreshKey }} />
      </main>
      <AddMovieModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onMovieAdded={handleMovieAdded}
      />
    </div>
  );
}