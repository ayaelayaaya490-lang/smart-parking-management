
import { useState } from "react";

function Login({ onDemo }) {
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("Le backend sera connecté prochainement.");
  }

  return (
    <div className="login-container">

      <section className="login-left">
        <h1>SmartPark</h1>

        <h2>Gestion intelligente du stationnement</h2>

        <p>
          Surveillez et gérez vos places de parking
          en temps réel grâce à la technologie IoT.
        </p>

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
            placeholder="exemple@email.com"
            required
          />

          <label htmlFor="password">Mot de passe</label>

          <input
            id="password"
            type="password"
            placeholder="Votre mot de passe"
            required
          />

          <button type="submit">
            Se connecter
          </button>

          <button
           type="button"
           className="demo-button"
           onClick={onDemo}
           >
            Accéder à la démonstration
            </button>

          <p role="status">{message}</p>

          <footer>Smart Parking Management System</footer>

        </form>
      </section>

    </div>
  );
}

export default Login;
