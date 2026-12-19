
function ParkingHistory({ sessions, reservations }) {

  function formatDate(timestamp) {
    if (timestamp === null) return "—";

    return new Date(timestamp).toLocaleString("fr-FR");
  }

  function formatDuration(entryTime, exitTime) {
    if (exitTime === null) return "En cours";

    const seconds = Math.floor(
      (exitTime - entryTime) / 1000
    );

    const minutes = Math.floor(seconds / 60);

    return `${minutes} min ${seconds % 60} s`;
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
              {sessions.map(session => (
                <tr key={session.id}>
                  <td>{session.spotId}</td>
                  <td>{formatDate(session.entryTime)}</td>
                  <td>{formatDate(session.exitTime)}</td>
                  <td>
                    {formatDuration(
                      session.entryTime,
                      session.exitTime
                    )}
                  </td>
                  <td>Simulation</td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </section>

      <section
        className="dashboard-panel"
        id="reservations"
      >

        <h2>Historique des réservations</h2>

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
                  <td>
                    {reservationLabels[reservation.status]}
                  </td>
                  <td>Simulation</td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </section>
    </>
  );
}

export default ParkingHistory;
