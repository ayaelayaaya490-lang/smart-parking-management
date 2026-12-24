import { useState } from "react";

function ParkingHistory({
  sessions = [],
  reservations = [],
  measurements = [],
  realMode = false
}) {
  const [showAllSessions, setShowAllSessions] = useState(false);
  const [showAllMeasurements, setShowAllMeasurements] = useState(false);
  const [showAllReservations, setShowAllReservations] = useState(false);

  const displayedSessions = showAllSessions ? sessions : sessions.slice(0, 5);
  const displayedMeasurements = showAllMeasurements ? measurements : measurements.slice(0, 5);
  const displayedReservations = showAllReservations ? reservations : reservations.slice(0, 5);

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleString("fr-FR");
  }

  function formatDuration(entryTime, exitTime, durationSeconds) {
    if (durationSeconds !== null && durationSeconds !== undefined) {
      const hours = Math.floor(durationSeconds / 3600);
      const minutes = Math.floor((durationSeconds % 3600) / 60);
      const seconds = durationSeconds % 60;
      return `${hours} h ${minutes} min ${seconds} s`;
    }

    if (!exitTime) return "En cours";

    const seconds = Math.max(
      0,
      Math.floor(
        (new Date(exitTime).getTime() - new Date(entryTime).getTime()) / 1000
      )
    );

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
          <>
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
                  {displayedSessions.map((session, index) => (
                    <tr key={session.id || index}>
                      <td>{session.spotId || "—"}</td>
                      <td>{formatDate(session.entryTime)}</td>
                      <td>{formatDate(session.exitTime)}</td>
                      <td>
                        {formatDuration(
                          session.entryTime,
                          session.exitTime,
                          session.durationSeconds
                        )}
                      </td>
                      <td>{session.source === "real" ? "Réel" : "Simulation"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {sessions.length > 5 && (
              <button onClick={() => setShowAllSessions(previous => !previous)}>
                {showAllSessions ? "Voir moins" : "Voir tout"}
              </button>
            )}
          </>
        )}
      </section>

      {realMode && (
        <section className="dashboard-panel">
          <h2>Historique des mesures</h2>

          {measurements.length === 0 ? (
            <p>Aucune mesure enregistrée pour le moment.</p>
          ) : (
            <>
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
                    {displayedMeasurements.map((measurement, index) => (
                      <tr key={measurement._id || index}>
                        <td>
                          {typeof measurement.deviceId === "object"
                            ? measurement.deviceId?.deviceId || "—"
                            : measurement.deviceId || "—"}
                        </td>
                        <td>{measurement.slotNumber || "—"}</td>
                        <td>{measurement.occupied ? "Occupée" : "Libre"}</td>
                        <td>
                          {formatDate(
                            measurement.timestamp || measurement.createdAt
                          )}
                        </td>
                        <td>{measurement.source || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {measurements.length > 5 && (
                <button onClick={() => setShowAllMeasurements(previous => !previous)}>
                  {showAllMeasurements ? "Voir moins" : "Voir tout"}
                </button>
              )}
            </>
          )}
        </section>
      )}

      <section className="dashboard-panel" id="reservations">
        <h2>Historique des réservations</h2>

        {reservations.length === 0 ? (
          <p>Aucune réservation enregistrée pour le moment.</p>
        ) : (
          <>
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
                  {displayedReservations.map((reservation, index) => (
                    <tr key={reservation.id || index}>
                      <td>{reservation.spotId || reservation.slotNumber || "—"}</td>
                      <td>{formatDate(reservation.createdAt)}</td>
                      <td>
                        {reservationLabels[reservation.status] || reservation.status || "—"}
                      </td>
                      <td>{reservation.source === "real" ? "Réel" : "Simulation"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {reservations.length > 5 && (
              <button onClick={() => setShowAllReservations(previous => !previous)}>
                {showAllReservations ? "Voir moins" : "Voir tout"}
              </button>
            )}
          </>
        )}
      </section>
    </>
  );
}

export default ParkingHistory;