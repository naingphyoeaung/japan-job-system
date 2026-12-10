import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithCustomToken } from "firebase/auth";
import { getToken } from "firebase/app-check";
import { auth, appCheck } from "../firebase/firebase";
import "./DormitoryLeaderLogin.css";

const API_BASE_URL = (
  import.meta.env.VITE_BACKEND_URL ||
  "https://japan-job-system-backend-production.up.railway.app"
).replace(/\/$/, "");

function DormitoryLeaderLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setMessage("Please enter your username and password.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const appCheckResult = await getToken(appCheck, false);

      const response = await fetch(
        `${API_BASE_URL}/api/dormitory-leader-accounts/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Firebase-AppCheck": appCheckResult.token,
          },
          body: JSON.stringify({
            username: username.trim(),
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.customToken) {
        throw new Error(
          result.message || "Invalid username or password."
        );
      }

      await signInWithCustomToken(auth, result.customToken);
      navigate("/dormitory-leader", { replace: true });
    } catch (error) {
      console.error("Dormitory Leader login error:", error);

      if (error.message?.includes("App Check")) {
        setMessage("Security verification failed. Please refresh and try again.");
      } else {
        setMessage(
          error.message || "Login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="dl-login-page">
      <div className="dl-login-background" />
      <div className="dl-login-overlay" />

      <section className="dl-login-center">
        <div className="dl-login-brand">
          <div className="dl-brand-symbol">K</div>
          <div>
            <strong>KIBO</strong>
            <span>LANGUAGE SCHOOL</span>
          </div>
        </div>

        <div className="dl-login-card">
          <div className="dl-login-card-top">
            <span>DORMITORY MANAGEMENT SYSTEM</span>
            <div />
          </div>

          <div className="dl-login-header">
            <div className="dl-login-icon">🏠</div>
            <p className="dl-welcome">LEADER PORTAL</p>
            <h1>Dormitory Login</h1>
            <p>
              Sign in to manage your assigned dormitory.
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="dl-input-group">
              <label htmlFor="dl-username">Username</label>
              <input
                id="dl-username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setMessage("");
                }}
                autoComplete="username"
                required
              />
            </div>

            <div className="dl-input-group">
              <label htmlFor="dl-password">Password</label>
              <div className="dl-password-wrapper">
                <input
                  id="dl-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage("");
                  }}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {message && (
              <div className="dl-login-error" role="alert">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="dl-login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="dl-login-footer">
            <span>日本 · JAPAN</span>
            <span>© 2026 KIBO Language School</span>
          </div>
        </div>

        <Link className="dl-back-link" to="/login">
          ← Back to Admin / Teacher Login
        </Link>
      </section>
    </main>
  );
}

export default DormitoryLeaderLogin;
