import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {
  const [demo, setDemo] = useState(false);

  if (demo) {
    return <Dashboard onLogout={() => setDemo(false)} />;
  }

  return <Login onDemo={() => setDemo(true)} />;
}

export default App;