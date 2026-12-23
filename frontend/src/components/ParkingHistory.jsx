function ParkingHistory({ sessions = [], reservations = [], measurements = [], realMode = false }) {
  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("fr-FR");
  }
  function formatDuration(entryTime, exitTime, durationSeconds) {
    if (durationSeconds !== null && durationSeconds !== undefined) {
      const hours = Math.floor(durationSeconds / 3600);
      const minutes = Math.floor((durationSeconds % 3600) / 60);
      const seconds = durationSeconds % 60;
      return `${hours} h ${minutes} min ${seconds} s`;
    }
    if (!exitTime) return "En cours";
    const seconds = Math.max(0, Math.floor((new Date(exitTime).getTime() - new Date(entryTime).getTime()) / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours} h ${minutes} min ${seconds % 60} s`;
  }
  const reservationLabels = {
    ACTIVE: "Active",
    CANCELLED: "Annulée",
    USED: "Utilisée"
  };
  return (
    <>
      <section className="dashboard-panel" id="history">
        <h2>Historique des stationnements</h2>
        {sessions.length === 0 ? (
          <p>Aucun stationnement enregistré pour le moment.</p>
        ) : (
          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Place</th>
                  <th>Entrée</th>
                  <th>Sortie</th>
                  <th>Durée</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session, index) => (
                  <tr key={session.id || index}>
                    <td>{session.spotId || "—"}</td>
                    <td>{formatDate(session.entryTime)}</td>
                    <td>{formatDate(session.exitTime)}</td>
                    <td>{formatDuration(session.entryTime, session.exitTime, session.durationSeconds)}</td>
                    <td>{session.source === "real" ? "Réel" : "Simulation"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {realMode && (
        <section className="dashboard-panel">
          <h2>Historique des mesures</h2>
          {measurements.length === 0 ? (
            <p>Aucune mesure enregistrée pour le moment.</p>
          ) : (
            <div className="table-container">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Appareil</th>
                    <th>Place</th>
                    <th>État</th>
                    <th>Date</th>
                    <th>Source</th>
                  </tr>
                </thead>
                <tbody>
                  {measurements.map((measurement, index) => (
                    <tr key={measurement._id || index}>
                      <td>{measurement.deviceId || "—"}</td>
                      <td>{measurement.slotNumber || "—"}</td>
                      <td>{measurement.occupied ? "Occupée" : "Libre"}</td>
                      <td>{formatDate(measurement.timestamp || measurement.createdAt)}</td>
                      <td>{measurement.source || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      <section className="dashboard-panel" id="reservations">
        <h2>Historique des réservations</h2>
        {reservations.length === 0 ? (
          <p>{realMode ? "La gestion des réservations réelles n'est pas encore disponible." : "Aucune réservation disponible."}</p>
        ) : (
          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Place</th>
                  <th>Date de réservation</th>
                  <th>État</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map(reservation => (
                  <tr key={reservation.id}>
                    <td>{reservation.spotId}</td>
                    <td>{formatDate(reservation.createdAt)}</td>
                    <td>{reservationLabels[reservation.status] || reservation.status}</td>
                    <td>{reservation.source === "real" ? "Réel" : "Simulation"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
export default ParkingHistory;