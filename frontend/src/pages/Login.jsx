import { useState } from "react";
import api from "../services/api";
function Login({ onLogin, onDemo }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const data = await api.login(email, password);
      onLogin(data.user);
    } catch (error) {
      setMessage(error.message || "Échec de connexion.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="login-container">
      <section className="login-left">
        <h1>SmartPark</h1>
        <h2>Gestion intelligente du stationnement</h2>
        <p>Surveillez et gérez vos places de parking en temps réel grâce à la technologie IoT.</p>
        <div className="parking-preview">
          <div className="spot available">P01</div>
          <div className="spot occupied">P02</div>
          <div className="spot available">P03</div>
          <div className="spot reserved">P04</div>
        </div>
        <p className="demo-label">Aperçu du parking — données fictives</p>
      </section>
      <section className="login-right">
        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Connexion</h2>
          <p>Accédez à votre espace SmartPark.</p>
          <label htmlFor="email">Adresse email</label>
          <input
            id="email"
            type="email"
            placeholder="exemple@etu.uae.ac.ma"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            placeholder="Votre mot de passe"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
          <button type="button" className="demo-button" onClick={onDemo}>
            Accéder à la démonstration
          </button>
          <p className="action-message" role="status">{message}</p>
          <footer>Smart Parking Management System</footer>
        </form>
      </section>
    </div>
  );
}
export default Login;