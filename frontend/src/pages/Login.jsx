/* Ines Taleb 261148681*/
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../components/Header.css";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message;

  async function handleLogin(event) {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/Login.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ email, pin }),
      });

      const body = await response.json();
      if (response.ok && body.success) {
        localStorage.setItem("ticket", body.ticket);
        localStorage.setItem("name", body.name);
        localStorage.setItem("email", email);

        navigate("/events");
      } else {
        setError(body.message || "Invalid Email or PIN");
      }
    } catch {
      setError("Unable to connect to the server");
    }
  }

  return (
    <div className="login-page">
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/landing" className="site-logo">CampusConnect</Link>
          <nav className="site-nav">
            <Link to="/signup">Sign up</Link>
          </nav>
        </div>
      </header>

      <main className="login-main">
        <section className="login-card">
          <h1 className="login-title">Welcome back.</h1>
          <p className="login-intro">Sign in with your McGill email.</p>

          <form className="login-form" onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={pin}
              onChange={(event) => setPin(event.target.value)}
              autoComplete="current-password"
              required
            />

            <button type="submit">Log in</button>

            {notice && <p className="login-notice">{notice}</p>}
            {error && <p className="login-error">{error}</p>}
          </form>

          <hr className="login-divider" />

          <p className="signup-prompt">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </section>
      </main>
    </div>
  );
}

export default Login;
