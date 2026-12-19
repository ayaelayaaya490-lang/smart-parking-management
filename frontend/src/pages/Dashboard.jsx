
import { useState } from "react";
import Sidebar from "../components/Sidebar";

function Dashboard({ onLogout }) {

  const [spots, setSpots] = useState([
    { id: "P01", status: "AVAILABLE" },
    { id: "P02", status: "OCCUPIED" },
    { id: "P03", status: "RESERVED" },
    { id: "P04", status: "OUT_OF_SERVICE" }
  ]);

  const [selectedId, setSelectedId] = useState("P01");
  const [message, setMessage] = useState("");

  const selectedSpot = spots.find(
    spot => spot.id === selectedId
  );

  const available = spots.filter(
    s => s.status === "AVAILABLE"
  ).length;

  const occupied = spots.filter(
    s => s.status === "OCCUPIED"
  ).length;

  const reserved = spots.filter(
    s => s.status === "RESERVED"
  ).length;

  const outOfService = spots.filter(
    s => s.status === "OUT_OF_SERVICE"
  ).length;

  const activeSpots = spots.length - outOfService;

  const rate = activeSpots > 0
    ? (occupied / activeSpots * 100).toFixed(1)
    : 0;

  const labels = {
    AVAILABLE: "Libre",
    OCCUPIED: "Occupée",
    RESERVED: "Réservée",
    OUT_OF_SERVICE: "Hors service"
  };

  function updateSpot(newStatus) {
    setSpots(previous =>
      previous.map(spot =>
        spot.id === selectedId
          ? { ...spot, status: newStatus }
          : spot
      )
    );

    setMessage(
      `${selectedId} : ${labels[newStatus]} (simulation)`
    );
  }

  return (
    <div className="dashboard-layout">

      <Sidebar onLogout={onLogout} />

      <main className="dashboard-content" id="dashboard">

        <header className="dashboard-header">
          <h1>Tableau de bord</h1>
          <span className="demo-badge">
            Données fictives
          </span>
        </header>

        <div className="stats-grid">

          <div className="stat-card">
            <p>Places libres</p>
            <h2 className="green-text">{available}</h2>
          </div>

          <div className="stat-card">
            <p>Places occupées</p>
            <h2 className="red-text">{occupied}</h2>
          </div>

          <div className="stat-card">
            <p>Places réservées</p>
            <h2 className="blue-text">{reserved}</h2>
          </div>

          <div className="stat-card">
            <p>Hors service</p>
            <h2>{outOfService}</h2>
          </div>

        </div>

        <section className="dashboard-panel">

          <h2>Taux d'occupation</h2>

          <h2 className="green-text">{rate}%</h2>

          <div className="progress-bar">
            <div
              className="progress-value"
              style={{ width: `${rate}%` }}
            />
          </div>

        </section>

        <section className="dashboard-panel" id="parking">

          <h2>Plan du parking</h2>

          <div className="parking-grid">

            {spots.map(spot => (
              <button
                key={spot.id}
                aria-pressed={selectedId === spot.id}
                className={
                  `parking-card ${spot.status} ${
                    selectedId === spot.id
                      ? "selected-spot"
                      : ""
                  }`
                }
                onClick={() => {
                  setSelectedId(spot.id);
                  setMessage("");
                }}
              >
                <h3>{spot.id}</h3>
                <p>{labels[spot.status]}</p>
              </button>
            ))}

          </div>

        </section>

        <section className="dashboard-panel">

          <h2>Gestion de la place {selectedSpot.id}</h2>

          <p>
            État actuel : {labels[selectedSpot.status]}
          </p>

          <div className="action-buttons">

            <button
              disabled={selectedSpot.status !== "AVAILABLE"}
              onClick={() => updateSpot("RESERVED")}
            >
              Réserver
            </button>

            <button
              disabled={selectedSpot.status !== "RESERVED"}
              onClick={() => updateSpot("AVAILABLE")}
            >
              Annuler la réservation
            </button>

            <button
              disabled={
                !["AVAILABLE", "RESERVED"].includes(
                  selectedSpot.status
                )
              }
              onClick={() => updateSpot("OCCUPIED")}
            >
              Simuler une arrivée
            </button>

            <button
              disabled={selectedSpot.status !== "OCCUPIED"}
              onClick={() => updateSpot("AVAILABLE")}
            >
              Simuler une sortie
            </button>

          </div>

          <p className="action-message" role="status">
            {message}
          </p>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;
