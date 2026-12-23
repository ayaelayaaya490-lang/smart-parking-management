import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import ParkingHistory from "../components/ParkingHistory";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import AdminPanel from "../components/AdminPanel";
function Dashboard({ user, demo, onLogout }) {
  const isAdmin = user?.role === "ADMIN";
  const [spots, setSpots] = useState(demo ? [
    { id: "P01", status: "AVAILABLE" },
    { id: "P02", status: "OCCUPIED" },
    { id: "P03", status: "RESERVED" },
    { id: "P04", status: "OUT_OF_SERVICE" }
  ] : []);
  const [selectedId, setSelectedId] = useState("P01");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(!demo);
  const [statistics, setStatistics] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [peakHours, setPeakHours] = useState([]);
  const [peakHoursLoading, setPeakHoursLoading] = useState(false);
  const [periodDays, setPeriodDays] = useState(7);
  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [commandLoading, setCommandLoading] = useState(false);
  const [sessions, setSessions] = useState([
    {
      id: "SESSION-DEMO-01",
      spotId: "P02",
      entryTime: Date.now() - 15 * 60 * 1000,
      exitTime: null,
      source: "simulated"
    }
  ]);
  const [reservations, setReservations] = useState([
    {
      id: "RES-DEMO-01",
      spotId: "P03",
      createdAt: Date.now(),
      status: "ACTIVE",
      source: "simulated"
    }
  ]);

  useEffect(() => {
    if (demo) return;
    async function loadDashboard() {
      setLoading(true);
      try {
        const results = await Promise.allSettled([
          api.getParking(),
          api.getOverview(),
          api.getMeasurements(),
          api.getSessions()
        ]);
        if (results[0].status === "fulfilled") {
          const parkingData = results[0].value;
          const parkingList = Array.isArray(parkingData) ? parkingData : [];
          const formattedSpots = parkingList.map(slot => ({
            id: slot.slotNumber,
            status: slot.status,
            device: slot.device || null,
            databaseId: slot._id
          }));
          setSpots(formattedSpots);
          if (formattedSpots.length > 0) {
            setSelectedId(formattedSpots[0].id);
          }
        } else {
          setMessage(`Erreur des places: ${results[0].reason.message}`);
        }
        if (results[1].status === "fulfilled") {
          setStatistics(results[1].value.statistics || null);
        }
        if (results[2].status === "fulfilled") {
          const measurementData = results[2].value;
          setMeasurements(
            Array.isArray(measurementData.measurements)
              ? measurementData.measurements
              : []
          );
        }
        if (results[3].status === "fulfilled") {
          const sessionData = results[3].value;
          setSessions(
            Array.isArray(sessionData.sessions)
              ? sessionData.sessions.map(session => ({
                  id: session._id,
                  spotId: session.slotNumber,
                  entryTime: session.entryTime,
                  exitTime: session.exitTime,
                  durationSeconds: session.durationSeconds,
                  source: session.source
                }))
              : []
          );
        } else {
          setMessage("Impossible de charger l'historique des stationnements.");
        }
      } catch (error) {
        setMessage(error.message || "Erreur de chargement.");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [demo]);

  useEffect(() => {
    if (demo) return;
    let active = true;
    async function loadAlerts() {
      setAlertsLoading(true);
      try {
        const result = await api.getAlerts();
        if (active) {
          setAlerts(Array.isArray(result.alerts) ? result.alerts : []);
        }
      } catch (error) {
        if (active) {
          setMessage(error.message || "Impossible de charger les alertes.");
        }
      } finally {
        if (active) setAlertsLoading(false);
      }
    }
    loadAlerts();
    const interval = setInterval(loadAlerts, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [demo]);

  useEffect(() => {
    if (demo) return;
    let active = true;
    async function loadPeakHours() {
      setPeakHoursLoading(true);
      try {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - periodDays);
        const result = await api.getPeakHours(
          startDate.toISOString(),
          endDate.toISOString()
        );
        const data = result.peakHours || result.data?.peakHours || [];
        if (active) {
          setPeakHours(
            data.map(item => ({
              hour: item._id,
              occupiedSlots: item.occupiedSlots || 0
            }))
          );
        }
      } catch (error) {
        if (active) {
          setMessage(error.message || "Impossible de charger les statistiques.");
        }
      } finally {
        if (active) setPeakHoursLoading(false);
      }
    }
    loadPeakHours();
    return () => {
      active = false;
    };
  }, [demo, periodDays]);

  const selectedSpot = spots.find(spot => spot.id === selectedId) || spots[0] || null;
  const available = demo
    ? spots.filter(spot => spot.status === "AVAILABLE").length
    : statistics?.available ?? spots.filter(spot => spot.status === "AVAILABLE").length;
  const occupied = demo
    ? spots.filter(spot => spot.status === "OCCUPIED").length
    : statistics?.occupied ?? spots.filter(spot => spot.status === "OCCUPIED").length;
  const reserved = demo
    ? spots.filter(spot => spot.status === "RESERVED").length
    : statistics?.reserved ?? spots.filter(spot => spot.status === "RESERVED").length;
  const outOfService = demo
    ? spots.filter(spot => spot.status === "OUT_OF_SERVICE").length
    : statistics?.outOfService ?? spots.filter(spot => spot.status === "OUT_OF_SERVICE").length;
  const activeSpots = demo
    ? spots.length - outOfService
    : statistics?.totalSlots !== undefined
      ? statistics.totalSlots - outOfService
      : spots.length - outOfService;
  const rate = demo
    ? activeSpots > 0 ? (occupied / activeSpots * 100).toFixed(1) : 0
    : statistics?.occupancyRate ?? (activeSpots > 0 ? (occupied / activeSpots * 100).toFixed(1) : 0);
  const unreadAlerts = alerts.filter(alert => !alert.isRead).length;
  const labels = {
    AVAILABLE: "Libre",
    OCCUPIED: "Occupée",
    RESERVED: "Réservée",
    OUT_OF_SERVICE: "Hors service"
  };
  const alertLabels = {
    DEVICE_OFFLINE: "Appareil déconnecté",
    PARKING_EVENT: "Événement de stationnement",
    SYSTEM: "Notification système"
  };

  async function handleMarkAlertAsRead(id) {
    try {
      await api.markAlertAsRead(id);
      setAlerts(previous =>
        previous.map(alert =>
          alert._id === id ? { ...alert, isRead: true } : alert
        )
      );
    } catch (error) {
      setMessage(error.message || "Impossible de modifier la notification.");
    }
  }

  function updateSpot(newStatus) {
    if (!selectedSpot) return;
    const oldStatus = selectedSpot.status;
    const now = Date.now();
    const validTransitions = {
      AVAILABLE: ["RESERVED", "OCCUPIED"],
      RESERVED: ["AVAILABLE", "OCCUPIED"],
      OCCUPIED: ["AVAILABLE"],
      OUT_OF_SERVICE: []
    };
    if (!validTransitions[oldStatus]?.includes(newStatus)) return;
    if (newStatus === "RESERVED") {
      setReservations(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          spotId: selectedId,
          createdAt: now,
          status: "ACTIVE",
          source: "simulated"
        }
      ]);
    }
    if (oldStatus === "RESERVED") {
      setReservations(previous =>
        previous.map(reservation =>
          reservation.spotId === selectedId && reservation.status === "ACTIVE"
            ? {
                ...reservation,
                status: newStatus === "OCCUPIED" ? "USED" : "CANCELLED"
              }
            : reservation
        )
      );
    }
    if (newStatus === "OCCUPIED") {
      setSessions(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          spotId: selectedId,
          entryTime: now,
          exitTime: null,
          source: "simulated"
        }
      ]);
    }
    if (oldStatus === "OCCUPIED" && newStatus === "AVAILABLE") {
      setSessions(previous =>
        previous.map(session =>
          session.spotId === selectedId && session.exitTime === null
            ? { ...session, exitTime: now }
            : session
        )
      );
    }
    setSpots(previous =>
      previous.map(spot =>
        spot.id === selectedId ? { ...spot, status: newStatus } : spot
      )
    );
    setMessage(`${selectedId} : ${labels[newStatus]} (simulation)`);
  }

  async function handleLedCommand(command) {
    if (!selectedSpot?.device?.deviceId) {
      setMessage("Aucun ESP32 associé à cette place.");
      return;
    }
    setCommandLoading(true);
    setMessage("");
    try {
      const result = await api.sendCommand(selectedSpot.device.deviceId, command);
      setMessage(result.message || `Commande ${command} envoyée.`);
    } catch (error) {
      setMessage(error.message || "Échec de l'envoi de la commande.");
    } finally {
      setCommandLoading(false);
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="dashboard-content" id="dashboard">
        <header className="dashboard-header">
          <h1>{isAdmin ? "Espace Administrateur" : "Tableau de bord"}</h1>
          <span className="demo-badge">
            {demo ? "Données fictives — Démonstration" : `Mode réel — ${user?.role || "USER"}`}
          </span>
        </header>
        {loading && <p>Chargement des données...</p>}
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
            <div className="progress-value" style={{ width: `${rate}%` }} />
          </div>
        </section>
        {!demo && (
          <section className="dashboard-panel">
            <h2>Heures de pointe</h2>
            <p>Nombre de places occupées selon l'heure</p>
            <div className="action-buttons">
              <button disabled={periodDays === 7} onClick={() => setPeriodDays(7)}>
                7 derniers jours
              </button>
              <button disabled={periodDays === 30} onClick={() => setPeriodDays(30)}>
                30 derniers jours
              </button>
            </div>
            {peakHoursLoading ? (
              <p>Chargement du graphique...</p>
            ) : peakHours.length === 0 ? (
              <p>Pas encore de données pour afficher les heures de pointe.</p>
            ) : (
              <div style={{ width: "100%", height: 300, marginTop: 20 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={peakHours}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="occupiedSlots" name="Places occupées" fill="#21966b" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        )}
        <section className="dashboard-panel" id="parking">
          <h2>Plan du parking</h2>
          {!loading && spots.length === 0 && (
            <p>Aucune place de parking disponible pour ce compte.</p>
          )}
          <div className="parking-grid">
            {spots.map(spot => (
              <button
                key={spot.databaseId || spot.id}
                aria-pressed={selectedSpot?.id === spot.id}
                className={`parking-card ${spot.status} ${selectedSpot?.id === spot.id ? "selected-spot" : ""}`}
                onClick={() => {
                  setSelectedId(spot.id);
                  setMessage("");
                }}
              >
                <h3>{spot.id}</h3>
                <p>{labels[spot.status] || spot.status}</p>
              </button>
            ))}
          </div>
        </section>
        {selectedSpot && (
          <section className="dashboard-panel">
            <h2>Gestion de la place {selectedSpot.id}</h2>
            <p>État actuel : {labels[selectedSpot.status] || selectedSpot.status}</p>
            {demo ? (
              <div className="action-buttons">
                <button disabled={selectedSpot.status !== "AVAILABLE"} onClick={() => updateSpot("RESERVED")}>Réserver</button>
                <button disabled={selectedSpot.status !== "RESERVED"} onClick={() => updateSpot("AVAILABLE")}>Annuler la réservation</button>
                <button disabled={!["AVAILABLE", "RESERVED"].includes(selectedSpot.status)} onClick={() => updateSpot("OCCUPIED")}>Simuler une arrivée</button>
                <button disabled={selectedSpot.status !== "OCCUPIED"} onClick={() => updateSpot("AVAILABLE")}>Simuler une sortie</button>
              </div>
            ) : (
              <div className="action-buttons">
                <button disabled={commandLoading || !selectedSpot.device?.deviceId} onClick={() => handleLedCommand("LED_ON")}>Allumer LED</button>
                <button disabled={commandLoading || !selectedSpot.device?.deviceId} onClick={() => handleLedCommand("LED_OFF")}>Éteindre LED</button>
              </div>
            )}
            {!demo && (
              <p>
                ESP32 associé : {selectedSpot.device?.deviceId || "Aucun"}
                {selectedSpot.device?.status ? ` — ${selectedSpot.device.status}` : ""}
              </p>
            )}
            <p className="action-message" role="status">{message}</p>
          </section>
        )}
        {!demo && (
          <section className="dashboard-panel" id="alerts">
            <h2>
              Alertes ({alerts.length})
              {unreadAlerts > 0 && ` — ${unreadAlerts} non lue(s)`}
            </h2>
            {alertsLoading && alerts.length === 0 ? (
              <p>Chargement des alertes...</p>
            ) : alerts.length === 0 ? (
              <p>Aucune alerte pour le moment.</p>
            ) : (
              <div className="alerts-list">
                {alerts.map(alert => (
                  <article key={alert._id} className={`alert-item ${alert.isRead ? "alert-read" : "alert-unread"}`}>
                    <div>
                      <h3>{alertLabels[alert.type] || alert.type || "Notification"}</h3>
                      <p>{alert.message || "Aucun détail disponible."}</p>
                      <small>
                        {alert.createdAt ? new Date(alert.createdAt).toLocaleString("fr-FR") : "Date indisponible"}
                      </small>
                      <p>{alert.isRead ? "Lue" : "Non lue"}</p>
                    </div>
                    {!alert.isRead && (
                      <button onClick={() => handleMarkAlertAsRead(alert._id)}>
                        Marquer comme lue
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
           {!demo && isAdmin && <AdminPanel />}
{demo ? (
  <ParkingHistory sessions={sessions} reservations={reservations} />
) : (
  <ParkingHistory sessions={sessions} measurements={measurements} realMode={!demo} />
)}
      </main>
    </div>
  );
}

export default Dashboard;