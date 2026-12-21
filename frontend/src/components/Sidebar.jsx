function Sidebar({ onLogout }) {
  return (
    <aside className="sidebar">
      <h2>SmartPark</h2>

      <nav>
        <a href="#dashboard">Tableau de bord</a>
        <a href="#parking">Places de parking</a>
        <a href="#reservations">Réservations</a>
        <a href="#history">Historique</a>
      </nav>

      <button
        className="logout-button"
        onClick={onLogout}
      >
        Quitter la démonstration
      </button>
    </aside>
  );
}

export default Sidebar;