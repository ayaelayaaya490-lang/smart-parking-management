import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import api from "./services/api";
function App() {
  const [user, setUser] = useState(null);
  const [demo, setDemo] = useState(false);
  function handleLogin(userData) {
    setUser(userData);
    setDemo(false);
  }
  function handleLogout() {
    api.logout();
    setUser(null);
    setDemo(false);
  }
  if (demo) {
    return <Dashboard demo={true} onLogout={handleLogout} />;
  }
  if (user) {
    return <Dashboard user={user} demo={false} onLogout={handleLogout} />;
  }
  return (
    <Login
      onLogin={handleLogin}
      onDemo={() => setDemo(true)}
    />
  );
}
export default App;