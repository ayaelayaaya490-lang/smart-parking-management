import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminPanel.css";

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [devices, setDevices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [thresholds, setThresholds] = useState([]);
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [deviceForm, setDeviceForm] = useState({ deviceId: "", name: "", team: "Team A" });
  const [slotForm, setSlotForm] = useState({ slotNumber: "", location: "", device: "" });
  const [thresholdForm, setThresholdForm] = useState({ name: "", value: "", unit: "", description: "" });

  const displayedLogs = showAllLogs ? logs : logs.slice(0, 5);

  async function loadData() {
    setLoading(true);
    setMessage("");
    const results = await Promise.allSettled([
      api.getUsers(),
      api.getDevices(),
      api.getParking(),
      api.getThresholds(),
      api.getAuditLogs()
    ]);

    if (results[0].status === "fulfilled") {
      setUsers(Array.isArray(results[0].value) ? results[0].value : results[0].value.users || []);
    }
    if (results[1].status === "fulfilled") {
      setDevices(Array.isArray(results[1].value) ? results[1].value : results[1].value.devices || []);
    }
    if (results[2].status === "fulfilled") {
      setSlots(Array.isArray(results[2].value) ? results[2].value : results[2].value.slots || []);
    }
    if (results[3].status === "fulfilled") {
      setThresholds(Array.isArray(results[3].value) ? results[3].value : results[3].value.thresholds || []);
    }
    if (results[4].status === "fulfilled") {
      const result = results[4].value;
      setLogs(Array.isArray(result.logs) ? result.logs : []);
    }

    const failed = results.filter(result => result.status === "rejected");
    if (failed.length > 0) {
      setMessage("Certains éléments n'ont pas pu être chargés. Vérifie les autorisations et le serveur.");
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function changeUserRole(user, role) {
    try {
      await api.updateUser(user._id, { role });
      setMessage("Rôle de l'utilisateur modifié.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Erreur lors de la modification.");
    }
  }

  async function deleteUser(id) {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await api.deleteUser(id);
      setMessage("Utilisateur supprimé.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Impossible de supprimer cet utilisateur.");
    }
  }

  async function createDevice(event) {
    event.preventDefault();
    try {
      await api.createDevice(deviceForm);
      setDeviceForm({ deviceId: "", name: "", team: "Team A" });
      setMessage("Appareil ajouté.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Erreur lors de l'ajout de l'appareil.");
    }
  }

  async function deleteDevice(id) {
    if (!window.confirm("Supprimer cet appareil ?")) return;
    try {
      await api.deleteDevice(id);
      setMessage("Appareil supprimé.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Impossible de supprimer cet appareil.");
    }
  }

  async function assignDevice(deviceId, userId) {
    if (!userId) return;
    try {
      await api.assignUserToDevice(deviceId, userId);
      setMessage("Appareil associé à l'utilisateur.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Erreur lors de l'association.");
    }
  }

  async function createSlot(event) {
    event.preventDefault();
    try {
      const data = { ...slotForm };
      if (!data.device) delete data.device;
      await api.createSlot(data);
      setSlotForm({ slotNumber: "", location: "", device: "" });
      setMessage("Place de parking ajoutée.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Erreur lors de l'ajout de la place.");
    }
  }

  async function deleteSlot(id) {
    if (!window.confirm("Supprimer cette place ?")) return;
    try {
      await api.deleteSlot(id);
      setMessage("Place supprimée.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Impossible de supprimer cette place.");
    }
  }

  async function createThreshold(event) {
    event.preventDefault();
    try {
      await api.createThreshold({
        ...thresholdForm,
        value: Number(thresholdForm.value)
      });
      setThresholdForm({ name: "", value: "", unit: "", description: "" });
      setMessage("Seuil ajouté.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Erreur lors de l'ajout du seuil.");
    }
  }

  async function deleteThreshold(id) {
    if (!window.confirm("Supprimer ce seuil ?")) return;
    try {
      await api.deleteThreshold(id);
      setMessage("Seuil supprimé.");
      loadData();
    } catch (error) {
      setMessage(error.message || "Impossible de supprimer ce seuil.");
    }
  }

  return (
    <div className="admin-management">
      <section className="dashboard-panel" id="users">
        <h2>Gestion des utilisateurs</h2>
        {users.length === 0 ? <p>Aucun utilisateur trouvé.</p> : (
          <div className="admin-table">
            {users.map(user => (
              <div className="admin-row" key={user._id}>
                <div>
                  <strong>{user.name}</strong>
                  <p>{user.email}</p>
                  <small>{user.isActive === false ? "Désactivé" : "Actif"}</small>
                </div>
                <select value={user.role} onChange={event => changeUserRole(user, event.target.value)}>
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <button onClick={() => deleteUser(user._id)}>Supprimer</button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-panel" id="devices">
        <h2>Gestion des appareils ESP32</h2>
        <form onSubmit={createDevice} className="admin-form">
          <input placeholder="Identifiant ESP32" value={deviceForm.deviceId} onChange={event => setDeviceForm({ ...deviceForm, deviceId: event.target.value })} required />
          <input placeholder="Nom de l'appareil" value={deviceForm.name} onChange={event => setDeviceForm({ ...deviceForm, name: event.target.value })} required />
          <input placeholder="Équipe" value={deviceForm.team} onChange={event => setDeviceForm({ ...deviceForm, team: event.target.value })} required />
          <button type="submit">Ajouter l'appareil</button>
        </form>
        {devices.map(device => (
          <div className="admin-row" key={device._id}>
            <div>
              <strong>{device.name}</strong>
              <p>{device.deviceId} — {device.status || "Statut inconnu"}</p>
            </div>
            <select defaultValue="" onChange={event => assignDevice(device._id, event.target.value)}>
              <option value="">Associer à un utilisateur</option>
              {users.filter(user => user.role === "USER" && user.isActive !== false).map(user => (
                <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
              ))}
            </select>
            <button onClick={() => deleteDevice(device._id)}>Supprimer</button>
          </div>
        ))}
      </section>

      <section className="dashboard-panel" id="parking-management">
        <h2>Gestion des places</h2>
        <form onSubmit={createSlot} className="admin-form">
          <input placeholder="Numéro (ex: P02)" value={slotForm.slotNumber} onChange={event => setSlotForm({ ...slotForm, slotNumber: event.target.value })} required />
          <input placeholder="Zone (ex: Zone A)" value={slotForm.location} onChange={event => setSlotForm({ ...slotForm, location: event.target.value })} required />
          <select value={slotForm.device} onChange={event => setSlotForm({ ...slotForm, device: event.target.value })}>
            <option value="">Sans appareil</option>
            {devices.map(device => <option key={device._id} value={device._id}>{device.deviceId}</option>)}
          </select>
          <button type="submit">Ajouter la place</button>
        </form>
        {slots.map(slot => (
          <div className="admin-row" key={slot._id}>
            <div>
              <strong>{slot.slotNumber}</strong>
              <p>{slot.location} — {slot.status}</p>
            </div>
            <button onClick={() => deleteSlot(slot._id)}>Supprimer</button>
          </div>
        ))}
      </section>

      <section className="dashboard-panel" id="thresholds">
        <h2>Gestion des seuils</h2>
        <form onSubmit={createThreshold} className="admin-form">
          <input placeholder="Nom du seuil" value={thresholdForm.name} onChange={event => setThresholdForm({ ...thresholdForm, name: event.target.value })} required />
          <input type="number" min="1" placeholder="Valeur" value={thresholdForm.value} onChange={event => setThresholdForm({ ...thresholdForm, value: event.target.value })} required />
          <input placeholder="Unité" value={thresholdForm.unit} onChange={event => setThresholdForm({ ...thresholdForm, unit: event.target.value })} required />
          <input placeholder="Description (facultatif)" value={thresholdForm.description} onChange={event => setThresholdForm({ ...thresholdForm, description: event.target.value })} />
          <button type="submit">Ajouter le seuil</button>
        </form>
        {thresholds.map(threshold => (
          <div className="admin-row" key={threshold._id}>
            <div>
              <strong>{threshold.name}</strong>
              <p>{threshold.value} {threshold.unit}</p>
              <small>{threshold.description}</small>
            </div>
            <button onClick={() => deleteThreshold(threshold._id)}>Supprimer</button>
          </div>
        ))}
      </section>

      <section className="dashboard-panel" id="audit">
        <h2>Journal d'activité</h2>
        {logs.length === 0 ? (
          <p>Aucune activité enregistrée.</p>
        ) : (
          <>
            {displayedLogs.map(log => (
              <div className="admin-row" key={log._id}>
                <div>
                  <strong>{log.action}</strong>
                  <p>{log.userId?.name || "Utilisateur inconnu"} — {log.userId?.email || ""}</p>
                  <small>{log.createdAt ? new Date(log.createdAt).toLocaleString("fr-FR") : ""}</small>
                </div>
              </div>
            ))}
            {logs.length > 5 && (
              <button onClick={() => setShowAllLogs(previous => !previous)}>
                {showAllLogs ? "Voir moins" : "Voir tout"}
              </button>
            )}
          </>
        )}
      </section>

      {loading && <p>Chargement des données d'administration...</p>}
      {message && <p className="action-message" role="status">{message}</p>}
      <button type="button" onClick={loadData}>Actualiser les données</button>
    </div>
  );
}

export default AdminPanel;