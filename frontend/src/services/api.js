const API_URL = "";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("smartpark_token");

  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Erreur HTTP ${response.status}`);
  }

  return data;
}

const api = {
  login: async (email, password) => {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    localStorage.setItem("smartpark_token", data.token);
    return data;
  },

  logout: () => localStorage.removeItem("smartpark_token"),

  getParking: () => request("/api/parking"),

  createSlot: data => request("/api/parking", {
    method: "POST",
    body: JSON.stringify(data)
  }),

  updateSlot: (id, data) => request(`/api/parking/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data)
  }),

  deleteSlot: id => request(`/api/parking/${id}`, {
    method: "DELETE"
  }),

  getOverview: () => request("/api/statistics/overview"),

  getPeakHours: (startDate, endDate) => {
    const params = new URLSearchParams();

    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);

    const query = params.toString();

    return request(`/api/statistics/peak-hours${query ? `?${query}` : ""}`);
  },

  getMeasurements: () => request("/api/measurements"),

  getSessions: () => request("/api/sessions"),

  getReservations: () => request("/api/reservations"),

  createReservation: slotId => request("/api/reservations", {
    method: "POST",
    body: JSON.stringify({ slotId })
  }),

  cancelReservation: id => request(`/api/reservations/${id}/cancel`, {
    method: "PATCH"
  }),

  getAlerts: () => request("/api/alerts"),

  markAlertAsRead: id => request(`/api/alerts/${id}/read`, {
    method: "PATCH"
  }),

  getDevices: () => request("/api/devices"),

  createDevice: data => request("/api/devices", {
    method: "POST",
    body: JSON.stringify(data)
  }),

  updateDevice: (id, data) => request(`/api/devices/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data)
  }),

  deleteDevice: id => request(`/api/devices/${id}`, {
    method: "DELETE"
  }),

  assignUserToDevice: (id, userId) => request(`/api/devices/${id}/assign-user`, {
    method: "PATCH",
    body: JSON.stringify({ userId })
  }),

  removeUserFromDevice: (id, userId) => request(`/api/devices/${id}/users/${userId}`, {
    method: "DELETE"
  }),

  getUsers: () => request("/api/users"),

  getUserById: id => request(`/api/users/${id}`),

  updateUser: (id, data) => request(`/api/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data)
  }),

  deleteUser: id => request(`/api/users/${id}`, {
    method: "DELETE"
  }),

  getThresholds: () => request("/api/thresholds"),

  createThreshold: data => request("/api/thresholds", {
    method: "POST",
    body: JSON.stringify(data)
  }),

  updateThreshold: (id, data) => request(`/api/thresholds/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data)
  }),

  deleteThreshold: id => request(`/api/thresholds/${id}`, {
    method: "DELETE"
  }),

  getAuditLogs: () => request("/api/audit-logs"),

  sendCommand: (deviceId, command) => request("/api/commands", {
    method: "POST",
    body: JSON.stringify({ deviceId, command })
  })
};

export default api;