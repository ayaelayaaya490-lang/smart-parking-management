function Sidebar({ user, onLogout }) {
  const isAdmin = user?.role === "ADMIN";
  return (
    <aside className="sidebar">
      <h2>SmartPark</h2>
      <p className="sidebar-role">
        {isAdmin ? "Espace Administrateur" : "Espace Utilisateur"}
      </p>
      <nav>
        <a href="#dashboard">Tableau de bord</a>
        <a href="#parking">Places de parking</a>
        {isAdmin ? (
          <>
            <a href="#users">Gestion des utilisateurs</a>
            <a href="#devices">Gestion des appareils</a>
            <a href="#parking-management">Gestion des places</a>
            <a href="#thresholds">Gestion des seuils</a>
            <a href="#audit">Journal d'activité</a>
          </>
        ) : (
          <>
            <a href="#alerts">Mes alertes</a>
            <a href="#history">Mon historique</a>
          </>
        )}
      </nav>
      <button className="logout-button" onClick={onLogout}>
        Déconnexion
      </button>
    </aside>
  );
}
export default Sidebar;